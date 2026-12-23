import * as T from 'https://unpkg.com/three@0.170.0/build/three.module.js'

export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-500,500,500,-500,1,6000)
  camera.position.z=3000
  const state={open:false,yaw:0,pitch:0}
  const rand=Math.random, tau=2*Math.PI
  const attrs={position:[],cloud:[],tint:[],info:[]}
  // Kinds: needles, garland, ornaments, snow, reflection, star
  function point(x,y,z,color,size,kind=0) {
    attrs.position.push(x,y,z)
    const a=rand()*tau, r=Math.sqrt(rand())*1.45
    attrs.cloud.push(r*Math.cos(a),rand()*2.2-1.1,r*Math.sin(a))
    attrs.tint.push(...new T.Color(color).convertLinearToSRGB().toArray())
    attrs.info.push(size,kind,rand()*100)
  }
  // Trunk, aligned with the bottom of the canopy and the snowbank.
  for(let i=0;i<4800;i++){
    const a=rand()*tau,t=rand(),r=18+4*t+2*Math.sin(11*a)
    point(Math.cos(a)*r,t,Math.sin(a)*r,i%12?0x874416:0xffb957,3+rand()*4,6)
  }
  const greens=[0x0b9761,0x15be66,0x7dd84c,0x0add94,0x049a65,0x8eef92,0x32b549]
  for(let i=0;i<23000;i++){
    const t=rand()**.65,a=tau*rand(),layer=t*8
    const fringe=Math.sin(13*a+Math.floor(layer)*3)*.5+Math.sin(a*29)*.28
    const r=(6+206*t)*(.74+.26*(layer%1)+fringe*.085)*(.2+.82*rand()**.35)
    const y=251-541*t+fringe*14*t+rand()*12-13*t
    const gold=rand()<.14
    point(Math.cos(a)*r,y,Math.sin(a)*r,gold?0xffcf59:greens[i%7],gold?4+rand()*7:2+rand()*6)
  }
  for(let i=0;i<4400;i++){
    const t=rand(),a=tau*(t*4.65+.14),r=10+199*t+(rand()-.5)*14
    point(Math.cos(a)*r,244-538*t+(rand()+rand()-1)*18,Math.sin(a)*r,i%3?0xffc43c:0xfff5b8,3+rand()**3*12,1)
  }
  for(let i=0;i<64;i++){
    const t=.11+.87*(i/64)**.74,a=i*2.4,r=9+196*t
    point(Math.cos(a)*r,249-t*540,Math.sin(a)*r,[0xe51c27,0xffac20,0xcc0b15,0xffdf78,0x109cc0][i%5],(13+rand()*18)*(.6+.55*t),2)
  }
  for(let i=0;i<1550;i++)point(rand()-.5,rand(),0,i%6?0xe6f4ff:0xffd697,1+rand()**6*9,3)
  for(let i=0;i<3000;i++){
    const a=rand()*tau,r=i<950?(i%2?229:253)+rand()*2:rand()**2*450
    point(Math.cos(a)*r,-311+Math.sin(a)*r*.119,Math.sin(a)*r,i%3?0xfacf68:0x57da93,1+rand()*5,4)
  }
  point(0,275,0,0xffcb46,168,5)
  const geometry=new T.BufferGeometry()
  for(const [name,data] of Object.entries(attrs))geometry.setAttribute(name,new T.Float32BufferAttribute(data,3))
  const uniforms=Object.fromEntries(['time','spread','aspect','scale','unit','yaw','pitch','offset','base','heightScale'].map(k=>[k,{value:0}]))
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:`
      attribute vec3 tint, cloud, info;
      uniform float time,spread,aspect,scale,unit,yaw,pitch,offset,base,heightScale;
      varying vec3 color;
      varying float kind,light,alpha;
      mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        kind=info.y;
        float seed=info.z;
        vec3 p=position;
        float s=info.x;
        alpha=1.;
        light=.74+.26*sin(time*(1.7+fract(seed)*2.)+seed);
        color=tint;
        if(kind==3.){
          p.x=(p.x*aspect)*1000.+sin(time*.4+seed)*12.;
          p.y=(fract(p.y-time*(.012+.023*fract(seed)))-.5)*1000.;
          alpha=.36+.45*fract(seed);
        }else{
          p*=scale;
          p.y=position.y*heightScale+offset;
          if(kind==4.)p.y=base+(position.y+311.)*scale;
          if(kind==6.)p.y=mix(offset-274.*heightScale,base,position.y);
          p.xz=rot(yaw)*p.xz;
          if(kind<3.){
            vec3 c=cloud;
            c.xz=rot(yaw+spread*.52)*c.xz;
            c.yz=rot(pitch)*c.yz;
            c.xy=rot(time*.72+.23*sin(time*1.3+seed))*c.xy;
            c*=vec3(540.*aspect,535.,550.);
            p=mix(p,c,spread);
            float depth=clamp(p.z/500.+.86,.35,1.55);
            s*=mix(scale,1.25,spread)*depth;
            if(kind<2.)alpha*=depth*(kind==0.?.73:1.);
            if(kind==2.) {light=1.;s*=1.14;alpha=mix(smoothstep(-70.,50.,p.z),1.,spread);}
          }else{
            alpha=1.-spread;
            s*=scale;
            if(kind==6.)alpha*=.16+.13*smoothstep(-20.,20.,p.z);
            if(kind==4.)alpha*=.56;
          }
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=max(1.,unit*s);
      }`,
    fragmentShader:`
      varying vec3 color;
      varying float kind,light,alpha;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float r=length(uv);
        if(r>1.)discard;
        vec3 col=color;
        float glow=exp(-5.*r*r)*.28+1.-smoothstep(.11,.39,r);
        if(kind==2.){
          vec3 n=vec3(uv,sqrt(1.-r*r));
          float d=max(0.,dot(n,normalize(vec3(-.46,-.58,.65))));
          col=col*(.23+.8*d+.65*pow(r,6.))+vec3(1.,.96,.81)*pow(d,24.);
          col+=.5*col*exp(-100.*pow(abs(r-.84),2.));
          glow=1.-smoothstep(.9,1.,r);
        }
        if(kind==5.){
          float angle=atan(uv.x,-uv.y);
          float u=abs(mod(angle+.62832,1.25664)-.62832);
          float edge=.133/cos(1.146-u);
          glow=exp(-r*4.)*light+exp(-r*10.)*1.6;
          glow+=.38*exp(-abs(uv.x*uv.y)*170.)*(1.-r);
          glow*=1.-smoothstep(.65,1.,r);
          if(r<edge){glow=1.;col=mix(vec3(1.,.66,.08),vec3(1.,.96,.64),float(sin(angle*5.)>0.));}
        }
        gl_FragColor=vec4(col*alpha*light*glow,kind==2.?alpha*glow:0.);
      }`
  })
  const points=new T.Points(geometry,material)
  points.frustumCulled=false
  scene.add(points)
  function resize(){
    const w=innerWidth,h=innerHeight,ratio=Math.min(2,devicePixelRatio)
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    camera.right=500*w/h;camera.left=-camera.right;camera.updateProjectionMatrix()
    uniforms.aspect.value=w/h
    uniforms.scale.value=Math.min(w<=720?.86:1,w/h*1.94)
    const ground=Math.min(.81,1-(h<=600?78:121)/h)
    const top=w<=720&&h>550?.25:.21
    uniforms.base.value=(.5-ground)*1000
    uniforms.heightScale.value=(ground-top-.145)*1000/580
    uniforms.offset.value=(.5-top)*1000-275*uniforms.heightScale.value
    uniforms.unit.value=h*ratio/1000
  }
  addEventListener('resize',resize);resize()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let last=performance.now()
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.08,(now-last)/1000);last=now
    if(!reduced){
      uniforms.time.value+=dt
      state.yaw+=dt*(state.open?.045:.16)
    }
    for(const [k,v] of Object.entries({spread:+state.open,yaw:state.yaw,pitch:state.pitch})){
      uniforms[k].value+=(v-uniforms[k].value)*(reduced?1:1-Math.exp(-dt*(k==='spread'?3.6:6)))
    }
    renderer.render(scene,camera)
  })
  return state
}
