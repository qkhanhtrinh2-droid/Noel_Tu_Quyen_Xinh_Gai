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
  const btn=document.createElement('button')
  btn.textContent=label
  btn.title=label+' ('+key+')'
  btn.onclick=()=>act(key)
  $('nav').append(btn)
  return btn
})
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
