/* Рендер, материалы, постобработка, звук */
const $=i=>document.getElementById(i),T=window.THREE;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const isTouch=()=>document.body.classList.contains('touch');
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');

/* ---------- звук ---------- */
let A=null;
function initAudio(){
 if(A)return;
 try{
  const c=new (window.AudioContext||window.webkitAudioContext)(),m=c.createDynamicsCompressor(),v=c.createGain();v.gain.value=.85;m.connect(v).connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),n=nb.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
  const ir=c.createBuffer(2,c.sampleRate*1.4,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++){const t=i/q.length;q[i]=(Math.random()*2-1)*Math.pow(1-t,3.2)*(i<900?i/900:1)}}
  const rv=c.createConvolver(),rg=c.createGain();rv.buffer=ir;rg.gain.value=.55;rv.connect(rg).connect(m);
  A={c,m,nb,rv};
  for(const [f,g] of [[41,.1],[43.3,.08],[61.7,.03]]){const o=c.createOscillator(),k=c.createGain(),l=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.frequency.value=130;k.gain.value=g;o.connect(l).connect(k).connect(m);o.start()}
  const r=c.createBufferSource(),f=c.createBiquadFilter(),k=c.createGain();r.buffer=nb;r.loop=true;f.type='lowpass';f.frequency.value=700;k.gain.value=.02;r.connect(f).connect(k).connect(m);r.start();
  const mo=c.createOscillator(),mf=c.createBiquadFilter(),mg=c.createGain();mo.type='sawtooth';mo.frequency.value=55;mf.type='lowpass';mf.frequency.value=220;mg.gain.value=0;mo.connect(mf).connect(mg).connect(m);mo.start();A.fight=mg.gain;
 }catch(e){A=null}
}
function sink(at,wet){const c=A.c,g=c.createGain();let v=1;
 if(at&&window.cam3){const p=cam3.position,dx=at.x-p.x,dz=at.z-p.z,d=Math.hypot(dx,dz);v=1/(1+d*.28);const s=c.createStereoPanner(),yaw=cam3.rotation.y;s.pan.value=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(d,.6),-1,1)*.8;g.connect(s);s.connect(A.m);if(wet)s.connect(A.rv)}
 else{g.connect(A.m);if(wet)g.connect(A.rv)}g.gain.value=v;return g}
function noise(t,len,f,g,type='lowpass',at,wet){if(!A)return;const c=A.c,s=c.createBufferSource(),q=c.createBiquadFilter(),k=c.createGain(),a=c.currentTime+t;s.buffer=A.nb;q.type=type;q.frequency.value=f;k.gain.setValueAtTime(g,a);k.gain.exponentialRampToValueAtTime(.0001,a+len);s.connect(q).connect(k).connect(sink(at,wet));s.start(a,Math.random());s.stop(a+len)}
function tone(t,len,f1,f2,g,type='sine',at,wet){if(!A)return;const c=A.c,o=c.createOscillator(),k=c.createGain(),a=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f1,a);o.frequency.exponentialRampToValueAtTime(f2,a+len);k.gain.setValueAtTime(g,a);k.gain.exponentialRampToValueAtTime(.0001,a+len);o.connect(k).connect(sink(at,wet));o.start(a);o.stop(a+len)}
const S={
 knock(at){for(const t of [0,.32,.64]){tone(t,.13,130,55,.7,'sine',at,1);noise(t,.05,900,.35,'lowpass',at,1)}},
 radio(){noise(0,.16,2400,.09,'bandpass');tone(.02,.07,1250,1240,.03,'square')},
 creak(at){tone(0,.9,170,95,.05,'sawtooth',at,1);tone(.12,.7,212,130,.03,'sawtooth',at,1)},
 shot(at){noise(0,.05,9000,1,'highpass',at,1);noise(0,.22,3200,1.1,'lowpass',at,1);noise(0,.9,500,.6,'lowpass',at,1);tone(0,.18,190,38,1.1,'sine',at)},
 hit(){noise(0,.08,500,.7);tone(0,.12,110,50,.6)},body(at){noise(0,.09,900,.5,'lowpass',at);tone(0,.1,140,60,.4,'sine',at)},
 ric(at){noise(0,.12,4200,.18,'bandpass',at,1);if(Math.random()<.35)tone(.01,.35,2600+rnd(900),900,.03,'sine',at,1)},
 fall(at){tone(0,.2,85,38,.8,'sine',at,1);noise(0,.2,480,.5,'lowpass',at,1)},shell(){tone(.42,.05,3900,3600,.03,'triangle');tone(.55,.05,4300,4100,.015,'triangle')},
 beat(){tone(0,.12,62,40,.5);tone(.2,.12,55,36,.35)},
 step(w,at,v=1){noise(0,.09,w?900:340,(w?.12:.13)*v,'lowpass',at);tone(0,.07,w?95:70,45,.1*v,'sine',at)},
 cloth(at){noise(0,.25,1500,.07,'bandpass',at)},gun(){noise(0,.05,3200,.25,'bandpass');noise(.13,.05,2300,.25,'bandpass')},click(){noise(0,.03,3800,.2,'bandpass')},
 slam(at){tone(0,.25,90,38,.9,'sine',at,1);noise(0,.18,900,.6,'lowpass',at,1)},ding(at){tone(0,.9,880,878,.16,'sine',at,1);tone(.25,1.1,660,659,.14,'sine',at,1)},lift(at){noise(0,1.1,300,.25,'lowpass',at,1)}
};

