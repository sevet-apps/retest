import {geometry,paint} from './model.js'
import {floorData} from './blueprint.js'
import {fixtures,archive} from './data/fixtures.js'
import {$,btn,gestures,clamp,narrow,reduced} from './ui.js'
import {icon as i} from './icons.js'

const home=()=>({angle:-.58,tilt:.72,zoom:.95,x:0,y:0})
const position=(g,f)=>{
  if(f.historic)return [f.x,f.y]
  const p=g.labels.find(l=>l.name===f.room)
  return [p.x,p.y]
}

export class SchoolPlan {
  constructor(node,select) {
    this.node=node
    this.select=select
    this.world=$('.world',node)
    this.canvas=$('canvas',node)
    this.ctx=this.canvas.getContext('2d')
    this.view=home()
    this.controls()
    this.resize=new ResizeObserver(()=>this.fit())
    this.resize.observe(this.world)
  }
  dispose(){
    this.stop()
    cancelAnimationFrame(this.frame)
    this.resize.disconnect()
  }
  stop(){
    cancelAnimationFrame(this.tween)
    this.target=null
  }
  paintSoon(){
    if(!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=null;this.draw()})
  }
  render(floor,historic,selected,getStatus,motion='stay'){
    const swap=this.floor!==floor || this.historic!==historic
    this.floor=floor
    this.historic=historic
    this.selected=selected
    this.points=(historic?archive:fixtures).filter(p=>p.floor===floor)
    this.g=geometry(floor,selected?.room,selected?(historic?'archive':getStatus(selected)):'')
    const layer=$('.points',this.node)
    const labels=this.g.labels.filter(p=>!this.points.some(f=>f.room===p.name))
    layer.innerHTML=labels.map(p=>`<span aria-hidden="true" class="label">${p.name}</span>`).join('')+
      this.points.map(f=>{
        const chosen=f===selected
        const caption=f.name+' · '+(historic?f.id:'Approx.')
        const status=historic?'2016 sampling point':getStatus(f)==='ok'?'Returned to service':'Retest needed'
        return btn('point:'+f.id,i('drop',chosen?21:18)+(chosen?`<span>${caption}</span>`:''),
          f.name+', '+f.id+' · '+status,'marker '+(chosen?'chosen ':'')+(historic?'archived':getStatus(f)==='ok'?'ok':'warn'))
      }).join('')
    const children=[...layer.children]
    this.entries=[...labels.map(p=>({p:[p.x,p.y],label:true,text:p.name})),
      ...this.points.map(f=>({p:position(this.g,f),f}))].map((e,n)=>({...e,node:children[n]}))
    if(swap||motion==='home'){
      this.stop()
      this.view=home()
      this.pan=false
      this.showMode()
      if(!reduced())this.world.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,.85,.25,1)'})
    }
    this.draw()
    if(motion==='focus' && selected)this.focus(selected)
  }
  fit(){
    this.stop()
    this.view={...home(),angle:this.view.angle,tilt:this.view.tilt}
    this.draw()
  }
  draw(){
    const w=this.world.clientWidth,h=this.world.clientHeight
    if(!this.g||!w||!h)return
    const ratio=clamp(devicePixelRatio,1.35,2.25)
    const padX=this.world.offsetLeft,padY=this.world.offsetTop
    const W=this.node.clientWidth,H=this.node.clientHeight
    if(this.canvas.width!==Math.round(W*ratio)||this.canvas.height!==Math.round(H*ratio)){
      this.canvas.width=Math.round(W*ratio)
      this.canvas.height=Math.round(H*ratio)
      Object.assign(this.canvas.style,{left:-padX+'px',top:-padY+'px',width:W+'px',height:H+'px'})
    }
    this.world.classList.toggle('zoomed',this.view.zoom>1.08||Math.abs(this.view.y)>25||Math.abs(this.view.x)>25)
    const {project,k}=paint(this.ctx,this.g,this.view,w,h,ratio,padX,padY)
    this.project=project
    const locations=[]
    const list=this.entries.map(entry=>{
      const [x,y]=project(...entry.p,entry.label?12:14)
      return {...entry,x,y}
    })
    list.sort((a,b)=>(a.f===this.selected?-1:b.f===this.selected?1:0))
    for(const {node,x,y,label,f,text} of list){
      const inView=x>=1&&x<=w-1&&y>=3&&y<=h+12
      if(label){
        node.hidden=!inView||!this.labels||k<.32||k<.54&&typeof text==='string'&&!['Library','Gym'].includes(text)||
          list.some(p=>!p.label&&Math.abs(x-p.x)<(typeof text==='number'?22:43)&&Math.abs(y-p.y+13)<21)
      } else {
        const close=locations.some(([u,v])=>Math.hypot(u-x,v-y)<(narrow()?24:34))
        node.hidden=!inView||close
        if(!node.hidden)locations.push([x,y])

      }
      node.style.left=x.toFixed(2)+'px';node.style.top=y.toFixed(2)+'px'
    }
    const current=list.find(p=>p.f&&p.f===this.selected)
    if(current&&!current.node.hidden)this.placeCaption(current,locations,w,h)
  }
  placeCaption({node,x,y},locations,w,h){
    const small=narrow(), half=node.querySelector("span").offsetWidth/2
    const radius=small?12:16
    let best
    for(const below of [false,true]){
      const mid=y+(below?(small?23:27):-(small?49:68))
      for(const delta of [0,12,-12,24,-24,36,-36,48,-48]){
        if(Math.abs(delta)>half-9)continue
        const at=clamp(x+delta,half+3,w-half-3)
        const clashes=locations.slice(1).filter(([a,b])=>
          Math.abs(a-at)<half+radius+7 && Math.abs(b-radius-mid)<radius+(small?19:23))
        const cost=clashes.length*100+Math.abs(at-x)+(below?12:0)+(mid<8||mid>h-4?200:0)
        if(!best||cost<best.cost)best={cost,below,offset:at-x}
      }
    }
    node.classList.toggle('below',best.below)
    node.style.setProperty('--shift',best.offset+'px')
  }
  to(next,duration=550){
    this.stop()
    const start={...this.view}
    if(reduced()){this.view=next;this.draw();return}
    const time=performance.now()
    const tick=now=>{
      const t=clamp((now-time)/duration,0,1)
      const u=1-Math.pow(1-t,4)
      for(const field in next)this.view[field]=start[field]+(next[field]-start[field])*u
      this.draw()
      if(t<1)this.tween=requestAnimationFrame(tick)
      else this.target=null
    }
    this.target=next
    this.tween=requestAnimationFrame(tick)
  }
  focus(f){
    const [a,b]=this.project(...position(this.g,f),14)
    const v=this.view,zoom=this.floor===1?(narrow()?2.35:1.9):1.6
    this.to({...v,zoom,x:(this.world.clientWidth/2-a+v.x)*zoom/v.zoom,
      y:(this.world.clientHeight/2-b+v.y)*zoom/v.zoom+12},660)
  }
  limit(v) {
    const bound=v.zoom*.55
    v.x=clamp(v.x,-this.world.clientWidth*bound,this.world.clientWidth*bound)
    v.y=clamp(v.y,-this.world.clientHeight*bound,this.world.clientHeight*bound)
    return v
  }
  zoom(factor,x=0,y=0,smooth=true) {
    const v=this.target||this.view
    const zoom=clamp(v.zoom*factor,.65,6)
    const next=this.limit({...v,zoom,x:x-(x-v.x)*zoom/v.zoom,y:y-(y-v.y)*zoom/v.zoom})
    if(smooth)this.to(next,220)
    else {this.stop();this.view=next;this.paintSoon()}
  }
  showMode(){
    const b=$('[data-action="camera:mode"]',this.node)
    b.classList.toggle('on',!!this.pan)
    this.world.classList.toggle('panning',!!this.pan)
    b.innerHTML=i(this.pan?'map':'orbit',21)
    b.title=b.ariaLabel=this.pan?'Switch to rotation':'Switch to panning'
    this.world.ariaLabel=(this.pan?'Plan. Drag to pan.':'Plan. Drag to rotate. Shift and drag to pan.')+
      ' Pinch or scroll to zoom. Pan with two fingers. '+
      (this.pan?'Arrow keys pan. ':'Arrow keys rotate. Shift and arrow keys pan. ')+
      'Use plus and minus to zoom, Home to reset.'
  }
  action(type) {
    if(type==='mode'){this.pan=!this.pan;this.showMode()}
    if(type==='plus'||type==='minus')this.zoom(type==='plus'?1.4:1/1.4)
    if(type==='top'){
      const top=this.view.tilt<1.53
      this.to(top?{...home(),angle:0,tilt:Math.PI/2}:home(),620)
    }
    if(type==='reset')this.to({...home(),angle:home().angle+Math.round((this.view.angle-home().angle)/Math.PI/2)*Math.PI*2})
  }
  controls(){
    this.labels=true
    const drag=(x,y)=>{
      this.view=this.limit({...this.view,x:this.view.x+x,y:this.view.y+y})
      this.paintSoon()
    }
    const rotate=(dx,dy)=>{
      if(this.pan)return drag(dx,dy)
      this.view.angle+=dx*.006
      this.view.tilt=clamp(this.view.tilt+dy*.004,.39,Math.PI/2)
      this.paintSoon()
    }
    gestures(this.world,{drag,rotate,zoom:this.zoom.bind(this),stop:()=>this.stop()})
    this.world.onkeydown=e=>{
      if(e.target!==this.world)return
      const keys={ArrowLeft:[-32,0],ArrowRight:[32,0],ArrowUp:[0,-32],ArrowDown:[0,32]}
      if(keys[e.key]){e.preventDefault();this.stop();(e.shiftKey?drag:rotate)(...keys[e.key])}
      if(e.key==='+'||e.key==='=')this.zoom(1.3)
      if(e.key==='-')this.zoom(1/1.3)
      if(e.key==='Home')this.action('reset')
    }
    this.canvas.onclick=e=>{
      if(this.historic)return
      const {left,top}=this.canvas.getBoundingClientRect()
      const a=e.clientX-left-this.world.offsetLeft,b=e.clientY-top-this.world.offsetTop
      for(const f of this.points){
        const [,x,y,X,Y]=floorData(f.floor).rooms.find(([id])=>id===f.room)
        const corners=[[x,y],[X,y],[X,Y],[x,Y]].map(p=>this.project(...p,9))
        if(corners.every(([u,v],n)=>{
          const [s,t]=corners[(n+1)%4]
          return (s-u)*(b-v)-(t-v)*(a-u)>=0
        })){this.select(f);return}
      }
    }
  }
}
