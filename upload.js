import {$,btn,clamp,modal,dialog,moveFocus} from './ui.js'
import {fixtures} from './data/fixtures.js'
import {icon as i} from './icons.js'

function store(key,op,record) {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('retest-private-plans',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('positions')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result
      const tx=db.transaction('positions',op==='get'?'readonly':'readwrite')
      const table=tx.objectStore('positions')
      const work=op==='put'?table.put(record,key):table[op](key)
      tx.oncomplete=()=>{db.close();resolve(work.result)}
      tx.onabort=()=>{db.close();reject(tx.error)}
    }
  })
}
async function normalize(file){
  if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a PNG, JPEG or WebP image of one floor.')
  if(file.size>15*1024*1024)throw Error('Choose a file smaller than 15 MB.')
  let image
  try {image=await createImageBitmap(file)}catch{throw Error('Could not read this image. Try another export.')}
  const canvas=document.createElement('canvas')
  const s=Math.min(1,2800/Math.max(image.width,image.height))
  canvas.width=Math.max(1,Math.round(image.width*s));canvas.height=Math.max(1,Math.round(image.height*s))
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(image,0,0,canvas.width,canvas.height)
  image.close()
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Could not prepare image.')),'image/png'))
}
let dispose
export function upload(initial){
  dispose?.()
  modal('Your floor plan',`<p>Longfellow Elementary · Select a fixture and upload an image of its floor. Your plan and pin stay in this browser.</p>
    <label class="picker">Fixture<select id="fixture-select">${fixtures.map(f=>`<option value="${f.id}" ${initial===f?'selected':''}>${f.name} · Floor ${f.floor} · ${f.id}</option>`).join('')}</select></label>
    <div class="droparea"><input type="file" id="plan-file" accept="image/png,image/jpeg,image/webp" hidden>
      ${btn('browse',i('upload')+'Upload floor plan','','subtle')}<p>Drop a PNG, JPEG or WebP here · Up to 15 MB</p></div>
    <div class="error" role="alert"></div>
    <div id="preview" hidden>
      <p>Click the plan to place a pin. Drag to adjust or use arrow keys.</p>
      <button class="placement" aria-label="Set fixture position on floor plan"><img alt="Your floor plan"><span hidden>${i('drop',18)}</span></button>
      <div id="coords" role="status"></div>
      ${btn('save-position',i('check')+'Confirm position','','primary')}
      ${btn('remove','Remove saved plan','','link')}
    </div>
    <p class="local-note">Your annotation is separate from the district records and the 2016 plan.</p>`,'wide upload')
  let url,blob,pos,saved,request=0,live=true
  const get=sel=>$(sel,dialog)
  const select=get('select'),file=get('input'),error=get('.error'),preview=get('#preview'),canvas=get('.placement')
  const pin=get('.placement span'),save=get('[data-action="save-position"]'),remove=get('[data-action="remove"]'),coords=get('#coords')
  dispose=()=>{live=false;URL.revokeObjectURL(url);dialog.removeEventListener('close',dispose)}
  dialog.addEventListener('close',dispose,{once:true})
  const draw=()=>{
    save.disabled=!pos
    pin.hidden=!pos
    if(pos){pin.style.left=pos.x*100+'%';pin.style.top=pos.y*100+'%'}
    coords.textContent=pos?`${select.value} · ${(pos.x*100).toFixed(1)}% across, ${(pos.y*100).toFixed(1)}% down`:'Choose a position for '+select.value+'.'
    save.innerHTML=i('check')+'Confirm position'
    pin.classList.remove('saved')
    remove.hidden=!saved
    remove.textContent='Remove saved plan'
    remove.dataset.confirm=''
  }
  function show(data){
    URL.revokeObjectURL(url)
    blob=data?.blob
    pos=data?.pos
    preview.hidden=!blob
    if(!blob)return
    url=URL.createObjectURL(blob)
    get('img').src=url
    draw()
    if(data?.when)confirmed(data.when)
  }
  function confirmed(when){
    save.disabled=true
    save.innerHTML=i('check')+'Position confirmed'
    pin.classList.add('saved')
    coords.textContent='Saved locally · '+select.value+' · '+new Date(when).toLocaleDateString('en-US')
    remove.hidden=false
  }
  async function load(){
    preview.hidden=true
    const n=++request
    error.textContent=''
    try{
      const data=await store(select.value,'get')
      if(live&&n===request){saved=data;show(data)}
    }catch{error.textContent='Enable local site storage to save plans.'}
  }
  async function choose(img){
    if(!img)return
    const n=++request
    error.textContent=''
    try{
      const image=await normalize(img)
      if(!live||n!==request)return
      show({blob:image});moveFocus(canvas,true)
    } catch(e){if(live&&n===request)error.textContent=e.message}
    file.value=''
  }
  select.onchange=load
  get('[data-action="browse"]').onclick=()=>file.click()
  file.onchange=()=>choose(file.files[0])
  const drop=get('.droparea')
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
  drop.ondragleave=()=>drop.classList.remove('over')
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');choose(e.dataTransfer.files[0])}
  const place=e=>{
    const rect=get('img').getBoundingClientRect()
    pos={x:clamp((e.clientX-rect.left)/rect.width,0,1),y:clamp((e.clientY-rect.top)/rect.height,0,1)}
    draw()
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);place(e)}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))place(e)}
  canvas.onclick=e=>{if(!e.detail&&!pos){pos={x:.5,y:.5};draw()}}
  canvas.onkeydown=e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!d)return
    e.preventDefault()
    const step=e.shiftKey?.05:.005
    pos={x:clamp((pos?.x??.5)+d[0]*step,0,1),y:clamp((pos?.y??.5)+d[1]*step,0,1)}
    draw()
  }
  save.onclick=async()=>{
    if(!pos||!blob)return
    const data={pos,blob,when:new Date().toISOString()}
    const n=++request
    try{
      await store(select.value,'put',data)
      if(n===request&&live){error.textContent='';saved=data;confirmed(data.when)}
    }catch{error.textContent='Position was not saved. Check storage permission or try a smaller image.'}
  }
  remove.onclick=async()=>{
    if(!remove.dataset.confirm){remove.dataset.confirm='yes';remove.textContent='Click again to delete this local plan';return}
    try{await store(select.value,'delete');load()}catch{error.textContent='Could not remove the plan. Try again.'}
  }
  load()
}
