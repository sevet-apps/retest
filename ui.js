import {icon as i} from './icons.js'
import {sources} from './data/sources.js'

export const $=(selector,parent=document)=>parent.querySelector(selector)
export const $$=(selector,parent=document)=>[...parent.querySelectorAll(selector)]
export const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const btn=(action,body,label='',cls='')=>`<button type="button" class="${cls}" data-action="${action}" ${label?`aria-label="${esc(label)}" title="${esc(label)}"`:''}>${body}</button>`
export const link=(url,body,cls='link')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${body} ${i('external',15)}</a>`
export const pdf=(key,page,text,cls)=>link(sources[key]+'#page='+page,i('doc',16)+esc(text),cls)
export const shortDate=iso=>new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})
export const narrow=()=>matchMedia('(max-width:800px)').matches
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
export const dialog=$('dialog')
let timer
export function toast(message) {
  const box=$('#toast')
  box.textContent=message
  box.classList.add('visible')
  clearTimeout(timer)
  timer=setTimeout(()=>box.classList.remove('visible'),3200)
}
export function modal(title,html,style='') {
  dialog.className=style
  dialog.innerHTML=`<div class="modal-head"><h2 tabindex="-1" id="modal-heading">${esc(title)}</h2>${btn('dismiss',i('x',21),'Close dialog')}</div><div class="modal-body">${html}</div>`
  if (!dialog.open) dialog.showModal()
  $('#modal-heading').focus({preventScroll:true})
  dialog.scrollTop=0
}
dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})

export function moveFocus(el,scroll=false) {
  el?.focus({preventScroll:true})
  if(scroll && el)el.scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'})
}

// Shared pan, wheel and pinch math for the district map and both floors.
export function gestures(el, {drag,zoom,stop,rotate}) {
  const pointers=new Map()
  let previous, distance, center, moved=0
  const gap=()=>{
    const [a,b]=[...pointers.values()]
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  const point=e=>{
    const rect=el.getBoundingClientRect()
    return {x:e.clientX-rect.left-rect.width/2,y:e.clientY-rect.top-rect.height/2}
  }
  el.oncontextmenu=e=>e.preventDefault()
  el.onpointerdown=e=>{
    if(e.target.closest('button,a,input') && e.pointerType!=='touch'){moved=0;return}
    stop()
    if(!pointers.size)moved=0
    pointers.set(e.pointerId,point(e))
    previous=point(e)
    if(pointers.size===2) {
      distance=gap()
      const [a,b]=[...pointers.values()]
      center={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
      moved=10
    }
    if(!e.target.closest('button'))el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    const pos=point(e),dx=pos.x-previous.x,dy=pos.y-previous.y
    moved+=Math.hypot(dx,dy)
    pointers.set(e.pointerId,pos)
    if(moved>5 && !el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId)
    if(pointers.size===2) {
      const [a,b]=[...pointers.values()],next=gap()
      const c={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
      if(distance>5)zoom(next/distance,center.x,center.y)
      drag(c.x-center.x,c.y-center.y)
      center=c
      distance=next
    } else if(moved>3){
      if(rotate && !e.shiftKey && e.buttons!==2)rotate(dx,dy)
      else drag(dx,dy)
    }
    previous=pos
  }
  function release(e) {
    pointers.delete(e.pointerId)
    previous=pointers.values().next().value
  }
  el.onpointerup=el.onpointercancel=release
  el.addEventListener('click',e=>{
    if(e.detail && moved>6){e.preventDefault();e.stopPropagation()}
    moved=0
  },true)
  el.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    const p=point(e)
    zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0019),p.x,p.y,true)
  },{passive:false})
}
