import {floorData} from './blueprint.js'

// A small orthographic renderer. Build floor materials once in plan space.
// The moving parts are real vertices, so all callouts share one projection.
const palette = {
 wall:['#fdfefe','#d5dfe9','#b1c1d3','#edf2f7'],
 ledge:['#edf2fb','#aebfd0','#93a8bd'],
 blue:['#9cb6cf','#748fae','#90a5bb'],
 wood:['#f4dfc6','#b99b80','#dbb593'],
 desk:['#fffaf1','#cabaad','#dac2a3'],
 silver:['#e9edf5','#aeb9ca','#c3d1de'],
 glass:['#cae6ef','#7594aa','#8baec1'],
 hot:['#ffbd70','#de762b','#ff9748'],
 active:['#92e2c2','#36a585','#5dccaa'],
}
function path(c,points) {
 c.beginPath()
 points.forEach(([x,y],i)=>i ? c.lineTo(x,y):c.moveTo(x,y))
 c.closePath()
}
export function geometry(floor, selected, status) {
 const {rooms,outline}=floorData(floor)
 const boxes=[],labels=[]
 const tile=document.createElement('canvas'), c=tile.getContext('2d')
 const minX=Math.min(...outline.map(p=>p[0]))-16,minY=68
 tile.width=(Math.max(...outline.map(p=>p[0]))-minX+15)*3
 tile.height=(floor===1?790:490)*3
 c.scale(3,3)
 c.translate(-minX,-minY)
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const box=(x,y,w,d,h,kind='wall',z=0)=>{
   const box={x,y,w,d,h,style:palette[kind],z,kind}
   if (!z) {
     fill(x+1.9,y+0.9,w+1,d+2,'#34537720')
     if (kind!=='wall' && kind!=='glass') {
       c.save()
       c.shadowColor='#35517954';c.shadowBlur=10;c.shadowOffsetX=4;c.shadowOffsetY=5
       fill(x,y,w,d,'#61708455')
       c.restore()
     }
   }
   boxes.push(box)
 }
 function wall(x,y,length,vertical,edge,door,kind) {
   const beam=(a,len,h,t,z=0)=>box(x+(vertical?-2:a),y+(vertical?a:-2),vertical?4.4:len,vertical?len:4.4,h,t,z)
   const high=edge?25:20
   if(door){
     const t=Math.min(length/2-7,18)
     beam(-1,t+1,high,kind)
     beam(t,13,1.3,'ledge')
     beam(t+13,length-t-12,high,kind)
   } else if (edge && length>46){
     const len=(length-16)/Math.max(1,Math.floor(length/25))
     beam(-1,9,high,kind)
     beam(7,length-14,6,kind)
     for (let a=8;a<length-9;a+=len){
       beam(a,len,14,'glass',6)
       beam(a,2,14,'wall',6)
     }
     beam(7,length-14,5,kind,20)
     beam(length-8,9,high,kind)
   } else beam(-1,length+2,high,kind)
 }
 path(c,outline)
 c.fillStyle='#f8f6f1';c.fill()
 c.save()
 c.clip()
 for(let x=minX;x<1410;x+=9) fill(x,70,.6,790,'#65768916')
 for(let y=70;y<840;y+=9) fill(minX,y,1300,.6,'#65768916')
 c.restore()
 const defs=[]
 const add=(x,y,l,v,e,d,k)=>defs.push([x,y,l,v,e,d,k])
 for(const [name,x,y,X,Y,door,type] of rooms) {
   const w=X-x,h=Y-y, cx=x+w/2,cy=y+h/2
   const active=name===selected
   const kind=active?(status==='archive'?'blue':status==='needs'?'hot':'active'):'wall'
   const roomColor=type==='court'?'#f1d8b8':type==='books'?'#e4ded5':type==='tables'?'#e3eceb':type==='class'?'#e1e9f1':'#d9e3ed'
   fill(x,y,w,h,active?(kind==='blue'?'#bfd5ff':kind==='hot'?'#ffdab1':'#bfeedd'):roomColor)
   c.save()
   c.beginPath();c.rect(x,y,w,h);c.clip()
   const light=c.createLinearGradient(x,y,x+w,y+h)
   light.addColorStop(0,'#42608228');light.addColorStop(.85,'#ffffff2e')
   fill(x,y,w,h,light)
   if(type==='court') {
     for(let i=0;i<w;i+=3.5)fill(x+i,y,1.05,h,'#b17f4b24')
     c.strokeStyle='white';c.lineWidth=1.5
     c.strokeRect(x+12,y+13,w-24,h-26)
     c.beginPath();c.moveTo(x+12,cy);c.lineTo(X-12,cy);c.stroke()
     for(const a of [y+13,Y-13,cy]){
       c.beginPath();c.arc(cx,a,a===cy?16:37,a===Y-13?Math.PI:0,a===y+13?Math.PI:Math.PI*2);c.stroke()
       if (a!==cy) {
         c.strokeRect(cx-13, a,26,a===y+13?29:-29)
         box(cx-7,a-1,14,2,12,'silver')
       }
     }
   } else if(type==='class') {
     const left=door==='r' || name===9
     const inset=left?x+10:X-25
     box(left?x+4:X-10,Y-h*.6,6,h*.5,7,'silver')
     box(cx-19,y+3,38,3,12,'blue')
     box(inset,y+10,18,8,7,'wood')
     for(let i=0;i<3;i++)for(let j=0;j<2;j++){
       const a=x+18+i*(w-44)/2, b=cy-11+j*24
       box(a+1,b+7,7,5,5,'blue')
       box(a-1,b,12,7,6,active?'wood':'desk')
       if((i+j+Math.floor(x))%3===0)box(a,b+1,4,4,.5,'silver',6)
     }
   } else if(type==='tables'||type==='table') {
     const cols=w>100?3:2,rows=h>130?5:1
     for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
       const a=x+(i+.5)*w/cols-9,b=y+(j+.5)*h/rows-5
       box(a,b-4,19,3,4,'blue');box(a,b+11,19,3,4,'blue');box(a,b,20,10,7,'desk')
     }
   } else if(type==='stairs') {
     for(let i=0;i<10;i++) box(x+2,y+2+i*(h-5)/10,w-4,(h-5)/10,i*1.85+1,'silver')
   } else if(type==='books'){
     for(let i=0;i<5;i++){
       box(x+16+21*i,y+26,9,50,12,'wood')
       for(let j=0;j<5;j++)box(x+17+i*21,y+28+9*j,7,6,1,(j+i)%2?'silver':'blue',12)
     }
     box(X-46,Y-38,24,12,6,'desk')
   } else if(type==='kitchen'||type==='office'){
     box(x+6,y+5,w-12,10,9,'silver')
     box(x+6,y+15,9,h-20,9,'silver')
     box(cx-15,cy,30,10,9,'desk')
   }
   c.shadowColor='#19304c80';c.shadowBlur=22;c.shadowOffsetX=8;c.shadowOffsetY=11
   c.strokeStyle='#31435c';c.lineWidth=4;c.strokeRect(x,y,w,h)
   c.restore()
   const ext=(side)=>floor===2?(side==='l'?x===250:side==='r'?X===500:side==='b'?Y===536:y===101):
    side==='l'?(x<=615||x===701):side==='r'?(X>=1348||X===935||X===914||X===868):
    side==='b'?(Y>=830||Y===609||Y===605||Y===529&&x<701):(y===93||y===307||y===334)
   add(x,y,w,false,ext('t'),door==='t',kind)
   add(x,Y,w,false,ext('b'),door==='b',kind)
   add(x,y,h,true,ext('l'),door==='l',kind)
   add(X,y,h,true,ext('r'),door==='r',kind)
   if(typeof name==='number'||['Library','Gym','Cafeteria','Music','Kitchen','Lounge'].includes(name))labels.push({name,x:cx,y:cy})
 }
 // Drop exact duplicates at shared walls. Preserve doors and selected edges.
 for(const d of defs) {
   const [x,y,l,v,e,door,kind]=d
   if(kind==='wall' && defs.some(([a,b,m,u,,gap,k])=>v===u && x===a && y===b && m===l && (k!=='wall'||(!door&&gap))))continue
   wall(x,y,l,v,e,door,kind)
 }
 return {tile,minX,minY,boxes,outline,labels}
}