/* ---------- рендер ---------- */
let ren;
try{ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})}catch(e){}
if(!ren||!ren.capabilities.isWebGL2){$('go').textContent="Can't start";const p=document.createElement('p');p.textContent=T?'Your browser would not start 3D graphics (WebGL 2). Try Chrome or turn on hardware acceleration.':'The 3D library did not load. Check your connection and reload the page.';$('go').after(p);throw new Error('no webgl')}
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.autoClear=false;$('stage').append(ren.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x020303);scene.fog=new T.FogExp2(0x030505,.045);
const cam3=new T.PerspectiveCamera(68,1,.03,45);window.cam3=cam3;const cam=cam3;cam.rotation.order='YXZ';scene.add(cam);
const RTO={minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.HalfFloatType,format:T.RGBAFormat};
const rtA=new T.WebGLRenderTarget(4,4,RTO);rtA.depthTexture=new T.DepthTexture(4,4);rtA.depthTexture.type=T.UnsignedIntType;
const rtO=new T.WebGLRenderTarget(4,4,{minFilter:T.LinearFilter,magFilter:T.LinearFilter}),rtB=new T.WebGLRenderTarget(4,4,RTO),rtC=new T.WebGLRenderTarget(4,4,RTO),rtL=new T.WebGLRenderTarget(4,4,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
const U=v=>({value:v});
const pAO=pass(`uniform sampler2D d;uniform vec2 px;uniform float n,f,asp,th;
float Z(vec2 u){float z=texture2D(d,u).x;return n*f/(f-z*(f-n));}
vec3 Pp(vec2 u){float z=Z(u);return vec3((u*2.-1.)*vec2(asp,1.)*th*z,-z);}
float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec3 p=Pp(v);if(-p.z>30.){gl_FragColor=vec4(1.);return;}vec3 r=Pp(v+vec2(px.x,0.))-p,l=p-Pp(v-vec2(px.x,0.)),t=Pp(v+vec2(0.,px.y))-p,b=p-Pp(v-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 N=normalize(cross(dx,dy));
float a=h(gl_FragCoord.xy)*6.283,o=0.;for(int i=0;i<11;i++){float k=(float(i)+.5)/11.,q=a+float(i)*2.4;vec2 s=v+vec2(cos(q),sin(q))*vec2(1./asp,1.)*sqrt(k)*.36/(th*2.*-p.z);vec3 w=Pp(s)-p;float e=dot(w,w);o+=max(0.,dot(w,N)-.012+p.z*.0012)/(e+.012)*max(0.,1.-e/.2);}
gl_FragColor=vec4(vec3(clamp(1.-o*.17,0.,1.)),1.);}`,{d:U(rtA.depthTexture),px:U(new T.Vector2),n:U(.03),f:U(45),asp:U(1),th:U(1)});
const pBr=pass('uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;c=min(c,vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,2.2,l),1.);}',{t:U(rtA.texture)});
const pBl=pass('uniform sampler2D t;uniform vec2 s;void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<7;i++){float w=exp(-float(i*i)/14.)*.137;c+=(texture2D(t,v+s*float(i)*1.4).rgb+texture2D(t,v-s*float(i)*1.4).rgb)*w;}gl_FragColor=vec4(c,1.);}',{t:U(null),s:U(new T.Vector2)});
const pFx=pass(`uniform sampler2D t,o,b;uniform vec2 px;uniform float time,hurt,low,gr,blurE;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=v-.5;float r2=dot(q,q);vec2 ca=q*r2*(.006+hurt*.03);vec3 c=vec3(texture2D(t,v+ca).r,texture2D(t,v).g,texture2D(t,v-ca).b);
if(blurE>.01){vec3 s=c;for(int i=0;i<8;i++){float a=float(i)*.785;s+=texture2D(t,v+vec2(cos(a),sin(a))*r2*blurE*.03).rgb;}c=mix(c,s/9.,smoothstep(.06,.25,r2)*blurE);}
float ao=0.;for(int i=0;i<16;i++){ao+=texture2D(o,v+(vec2(mod(float(i),4.),floor(float(i)/4.))-1.5)*px).r;}ao/=16.;c*=mix(1.,ao,.92);
c+=texture2D(b,v).rgb*.55;c*=1.25;c=aces(c);c=pow(c,vec3(1./2.2));
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.9-low*.6);c=mix(c,c*vec3(.93,1.01,1.03),.7);c*=1.-smoothstep(.12,.62,r2)*.62;
c=mix(c,vec3(.36,.01,.01)*(.35+l),smoothstep(.05,.42,r2)*hurt);c+=(h(v*vec2(913.,517.)+time)-.5)*gr;gl_FragColor=vec4(c,1.);}`,{t:U(rtA.texture),o:U(rtO.texture),b:U(rtB.texture),px:U(new T.Vector2),time:U(0),hurt:U(0),low:U(0),gr:U(.045),blurE:U(0)});
const pAA=pass(`uniform sampler2D t;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=texture2D(t,v).rgb;float a=L(texture2D(t,v+vec2(-1.,-1.)*px).rgb),b=L(texture2D(t,v+vec2(1.,-1.)*px).rgb),c=L(texture2D(t,v+vec2(-1.,1.)*px).rgb),e=L(texture2D(t,v+vec2(1.,1.)*px).rgb),l=L(m);
float mn=min(l,min(min(a,b),min(c,e))),mx=max(l,max(max(a,b),max(c,e)));vec2 d=vec2(-((a+b)-(c+e)),(a+c)-(b+e));float r=max((a+b+c+e)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*px;
vec3 A_=.5*(texture2D(t,v+d*(1./3.-.5)).rgb+texture2D(t,v+d*(2./3.-.5)).rgb),B=A_*.5+.25*(texture2D(t,v-d*.5).rgb+texture2D(t,v+d*.5).rgb);float k=L(B);gl_FragColor=vec4((k<mn||k>mx)?A_:B,1.);}`,{t:U(rtL.texture),px:U(new T.Vector2)});
let resK=1;
function size(){const w=innerWidth,h=innerHeight,k=(window.__res||1)*resK*Math.min(1,1600/w)*Math.min(devicePixelRatio||1,1.25);const W=Math.max(8,w*k|0),H=Math.max(8,h*k|0);
 ren.setPixelRatio(1);ren.setSize(W,H,false);rtA.setSize(W,H);rtL.setSize(W,H);rtO.setSize(W>>1,H>>1);rtB.setSize(W>>2,H>>2);rtC.setSize(W>>2,H>>2);
 pAO.uniforms.px.value.set(2/W,2/H);pFx.uniforms.px.value.set(2/W,2/H);pAA.uniforms.px.value.set(1/W,1/H);cam.aspect=w/h;cam.updateProjectionMatrix()}
const run2=(m,rt)=>{qm.material=m;ren.setRenderTarget(rt);ren.render(qs,qc)};
function draw(){
 ren.setRenderTarget(rtA);ren.clear();ren.render(scene,cam);const u=pAO.uniforms;u.asp.value=cam.aspect;u.th.value=Math.tan(cam.fov*Math.PI/360);
 ren.shadowMap.enabled=false;
 run2(pAO,rtO);run2(pBr,rtB);const w=rtB.width,h=rtB.height;pBl.uniforms.t.value=rtB.texture;pBl.uniforms.s.value.set(1/w,0);run2(pBl,rtC);pBl.uniforms.t.value=rtC.texture;pBl.uniforms.s.value.set(0,1/h);run2(pBl,rtB);
 run2(pFx,rtL);run2(pAA,null);ren.shadowMap.enabled=true;
}
addEventListener('resize',size);

/* ---------- загрузка ---------- */
const LM=new T.LoadingManager(),TL=new T.TextureLoader(LM);let texDone=0,texAll=1,dataK=0;
const prog=()=>{const k=Math.round((dataK*.6+texDone/texAll*.4)*100);if($('go').disabled)$('go').textContent='Loading '+k+'%'};
LM.onProgress=(u,a,b)=>{texDone=a;texAll=b;prog()};
const TC={};
function tex(f,srgb,rep){const k=f+rep;if(TC[k])return TC[k];const t=TL.load('data/'+f);t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return TC[k]=t}
const texReady=new Promise(r=>{LM.onLoad=r});
async function getPeople(){const r=await fetch('data/people.json');if(!r.ok)throw new Error('people '+r.status);const total=5300000,rd=r.body.getReader(),ch=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;dataK=Math.min(1,n/total);prog()}dataK=1;return JSON.parse(await new Blob(ch).text())}

