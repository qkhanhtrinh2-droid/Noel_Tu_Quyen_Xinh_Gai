const base='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'
export function classify(p,aspect=1,holding=false){
  if(!p)return 0
  const distance=(i,j)=>Math.hypot((p[i].x-p[j].x)*aspect,p[i].y-p[j].y)
  const palm=Math.max(distance(0,9),distance(5,17))
  if(palm<.01)return 0
  const [index,middle,ring,little]=[8,12,16,20].map(i=>distance(i,0)>distance(i-2,0)*1.12)
  const rise=p[2].y-p[4].y
  if(!middle&&!ring&&!little&&(!index||p[8].y>p[5].y-.15*palm)
    && rise>.42*palm&&rise>Math.abs(p[2].x-p[4].x)*aspect
    && p[4].y<p[3].y&&p[4].y<p[5].y-.24*palm&&distance(4,8)>.48*palm)return 7
  // Separate thresholds keep the photo open through small fingertip tremors.
  if(distance(4,8)<(holding?.49:.36)*palm && (index||middle||ring||little||distance(8,0)>palm*1.15))return 3
  if(!index&&!middle&&!ring&&!little)return 1
  if(index&&!middle&&!ring&&!little&&p[8].y<p[6].y-.12*palm)return 8
  if(index&&middle&&(ring||little))return 2
  return 0
}
function debounceGesture(change){
  let candidate,stable=0,start
  return (next,now,delay)=>{
    if(next!==candidate){candidate=next;start=now}
    if(next!==stable&&now-start>=delay){
      stable=next
      change(next)
    }
    return stable
  }
}
export function trackHands(change,move){
  const scene=debounceGesture(value=>{if(value)change(value)})
  const pinch=debounceGesture(value=>change(value?3:0))
  const thumb=debounceGesture(value=>{if(value)change(7)})
  let last,pinched=[]
  return (hands,now,aspect=1,delay=300)=>{
    const gestures=hands.map(p=>classify(p,aspect,pinched.some(q=>Math.hypot(q.x-p[9].x,q.y-p[9].y)<.17)))
    pinched=hands.filter((_,i)=>gestures[i]===3).map(p=>p[9])
    const palms=hands.filter((_,i)=>gestures[i]===2).map(p=>p[9])
    const action=gestures.includes(8)||palms.length?2:gestures.includes(1)?1:0
    const stable=scene(action,now,delay)
    pinch(Number(gestures.includes(3)),now,delay)
    thumb(Number(gestures.includes(7)),now,delay)
    if(action!==2||stable!==2||!palms.length){last=null;return gestures}
    // MediaPipe can reorder detections when the second hand enters the frame.
    const distance=p=>Math.hypot(p.x-last.x,p.y-last.y)
    if(last)palms.sort((a,b)=>distance(a)-distance(b))
    const current=palms[0]
    if(last&&distance(current)<.2)move(last.x-current.x,current.y-last.y)
    last=current
    return gestures
  }
}
const chains=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]
function drawHand(ctx,points,color,pinching){
  const {width:w,height:h}=ctx.canvas
  const size=w/128
  ctx.lineWidth=size*.68
  ctx.strokeStyle=color
  ctx.beginPath()
  for(const chain of chains){
    chain.forEach((id,i)=>{
      const {x,y}=points[id]
      if(i)ctx.lineTo(x*w,y*h)
      else ctx.moveTo(x*w,y*h)
    })
  }
  ctx.stroke()
  ctx.strokeStyle='#071321'
  ctx.lineWidth=size*.37
  points.forEach(({x,y},i)=>{
    const tip=i===4||i===8
    ctx.fillStyle=tip?(pinching?'#ff528c':'#fff'):color
    ctx.beginPath()
    ctx.arc(x*w,y*h,size*(tip?2.05:1.34),0,Math.PI*2)
    ctx.fill()
    ctx.stroke()
  })
}
export function setupCamera(button,video,notify,change,move){
  const preview=document.querySelector('#preview'),quick=document.querySelector('#quick')
  const status=document.querySelector('#tracking'),ctx=document.querySelector('#dots').getContext('2d')
  let model,stream,track,session=0
  function results({multiHandLandmarks:hands=[],multiHandedness=[]}){
    if(!stream)return
    const {width,height}=ctx.canvas
    const gestures=track(hands,performance.now(),width/height,quick.checked?150:300)
    ctx.clearRect(0,0,width,height)
    hands.forEach((p,i)=>drawHand(ctx,p,multiHandedness[i]?.label==='Left'?'#4affdb':'#ffcf45',gestures[i]===3))
    const label=gestures.map(g=>['Bàn tay','Nắm','Xòe','Chụm','','','','Ngón cái','Ngón trỏ'][g]).join(' + ')||'Chưa thấy tay'
    if(status.textContent!==label)status.textContent=label
  }
  function stop(){
    session++
    stream?.getTracks().forEach(t=>t.stop())
    stream=null
    video.srcObject=null
    preview.hidden=true
    change(0)
    button.querySelector('span').textContent='Bật camera'
    button.setAttribute('aria-pressed','false')
  }
  async function frame(id){
    if(!stream||id!==session)return
    try{
      if(video.readyState>=2)await model.send({image:video})
      if(!stream||id!==session)return
      const next=()=>frame(id)
      if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(next)
      else requestAnimationFrame(next)
    }catch(e){console.error(e);stop();notify('Không thể nhận diện tay. Hãy dùng phím 1–3.')}
  }
  button.onclick=async()=>{
    if(stream)return stop()
    button.disabled=true
    button.querySelector('span').textContent='Đang mở…'
    try{
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480,frameRate:{ideal:30}},audio:false})
      video.srcObject=stream
      await video.play()
      if(!model){
        if(!window.Hands)await new Promise((resolve,reject)=>{
          const script=document.createElement('script')
          script.src=base+'hands.js';script.onload=resolve;script.onerror=reject
          document.head.append(script)
        })
        model=new window.Hands({locateFile:file=>base+file})
        model.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.52,minTrackingConfidence:.5})
        model.onResults(results)
      }
      track=trackHands(change,move)
      ctx.canvas.width=video.videoWidth
      ctx.canvas.height=video.videoHeight
      status.textContent='Đang khởi động…'
      preview.hidden=false
      button.querySelector('span').textContent='Tắt camera'
      button.setAttribute('aria-pressed','true')
      stream.getVideoTracks()[0].onended=stop
      frame(++session)
    }catch(e){console.error(e);stop();notify('Không mở được camera. Bạn có thể dùng phím 1–3.')}
    finally{button.disabled=false}
  }
  addEventListener('pagehide',stop)
}