export function paint(ctx, geo, view, width, height, density, padX=0, padY=0) {
 const {tile,minX,minY,boxes,outline,labels}=geo
 const {angle,tilt,zoom,x,y}=view
 const A=Math.cos(angle),B=Math.sin(angle),C=Math.sin(tilt),D=Math.cos(tilt)
 const at=([u,v],z=0)=>[(u*A-v*B),(u*B+v*A)*C-z*D]
 const coords=outline.map(p=>at(p))
 const bound=(i,m)=>m(...coords.map(p=>p[i]))
 const dw=bound(0,Math.max)-bound(0,Math.min),dh=bound(1,Math.max)-bound(1,Math.min)
 const k=zoom*Math.min(width/dw,height/(dh+20))
 const offX=width/2-(bound(0,Math.max)+bound(0,Math.min))*.5*k+x
 const offY=height/2-(bound(1,Math.max)+bound(1,Math.min))*.5*k+y
 function project(px,py,z=0){
   const [a,b]=at([px,py],z)
   return [offX+a*k,offY+b*k]
 }
 ctx.setTransform(1,0,0,1,0,0)
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
 ctx.setTransform(density,0,0,density,padX*density,padY*density)
 ctx.save()
 ctx.translate(offX,offY);ctx.scale(k,k)
 const poly=(ps,color,edge)=>{
   path(ctx,ps);ctx.fillStyle=color;ctx.fill()
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.62;ctx.stroke()}
 }
 ctx.save()
 ctx.shadowColor='#344e7160';ctx.shadowBlur=32*density;ctx.shadowOffsetY=20*density
 poly(coords.map(([a,b])=>[a,b+13*D]),'#7b90a6')
 ctx.shadowBlur=9*density;ctx.shadowOffsetY=4*density
 poly(coords.map(([a,b])=>[a,b+13*D]),'#7b90a6')
 ctx.restore()
 for(let i=0;i<coords.length;i++){
   const a=coords[i],b=coords[(i+1)%coords.length]
   if(b[0]>a[0]) continue
   poly([a,b,[b[0],b[1]+13*D],[a[0],a[1]+13*D]],b[1]>a[1]?'#94a9c2':'#bbc8d6')
 }
 ctx.save()
 ctx.transform(A,B*C,-B,A*C,0,0)
 ctx.drawImage(tile,minX,minY,tile.width/3,tile.height/3)
 ctx.restore()
 const depth=b=>(b.x+b.w/2)*B+(b.y+b.d/2)*A+(b.z+b.h/2)*.07
 const items=boxes.slice().sort((a,b)=>depth(a)-depth(b))
 for(const o of items){
   const {x:u,y:v,w,d,z,h,style:s,kind}=o
   const a=at([u,v],z+h),b=at([u+w,v],z+h),c=at([u+w,v+d],z+h),e=at([u,v+d],z+h)
   if(Math.max(a[0],b[0],c[0],e[0])*k+offX < -padX || Math.min(a[0],b[0],c[0],e[0])*k+offX > width+padX*2)continue
   const face=(p,q,side)=>{
     const g=ctx.createLinearGradient(p[0],p[1],p[0],p[1]+h*D+.1)
     g.addColorStop(0,s[side]);g.addColorStop(1,kind==='wall'?(side===1?'#bdcbd9':'#99acc2'):s[side])
     poly([p,q,[q[0],q[1]+h*D],[p[0],p[1]+h*D]],g,'#52678021')
   }
   if(C<.99999){
     if(B>=0)face(b,c,2);else face(e,a,2)
     if(A>=0)face(c,e,1);else face(a,b,1)
   }
   poly([a,b,c,e],s[0],kind==='wall'?'#607fa030':'#516f8828')
 }
 ctx.restore()
 return {labels,project,k}
}