/* ---------- материалы ---------- */
const srgb=h=>new T.Color(h).convertSRGBToLinear();
const std=o=>{const m=new T.MeshStandardMaterial({roughness:.7,metalness:0,...o});if(typeof o.color==='number')m.color.convertSRGBToLinear();return m};
const pbr=(n,o={},r)=>std({map:tex(n+'.jpg',1,1),normalMap:tex(n+'_n.jpg',0,1),...(r?{roughnessMap:tex(n+'_r.jpg',0,1),roughness:1}:{}),...o});
const M={
 corr:pbr('wallC',{normalScale:new T.Vector2(1.1,1.1)},1),apt:pbr('wallA',{},1),carpet:pbr('carpet',{roughness:.95}),floor:pbr('floor',{},1),ceil:pbr('ceil',{roughness:.95}),
 door:pbr('paint',{},1),wood:pbr('wood',{},1),woodD:pbr('wood',{color:0x8a8078},1),woodL:pbr('wood',{color:0xffe2c0},1),cab:pbr('paint',{color:0x6f8a78,map:tex('ceil.jpg',1,1)},1),
 brass:std({color:0xb08d4a,metalness:1,roughness:.32}),steel:std({color:0xa9afb4,metalness:1,roughness:.34}),steelD:std({color:0x5b6166,metalness:1,roughness:.42}),black:std({color:0x0e0f11,roughness:.5}),
 white:std({color:0xc9c5b6,roughness:.5}),china:std({color:0x9c998e,roughness:.18}),plaster:pbr('ceil',{color:0xd8d4c6,roughness:.8}),
 sheet:pbr('cloth',{color:0xb9b9bd,roughness:.95}),blanket:pbr('cloth',{color:0x44536a,roughness:.95}),curtain:pbr('cloth',{color:0x6d2f2c,roughness:.95,side:T.DoubleSide}),coat:pbr('cloth',{color:0x4a4640,roughness:.95}),coat2:pbr('cloth',{color:0x5b3530,roughness:.95}),navy:pbr('cloth',{color:0x141c36,roughness:.95}),
 gun:std({color:0x24272b,metalness:.85,roughness:.38}),gun2:std({color:0x15171a,metalness:.2,roughness:.62}),red:std({color:0x9c1f18,roughness:.35}),blood:std({color:0x4d0705,roughness:.25})
};
const glow=(c,k=1)=>{const m=new T.MeshBasicMaterial({color:srgb(c).multiplyScalar(k)});m.fog=false;return m};
