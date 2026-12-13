import {icon as i} from './icons.js'
import {sources} from './data/sources.js'
import {$,$$,btn,clamp,esc,gestures,link,moveFocus,narrow,reduced,shortDate} from './ui.js'

const project=([lon,lat])=>[(lon+119.15)*69200,(46.252-lat)*100000]
const json=async url=>{
  const r=await fetch(url)
  if(!r.ok)throw Error('Missing map source')
  return r.json()
}
const cityNames=[
  ['PASCO',-119.087,46.2218,19],['KENNEWICK',-119.128,46.205,16],
  ['WEST PASCO',-119.178,46.2472,12],['RICHLAND',-119.2773,46.2828,16],
  ['Tri-Cities Airport',-119.1177,46.266,12],['Columbia River',-119.1597,46.2268,13,-.32],
  ['Columbia River',-119.216,46.2395,12,-.48],['Snake River',-119.025,46.211,11,.8],
  ['W Court St',-119.159,46.2415,11],['W Argent Rd',-119.1372,46.25235,11],
  ['Burden Blvd',-119.162,46.2708,11],['W Sylvester St',-119.142,46.2342,11],
  ['Broadmoor Blvd',-119.2215,46.2865,11,-1.47],['Road 68',-119.1804,46.247,11,-1.56],
  ['N 20th Ave',-119.1173,46.248,11,-1.56],['E A St',-119.067,46.2265,11],
  ['W Lewis St',-119.1198,46.23,11,.4],['Sandifur Pkwy',-119.153,46.2781,11]
]
// Local equirectangular frame. Paths are packed from US Census TIGERweb
// Transportation & Hydro and the US DOT runway layer, with generalization.
function basemap(ctx,paths,w,h,camera,ratio) {
  const {x,y,k}=camera
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.fillStyle='#e7eae8';ctx.fillRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2+x,h/2+y);ctx.scale(k,k)
  ctx.lineCap=ctx.lineJoin='round'
  const draw=(name,color,width=0)=>{
    if(width){ctx.strokeStyle=color;ctx.lineWidth=width/k;ctx.stroke(paths[name])}
    else {ctx.fillStyle=color;ctx.fill(paths[name],'evenodd')}
  }
  ctx.fillStyle='#d5e6da'
  // Approximate open space washes, separate from the school layer.
  for(const [a,b,c,d] of [[-.1478,.2614,-.138,.253],[-.1424,.2853,-.137,.2744],[-.1137,.256,-.103,.249],[-.0948,.2401,-.093,.2354],[-.1114,.2314,-.1074,.2295],[-.144,.267,-.141,.2649],[-.0798,.2393,-.0758,.2362],[-.159,.2452,-.154,.2425],[-.263,.29,-.259,.283]]){
    const [u,v]=project([a-119,b+46]),[s,t]=project([c-119,d+46]);ctx.fillRect(u,v,s-u,t-v)
  }
  const scale=clamp(Math.pow(k/.075,.47),.75,2.4)
  draw('water','#cfe6da',13*scale)
  draw('water','#a9d8f6')
  
  draw('runway','#b9c9cf',2*scale)
  draw('runway','#b9c9cf')
  draw('rail','#c3cdd0',1.8*scale)
  ctx.setLineDash([2/k,4/k]);draw('rail','#f5fafc',.85*scale);ctx.setLineDash([])
  draw('local','#fff',1.45*scale)
  draw('street','#d0d5d9',5*scale)
  draw('street','#fff',3.3*scale)
  draw('ramp','#fffdf6',2*scale)
  draw('highway','#d6c5a1',5.9*scale)
  draw('highway','#fff3c9',4.4*scale)
  ctx.restore()
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [name,lon,lat,size,angle] of cityNames){
    const [a,b]=project([lon,lat])
    if(k<.052&&size<13||k<.068&&size<=11||k<.045&&name==='PASCO')continue
    ctx.save()
    ctx.translate(w/2+x+a*k,h/2+y+b*k)
    ctx.rotate(angle||0)
    const water=name.includes('River')
    ctx.font=(water?'italic 500 ':size>14?'680 ':'550 ')+size+'px Inter, Arial'
    ctx.letterSpacing=size>14?'2px':'.1px'
    ctx.lineWidth=3.3;ctx.strokeStyle=water?'#bce3f9':'#f6f9faee'
    ctx.strokeText(name,0,0)
    ctx.fillStyle=water?'#4487b8':'#657784';ctx.fillText(name,0,0);ctx.restore()
  }
}
function schoolLayer(featureCollection,directory) {
  return featureCollection.features.filter(f=>f.properties.Type!=='COMMUNITY COLLEGE' && directory[f.id])
    .map(f=>({...directory[f.id],id:f.id,point:project(f.geometry.coordinates),cityName:f.properties.Name}))
    .sort((a,b)=>a.id===8?-1:b.id===8?1:a.name.localeCompare(b.name))
}

