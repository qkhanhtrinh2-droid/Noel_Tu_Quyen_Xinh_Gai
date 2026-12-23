import config from './config.js'
import {createScene} from './scene.js'
import {setupCamera} from './hands.js'
const $=selector=>document.querySelector(selector)
const scene=createScene($('canvas'))
const title=$('h1')
title.textContent=config.christmas
let photo=0, mode=1, timer, toast
let photos=config.photos.slice(0,10).map(name=>'images/'+encodeURIComponent(name))
const picker=$('input[type=file]')
picker.onchange=()=>{
  const files=Array.from(picker.files)
  if(!files.length)return
  if(files.length>10){
    $('#album').textContent='Bạn đã chọn hơn 10 ảnh. Vui lòng chọn lại.'
    picker.value=''
    return
  }
  for(const src of photos)if(src.startsWith('blob:'))URL.revokeObjectURL(src)
  photos=files.map(file=>URL.createObjectURL(file))
  photo=0
  $('#album').textContent='Đã chọn '+photos.length+' ảnh.'
}
function showPhoto(){
  const img=$('img')
  if(!photos.length){
    img.onerror=null
    img.src='images/demo.jpg'
    $('figcaption').textContent='Ảnh mẫu · Nhấn ? để chọn ảnh'
    return
  }
  const index=photo%photos.length
  const src=photos[index]
  photo=(index+1)%photos.length
  img.onerror=()=>{
    if(photos[index]!==src)return
    photos.splice(index,1)
    photo=index
    if(mode===3)showPhoto()
  }
  img.src=src
  $('figcaption').textContent='♡  '+(index+1)+' / '+photos.length
}
function notify(text){
  clearTimeout(toast)
  $('output').textContent=text
  toast=setTimeout(()=>$('output').textContent='',3600)
}
const buttons=['Cây thông','Bung hạt','Kỷ niệm'].map((label,i)=>{
  const key=i+1
  const icon=['tree-pine','sparkles','images'][i]
  const btn=document.createElement('button')
  btn.innerHTML=`<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">${ICONS[icon]}</svg>`+label
  btn.title=label+' ('+key+')'
  btn.onclick=()=>act(key)
  $('nav').append(btn)
  return btn
})
const ICONS={
  'tree-pine':`<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7z"/><path d="M12 22v-3"/>`,
  'sparkles':`<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>`,
  'images':`<path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/>`
}
function act(key){
  mode=key
  clearInterval(timer)
  document.body.classList.toggle('photo',key===3)
  if(key===3)showPhoto()
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(key===i+1)))
}
act(1)
addEventListener('keydown',e=>{
  if($('dialog').open)return
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^[123]$/.test(e.key))act(+e.key)
  if(e.key==='Escape')act(1)
})
const canvas=$('#scene')
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)){
    scene.yaw+=e.movementX*.009
    scene.pitch+=e.movementY*.007
  }
}
setupCamera($('#cam'),$('video'),notify,gesture=>{
  if($('dialog').open)return
  if(gesture===0){
    act(1)
  }else if(mode===3){
    if([1,2].includes(gesture)){}
  }else act(gesture)
},(dx,dy)=>{
  scene.yaw+=dx*5
  scene.pitch+=dy*4
})
