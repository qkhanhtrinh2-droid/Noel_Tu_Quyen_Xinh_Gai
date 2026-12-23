import config from './config.js'
import {createScene} from './scene.js'
import {setupCamera} from './hands.js'
const $=selector=>document.querySelector(selector)
const scene=createScene($('canvas'))
const title=$('h1')
title.textContent=config.christmas
$('article h2').textContent=config.letterTitle
decorateGifts()
decorateLetter()

function decorateGifts(){
  const palette={
    red:['#680719','#ed2828','#ff7361','#b10b1d','#740c1a'],
    gold:['#af6210','#ffce47','#fff6bf','#e6a62a','#9a500c'],
    pearl:['#92867b','#fff6e1','#ffffff','#ece4d9','#a79995']
  }
  const gradients=Object.entries(palette).map(([name,colors])=>
    `<linearGradient id="${name}" x2="1" y2=".24">${colors.map((color,i)=>
      `<stop offset="${i/4}" stop-color="${color}"/>`).join('')}</linearGradient>`).join('')
  function box(x,y,w,h,wrap,bow,flip=1){
    const ribbon='url(#'+bow+')'
    const loop=sign=>`<g transform="scale(${sign} 1)">
      <path d="M0 0Q32 -37 36 -14Q37 0 0 2Z" fill="${ribbon}"/>
      <path d="M4 0Q32 -22 32 -11Q30 -4 4 0" fill="#390300" opacity=".42"/>
      <path d="M0 1C14 11 9 29 27 34L15 32L11 39Q5 11 0 5" fill="${ribbon}"/>
    </g>`
    return `<g transform="translate(${x} ${y}) scale(${flip*w/100} ${h/80}) translate(-50 0)">
      <path d="M0 8L21 0H100V72L79 80H0Z" fill="url(#${wrap})"/>
      <path d="M79 8L100 0V72L79 80Z" fill="#260005" opacity=".34"/>
      <path d="M0 8L21 0H100L79 8Z" fill="#fff9d5" opacity=".48"/>
      <path d="M0 39H79L100 31V44L79 52H0Z" fill="${ribbon}"/>
      <path d="M32 80V8L53 0H69L48 8V80Z" fill="${ribbon}"/>
      <path d="M0 20H79L100 12" stroke="#380810" opacity=".32" fill="none" stroke-width="2"/>
      <path fill="#f5fbff" d="M-2 9Q7 -1 21 0Q29 -6 43 -3Q57 -6 63 -2Q96 -6 101 1L80 11Q73 10 68 16Q64 20 61 11Q50 14 44 10Q19 8 12 13Q-2 16 -2 9"/>
      <g transform="translate(40 43) scale(.87)">${loop(1)}${loop(-1)}
      <rect x="-7" y="-6" width="14" height="14" rx="5" fill="${ribbon}"/></g>
    </g>`
  }
  $('#gift svg').innerHTML=`<defs>${gradients}</defs>
    <ellipse cx="210" cy="112" rx="208" ry="20" fill="#e3f4ff"/>
    ${box(66,50,94,62,'red','pearl')}
    ${box(347,44,94,62,'gold','pearl',-1)}
    ${box(202,38,104,65,'red','gold')}
    ${box(127,19,84,60,'pearl','gold')}
    ${box(294,11,87,70,'red','gold',-1)}
    ${box(97,66,75,54,'gold','red')}
    ${box(302,69,95,54,'red','pearl',-1)}
    ${box(197,61,117,67,'pearl','red')}
    <path fill="#f4fbff" d="M6 113Q25 99 51 108T111 118Q131 109 150 123T214 127Q270 112 287 119Q308 106 346 111T411 113Q389 135 209 135T6 113"/>`
}