export async function openMap(main,explore,active) {
  document.title='Pasco schools · Retest'
  const [snapshot,directory,raw]=await Promise.all(['schools.geojson','directory.json','basemap.json'].map(n=>json('./data/'+n)))
  if(!active())return
  const schools=schoolLayer(snapshot,directory)
  const paths=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,new Path2D(v)]))
  let selected,filtered=schools,tween=0,frame=0,camera,base
  main.className='map-page'
  main.innerHTML=`<div class="geo" aria-label="Pasco school map" tabindex="0" role="group">
      <canvas aria-hidden="true"></canvas><div class="pins"></div>
    </div>
    <div class="map-tools toolbar">
      ${btn('mapplus',i('plus',20),'Zoom map in')}${btn('mapminus',i('minus',20),'Zoom map out')}
      ${btn('mapfit',i('expand',18),'Show all schools')}
    </div>
    <div class="credit">${link(sources.geo,'City of Pasco GIS','')} <span id="mode">· Saved Dec 13, 2026</span> <span>·</span> ${link('https://tigerweb.geo.census.gov/','U.S. Census Bureau','')} · FAA</div>
    <aside class="directory-card" aria-label="School directory">
      <h1>Pasco schools</h1>
      <p class="meta">Washington · 30 K–12 schools</p>
      <div class="search">${i('search',19)}<input type="search" id="search" aria-label="Search schools by name" placeholder="Search schools" autocomplete="off"></div>
      <div id="results"></div>
    </aside>`
  const geo=$('.geo'), canvas=$('canvas',geo), ctx=canvas.getContext('2d'), pins=$('.pins'),results=$('#results'),input=$('#search')
  const sorter=()=>filtered.map(p=>({p,x:camera.x+p.point[0]*camera.k+geo.clientWidth/2,y:camera.y+p.point[1]*camera.k+geo.clientHeight/2}))
    .sort((a,b)=>a.p===selected?-1:b.p===selected?1:0)
  function draw(){
    const w=geo.clientWidth,h=geo.clientHeight
    const ratio=clamp(devicePixelRatio,1,2.4)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    }
    basemap(ctx,paths,w,h,camera,ratio)
    const taken=[]
    for(const entry of sorter()){
      const {x,y,p}=entry
      const group=taken.find(t=>t.p!==selected&&t.p.id!==8&&Math.hypot(t.x-x,t.y-y)<(narrow()?32:40))
      if(group&&camera.k<.55&&group.p.id!==8&&group.p!==selected){
        group.members.push(p);continue
      }
      taken.push({...entry,members:[p]})
    }
    const visible=new Set()
    for(const {p,x,y,members} of taken) {
      if(x<-40||x>w+40||y<-40||y>h+40)continue
      const node=p.node
      visible.add(p)
      const chosen=p===(selected||schools[0])
      const count=members.length
      node.hidden=false
      node.style.left=x+'px';node.style.top=y+'px'
      const name=count>1?'Zoom to '+count+' schools':p.name
      node.ariaLabel=name
      node.title=name
      if(node.group!==count||node.chosen!==chosen) {
        node.className='map-pin'+(chosen?' selected':'')+(count>1?' cluster':'')+(!chosen&&!p.reports.length&&count===1?' missing':'')
        node.innerHTML=count>1?String(count):i('school',chosen?21:17)+(chosen?`<span>${esc(p.name.replace(/ School$/,''))}</span>`:'')
        node.group=count;node.chosen=chosen
      }
      if(chosen)node.style.setProperty('--shift',clamp(x,90,w-90)-x+'px')
    }
    for(const p of schools)if(!visible.has(p))p.node.hidden=true
  }
  function stop(){cancelAnimationFrame(tween)}
  function paintSoon(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
  function limit(v) {
    v.x=clamp(v.x,-8300*v.k,8300*v.k)
    v.y=clamp(v.y,-5400*v.k,5400*v.k)
    return v
  }
  function go(next,smooth=true) {
    stop()
    limit(next)
    if(!smooth||reduced()){camera=next;paintSoon();return}
    const start=performance.now(),from={...camera}
    function tick(now) {
      const t=clamp((now-start)/510,0,1),u=1-(1-t)**4
      for(const field in next)camera[field]=from[field]+(next[field]-from[field])*u
      draw()
      if(t<1)tween=requestAnimationFrame(tick)
    }
    tween=requestAnimationFrame(tick)
  }
  function fit(smooth=true) {
    base=Math.min((geo.clientWidth-86)/10550,(geo.clientHeight-96)/6400)
    go({x:-120*base,y:255*base,k:base},smooth)
  }
  const center=(p,k)=>go({k,x:-p.point[0]*k,y:-p.point[1]*k+10})
  function zoom(factor,x=0,y=0,smooth=false){
    const k=clamp(camera.k*factor,base*.84,.64)
    go({k,x:x-(x-camera.x)*k/camera.k,y:y-(y-camera.y)*k/camera.k},smooth)
  }
  function renderList() {
    results.scrollTop=0
    results.innerHTML=`<div class="count" aria-live="polite">${input.value?filtered.length+(filtered.length===1?' school':' schools'):'<span><em></em>Reports available</span><span><em></em>No indexed reports</span>'}</div>`+
      (filtered.length?filtered.map(p=>btn('school:'+p.id,`<span class="school-icon">${i(p.id===8?'cube':'school',19)}</span>
       <div><b>${esc(p.name.replace(/ School$/,''))}</b><p>${p.id===8?'3D plan · ':''}${p.reports.length?p.reports.length+' reports':'No indexed reports'}</p></div>${i('right',16)}`,'','school-row '+(p.id===8?'feature':''))).join(''):
       `<div class="empty">${i('search',29)}<h3>No schools found</h3>${btn('clear','Clear search','','link')}</div>`)
  }
  function show(p) {
    selected=p
    center(p,Math.max(base*1.6,.128))
    results.innerHTML=`<div class="school-detail">
      ${btn('backlist',i('left',16)+'School list','','back')}
      <h2 tabindex="-1">${esc(p.name)}</h2>
      <p class="address">${i('pin',16)}${esc(p.address)}</p>
      ${p.districtAddress?`<p>District map lists ${esc(p.districtAddress)}. Marker and address above follow the city.</p>`:''}
      ${p.id===8?btn('explore',i('cube',19)+'Explore 3D school plan'+i('arrow',17),'','primary'):''}
      <h3>Water reports ${p.reports.length?'· '+p.reports.length:''}</h3>
      ${p.reports.length?p.reports.map(r=>link(r.url,`${i('doc',18)}<div><b>${esc(r.title)}</b>${r.dates.length?`<p>${r.dates.map(shortDate).join(' · ')}</p>`:''}</div>`,'report')).join(''):'<p>No reports for this school in the district index checked Dec 13, 2026. Water quality is unknown here.</p>'}
      ${link(sources.program,'District water program')}
    </div>`
    results.scrollTop=0
    moveFocus($('h2',results))
    if(narrow())$('.directory-card').scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'})
  }
  for(const p of schools){
    p.node=document.createElement('button')
    p.node.hidden=true
    pins.append(p.node)
    p.node.onclick=()=>p.node.group>1?center(p,Math.min(.64,camera.k*2.7)):show(p)
  }
  function search(){
    selected=null
    const q=input.value.toLowerCase().trim()
    filtered=schools.filter(p=>p.name.toLowerCase().includes(q))
    renderList()
    if(filtered.length===1)center(filtered[0],Math.max(base*1.4,.11))
    else fit()
  }
  input.oninput=search
  input.onkeydown=e=>{
    if(e.key==='Enter'&&filtered.length)show(filtered[0])
    else if(e.key==='Escape'){input.value='';search()}
  }
  main.onclick=e=>{
    const action=e.target.closest('button')?.dataset.action
    if(!action)return
    if(action.startsWith('school:'))show(schools.find(p=>p.id===Number(action.slice(7))))
    else if(action==='explore')explore()
    else if(action==='mapplus'||action==='mapminus')zoom(action==='mapplus'?1.5:1/1.5,0,0,true)
    else if(action==='clear'||action==='backlist'||action==='mapfit'){
      if(action!=='backlist')input.value=''
      search()
      if(action!=='mapfit')input.focus({preventScroll:true})
    }
  }
  const drag=(x,y)=>go({x:camera.x+x,y:camera.y+y,k:camera.k},false)
  gestures(geo,{drag,zoom,stop})
  geo.onkeydown=e=>{
    if(e.target!==geo)return
    const keys={ArrowUp:[0,50],ArrowDown:[0,-50],ArrowLeft:[50,0],ArrowRight:[-50,0]}
    if(keys[e.key]){e.preventDefault();drag(...keys[e.key])}
    if(e.key==='+'||e.key==='=')zoom(1.3)
    if(e.key==='-')zoom(1/1.3)
    if(e.key==='Home')fit()
  }
  renderList()
  fit(false)
  const resize=new ResizeObserver(()=>{fit(false);if(selected)center(selected,Math.max(base*1.6,.128))})
  resize.observe(geo)
  // The saved snapshot is ready first. Adopt city coordinates only for the
  // same audited set of schools. Reject partial, moved or re-keyed records.
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),6000)
  fetch(sources.geo,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
    .then(r=>r.ok?r.json():null).then(data=>{
      if(!active()||!data?.features?.length)return
      const live=schoolLayer(data,directory)
      if(live.length!==schools.length||!schools.every((s,n)=>{
        const z=live[n]
        return z.id===s.id&&z.cityName===s.cityName&&z.point.every((v,k)=>Number.isFinite(v)&&Math.abs(v-s.point[k])<200)
      }))return
      schools.forEach((s,n)=>s.point=live[n].point)
      $('#mode').textContent='· City data'
      paintSoon()
    }).catch(()=>{}).finally(()=>clearTimeout(timer))
  return {dispose(){controller.abort();clearTimeout(timer);stop();cancelAnimationFrame(frame);resize.disconnect();main.onclick=null}}
}