function decorateLetter(){
  const leaves=Array.from({length:10},(_,i)=>
    `<g transform="rotate(${i*36})"><path d="M0 -22Q-18 -40 1 -62Q17 -39 0 -22" fill="${i%2?'#337662':'#164638'}"/>
    <path d="M0 -24L1 -58" stroke="#c9bb78" opacity=".6"/></g>`).join('')
  const petals=Array.from({length:23},(_,i)=>
    `<path transform="rotate(${i*137}) scale(${Math.pow(.902,i)})"
      d="M-37 -12C-53 -43 -17 -48 -3 -46C18 -50 48 -34 39 -6Q34 14 15 24Q27 -22 -37 -12Z"
      fill="url(#roseTint)" stroke="#ffdfdb" stroke-width=".7"/>`).join('')
  $('#falling').innerHTML=`<svg width="0" height="0"><defs>
    <linearGradient id="roseTint" x2=".12" y2="1">
      <stop stop-color="#fff3f5"/><stop offset=".2" stop-color="#ffb5ce"/>
      <stop offset=".65" stop-color="#ec658e"/><stop offset="1" stop-color="#ab355f"/>
    </linearGradient>
    <g id="rose">${leaves}<circle r="40" fill="#990637"/>${petals}</g>
  </defs></svg>`
  const clusters=[[47,86,34],[102,52,43],[157,84,36],[75,113,42],[139,132,45],
    [38,142,33],[103,94,42],[171,151,32],[75,169,44],[124,177,38],[101,137,47]]
  for(const corner of document.querySelectorAll('.bouquet')){
    corner.innerHTML=`<svg viewBox="0 0 210 340">
      <path fill="#ffece7" stroke="#dbaa7b" d="M3 111L64 74L104 129L157 69L208 115L137 267L153 322L70 324L80 264Z"/>
      ${clusters.map(([x,y,r],i)=>`<use href="#rose" transform="translate(${x} ${y}) rotate(${i*45}) scale(${r/64})"/>`).join('')}
      <path fill="#f9afc7" stroke="#fff3de" d="M5 144L130 251L145 315L63 306L80 253Z"/>
      <path fill="#ffdae4" stroke="#fff9e7" d="M206 143L131 261L150 321L94 312L80 249Z"/>
      <path fill="none" stroke="#c64976" stroke-width="9" d="M78 250L132 253M105 252C34 203 48 286 105 252C165 210 174 279 105 252Q77 277 56 319M105 252Q145 285 153 305"/>
    </svg>`
  }
  for(let i=0;i<52;i++){
    const flake=document.createElement('span')
    const size=9+Math.random()*19
    flake.style.cssText=`left:${Math.random()*100}%;width:${size}px;--drift:${Math.random()*36-18}vw;--speed:${4+Math.random()*5}s;--wait:${.45+Math.random()*5}s;--spin:${Math.random()*600+240}deg`
    $('#falling').append(flake)
  }
}
let photo=0, mode=1, timer, toast
const invite=$('#invite')
let lastPhoto=false
function backgroundMode(){return scene.open?2:1}
function setBackground(key){
  scene.open=key===2
}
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
  lastPhoto=false
  if(mode===3)act(backgroundMode())
  for(const src of photos)if(src.startsWith('blob:'))URL.revokeObjectURL(src)
  photos=files.map(file=>URL.createObjectURL(file))
  photo=0
  $('#album').textContent='Đã chọn '+photos.length+' ảnh. Đóng hướng dẫn để bắt đầu.'
}
function showPhoto(){
  lastPhoto=false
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
  lastPhoto=index===photos.length-1
  img.onerror=()=>{
    if(photos[index]!==src)return
    photos.splice(index,1)
    photo=index
    if(mode===3)showPhoto()
  }
  img.src=src
  $('figcaption').textContent='♡  '+(index+1)+' / '+photos.length
  if(lastPhoto)$('figcaption').textContent+='  ·  Xem xong ›'
}
function notify(text){
  clearTimeout(toast)
  $('output').textContent=text
  toast=setTimeout(()=>$('output').textContent='',3600)
}
const ICONS={
  'tree-pine':`<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7z"/><path d="M12 22v-3"/></svg>`,
  'sparkles':`<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/></svg>`,
  'images':`<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/></svg>`
}
const buttons=['Cây thông','Bung hạt','Kỷ niệm'].map((label,i)=>{
  const key=i+1
  const icon=['tree-pine','sparkles','images'][i]
  const btn=document.createElement('button')
  btn.innerHTML=ICONS[icon]+label
  btn.title=label+' ('+key+')'
  btn.onclick=()=>act(key)
  $('nav').append(btn)
  return btn
})
function fitLetter(){
  const p=$('article p')
  const text=p.textContent,scroll=p.scrollTop
  p.textContent=config.letter
  const min=innerWidth<600?15:16
  for(let size=innerWidth<600?17:20;size>=min;size-=.5){
    p.style.fontSize=size+'px'
    if(p.scrollHeight<=p.clientHeight+1)break
  }
  p.textContent=text
  p.scrollTop=scroll
}
function revealLetter(){
  const p=$('article p')
  p.textContent=''
  fitLetter()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    p.textContent=config.letter
    return
  }
  const start=performance.now()+2440
  const length=config.letter.length
  const pace=Math.min(24,10500/length)
  timer=setInterval(()=>{
    const i=Math.max(0,Math.floor((performance.now()-start)/pace))
    const follow=p.scrollHeight-p.clientHeight-p.scrollTop<4
    p.textContent=config.letter.slice(0,i)
    if(follow)p.scrollTop=p.scrollHeight
    if(i>=length)clearInterval(timer)
  },32)
}
addEventListener('resize',()=>{if(mode===5)fitLetter()})
function act(key){
  const finished=mode===3&&lastPhoto&&key!==5
  if(finished){
    lastPhoto=false
    key=1
  }
  if(key===mode && key===5)key=backgroundMode()
  mode=key
  clearInterval(timer)
  if(key<3)setBackground(key)
  document.body.classList.toggle('photo',key===3)
  document.body.classList.toggle('letter',key===5)
  $('#gift').hidden=scene.open||key===3||key===5
  if(key===3)showPhoto()
  if(key===5){
    revealLetter()
  }
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(key===i+1)))
  if(finished)invite.showModal()
}
act(1)
function acceptLetter(){
  invite.close()
  act(5)
}
$('#accept').onclick=acceptLetter
$('#later').onclick=()=>invite.close()
$('#gift').onclick=()=>act(5)
$('#dismiss').onclick=()=>act(backgroundMode())
for(const el of ['figure','#shade'])$(el).onclick=()=>act(backgroundMode())
$('#guide').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('#full').onclick=async()=>{
  try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
  catch{notify('Trình duyệt chưa hỗ trợ toàn màn hình')}
}
addEventListener('keydown',e=>{
  if(invite.open)return
  if(e.repeat||$('dialog').open||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^[1235]$/.test(e.key))act(+e.key)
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
  if(invite.open){
    if(gesture===7)acceptLetter()
    return
  }
  if(gesture===7)return
  if($('dialog').open||mode===5)return
  if(gesture===0){
    if(mode===3)act(backgroundMode())
  }else if(mode===3){
    if([1,2].includes(gesture))setBackground(gesture)
  }else act(gesture)
},(dx,dy)=>{
  if(scene.open){scene.yaw+=dx*5;scene.pitch+=dy*4}
})
