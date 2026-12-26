/* Люди: скелет, обратная кинематика, позы */
let PD=null;const PG={},PM={};
const Bi={};
function peopleInit(d){
 const s=atob(d.bin),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);PD=d;PD.buf=b.buffer;d.bones.forEach((q,i)=>Bi[q[0]]=i);d.pi={};d.parts.forEach(p=>d.pi[p.name]=p);d.bin=null}
function geo(n,filter){const k=n+(filter?'!':'');if(PG[k])return PG[k];const p=PD.pi[n],B=PD.buf,g=new T.BufferGeometry(),at=(C,a)=>new C(B,a[0],a[1]);
 const q=at(Uint16Array,p.p),f=new Float32Array(q.length);for(let i=0;i<q.length;i++){const c=i%3;f[i]=p.lo[c]+q[i]/65535*(p.hi[c]-p.lo[c])}
 g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(at(Int8Array,p.n),3,true));g.setAttribute('uv',new T.BufferAttribute(at(Uint16Array,p.u),2,true));const J=at(Uint8Array,p.j),W=at(Uint8Array,p.w);
 g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));let ix=at(Uint16Array,p.i);
 if(filter){const ok=new Uint8Array(J.length/4);for(let i=0;i<ok.length;i++)ok[i]=filter(PD.bones[J[i*4]][0])?1:0;const o=[];for(let i=0;i<ix.length;i+=3)if(ok[ix[i]]&&ok[ix[i+1]]&&ok[ix[i+2]])o.push(ix[i],ix[i+1],ix[i+2]);ix=new Uint16Array(o)}
 g.setIndex(new T.BufferAttribute(ix,1));return PG[k]=g}
function pmat(n){if(PM[n])return PM[n];let m;const S_={skinning:true};
 if(n.startsWith('skin_')){m=std({map:tex(n+'.jpg',1),roughness:.56,color:0xe2d6d0,...S_});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse+=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.)*reflectedLight.directDiffuse*vec3(.55,.2,.12);')}}
 else if(n.startsWith('hair_'))m=std({map:tex(n+'.webp',1),alphaTest:.42,side:T.DoubleSide,roughness:.55,color:n==='hair_bob01'?0xb5b0a8:n==='hair_short02'?0x6e5a4a:0x8d8580,...S_});
 else if(n.startsWith('brow'))m=std({map:tex('brow2.webp',1),alphaTest:.3,side:T.DoubleSide,color:0x4a3a30,...S_});
 else if(n==='lash')m=std({map:tex('lash.webp',1),alphaTest:.35,side:T.DoubleSide,color:0x222222,...S_});
 else if(n==='eyes')m=std({map:tex('eyes.jpg',1),roughness:.08,...S_});
 else{const nn=/casual/.test(n);m=std({map:tex(n+'.jpg',1),color:n.startsWith('shoes')?0x4a4038:0xffffff,roughness:n.startsWith('shoes')?.4:.86,...(nn?{normalMap:tex(n+'_n.jpg',0)}:{}),...S_,side:T.DoubleSide});if(n==='mindfront_kimono')m.normalMap=tex(n+'_n.jpg',0);if(n==='male_elegantsuit01')m.color.set(1.5,1.5,1.6)}
 return PM[n]=m}
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),m1=new T.Matrix4(),va=V3(),vb=V3(),vc=V3(),vd=V3(),ve=V3(),vf=V3();
// поворот, переводящий пару направлений (d0, p0) в (d1, p1)
const Ba=new T.Matrix4(),x1=V3(),y1=V3(),z1=V3();
function basis(d,p,out){y1.copy(d).normalize();z1.copy(p).addScaledVector(y1,-p.dot(y1));if(z1.lengthSq()<1e-8)z1.set(.3,.1,1).addScaledVector(y1,-(z1.dot(y1)));z1.normalize();x1.crossVectors(y1,z1);Ba.makeBasis(x1,y1,z1);return out.setFromRotationMatrix(Ba)}
const EUL=new T.Euler();
class Human{
 constructor(kind,o={}){
  const c=PD.chars[kind];this.kind=kind;this.J=c.joints.map(j=>V3(...j));this.g=new T.Group();scene.add(this.g);
  this.b=PD.bones.map(([n,p],i)=>{const b=new T.Bone();b.name=n;b.position.copy(this.J[i]);if(p>=0)b.position.sub(this.J[p]);return b});PD.bones.forEach(([n,p],i)=>{if(p>=0)this.b[p].add(this.b[i])});this.g.add(this.b[0]);
  this.g.updateMatrixWorld(true);this.sk=new T.Skeleton(this.b);this.mesh=[];
  for(const [n,mt] of c.parts){if(o.arms&&!/_body$|casual/.test(n))continue;const m=new T.SkinnedMesh(geo(n,o.arms&&(b=>/^(uarm|farm|hand|th|in|mi)/.test(b)&&!/thigh/.test(b))),o.mat&&o.mat[mt]||pmat(mt));m.bind(this.sk,new T.Matrix4());m.frustumCulled=false;m.castShadow=!o.arms&&!/^(brow|lash|eyes)/.test(mt);m.receiveShadow=true;this.g.add(m);this.mesh.push(m)}
  this.h0=this.J[0].y;this.rest={};
  for(const S of 'LR'){const j=n=>this.J[Bi[n+S]],r=this.rest[S]={};r.ua=j('farm').clone().sub(j('uarm'));r.fa=j('hand').clone().sub(j('farm'));r.hf=j('mi1').clone().sub(j('hand'));r.ht=j('in1').clone().sub(j('mi1'));r.th=j('shin').clone().sub(j('thigh'));r.sh=j('foot').clone().sub(j('shin'));
   r.ap=new T.Vector3(0,0,-1);r.lp=new T.Vector3(0,0,1);r.palm=V3().crossVectors(r.hf,r.ht).normalize().multiplyScalar(S==='L'?-1:1)}
  this.x=0;this.z=0;this.yaw=0;this.ph=rnd(1);this.sp=0;this.mvx=0;this.mvz=0;this.crouch=0;this.lean=0;this.flin=V3();this.lookYaw=0;this.lookPitch=0;this.gz=[0,0];this.lid=0;this.jaw=0;this.breath=rnd(6);this.curl={L:.35,R:.35};this.sway=1;this.pelvY=0;this.t=0;this.dead=0;this.hx=0;this.hz=0
 }
 B(n){return this.b[Bi[n]]}
 wp(n,out=V3()){return this.B(n).getWorldPosition(out)}
 e(n,x,y,z){this.B(n).quaternion.setFromEuler(EUL.set(x,y,z,'YXZ'))}
 // мировая ориентация кости по направлению и полюсу
 orient(n,d0,p0,d1,p1){const b=this.B(n);basis(d1,p1,q1);basis(d0,p0,q2);q1.multiply(q2.invert());b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(q1));b.updateMatrixWorld(true)}
 limb(a,b,S,tgt,pole,A0,B0,P0){const s=this.wp(a+S,va),l1=A0.length(),l2=B0.length();vb.copy(tgt).sub(s);let d=vb.length();const D=clamp(d,.08,l1+l2-.004);vb.normalize();const c=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),h=Math.sqrt(1-c*c)*l1;vc.copy(pole).addScaledVector(vb,-pole.dot(vb)).normalize();
  vd.copy(vb).multiplyScalar(c*l1).addScaledVector(vc,h);ve.copy(vb).multiplyScalar(D).sub(vd);this.orient(a+S,A0,P0,vd,vc);this.orient(b+S,B0,P0,ve,vc)}
 arm(S,tgt,pole,hf,ht){const r=this.rest[S];this.limb('uarm','farm',S,tgt,pole,r.ua,r.fa,r.ap);if(hf)this.orient('hand'+S,r.hf,r.ht,hf,ht)}
 fingers(S,c,trig){const r=this.rest[S],ax=vf.copy(r.ht).normalize(),s=S==='L'?-1:1;for(const f of ['in','mi'])for(const k of [1,2]){const a=(f==='in'&&trig!==undefined?trig:c)*(k===1?1.35:1.85);this.B(f+k+S).quaternion.setFromAxisAngle(ax,s*a)}
  if(!r.t0){const h=r.hf.clone().normalize(),t=r.ht.clone().normalize(),pl=V3().crossVectors(t,h).multiplyScalar(s);r.t0=this.J[Bi['th2'+S]].clone().sub(this.J[Bi['th1'+S]]).normalize();r.tq=new T.Quaternion().setFromUnitVectors(r.t0,h.multiplyScalar(.9).addScaledVector(t,.16).addScaledVector(pl,.42).normalize())}
  this.B('th1'+S).quaternion.identity().slerp(r.tq,Math.min(1,c*1.15));this.B('th2'+S).quaternion.setFromAxisAngle(vf.copy(r.ht).normalize(),s*c*.35)}
 // шаг, корпус, голова; руки задаёт вызывающий код
 update(dt){
  this.t+=dt;this.breath+=dt*1.5;const g=this.g,cy=Math.cos(this.yaw),sy=Math.sin(this.yaw);g.position.set(this.x,this.gy||0,this.z);g.rotation.set(0,this.yaw,0);
  const sp=this.sp=Math.hypot(this.mvx,this.mvz),L=clamp(sp*.62,.0,1.5),run=clamp((sp-1.8)/1.8,0,1);if(sp>.15)this.ph=(this.ph+dt*sp/Math.max(L,.35)*.5*1.18)%1;
  const lx=this.mvx*cy-this.mvz*sy,lz=this.mvx*sy+this.mvz*cy,k=sp>.01?1/sp:0,dx=lx*k,dz=lz*k,mv=clamp(sp/.9,0,1);
  this.flin.multiplyScalar(Math.pow(.004,dt));
  const br=Math.sin(this.breath)*.012,c=this.crouch,bob=Math.cos(this.ph*TAU*2)*.022*mv*(1+run),drop=.02+c*.42+run*.04+mv*.015;
  this.B('pelvis').position.set(Math.sin(this.ph*TAU)*.018*mv,this.h0-drop+bob+this.pelvY,(c?-.1*c:0));
  this.e('pelvis',.04*mv+run*.1+c*.25,Math.sin(this.ph*TAU)*.09*mv*dz,Math.sin(this.ph*TAU)*.025*mv);
  this.e('spine',.03+run*.08+c*.2+this.flin.x*.4,-Math.sin(this.ph*TAU)*.07*mv*dz+this.twist*.4,this.lean*.5+this.flin.z*.4);this.e('chest',br*1.4+c*.02+this.flin.x*.6,-Math.sin(this.ph*TAU)*.07*mv*dz+this.twist*.6,this.lean*.5+this.flin.z*.5);
  this.e('neck',-.02-c*.18-run*.1+this.lookPitch*.35-this.flin.x*.5,this.lookYaw*.4,-this.lean*.3);this.e('head',-c*.2-run*.08+this.lookPitch*.65,this.lookYaw*.6,-this.lean*.4);
  this.e('jaw',this.jaw*.2,0,0);for(const S of 'LR'){this.e('eye'+S,this.gz[1]*.35,this.gz[0]*.5,0);this.e('lid'+S,this.lid*.62,0,0);this.e('clav'+S,0,0,0);this.e('toe'+S,0,0,0)}
  g.updateMatrixWorld(true);
  // ноги
  for(const S of 'LR'){const s=S==='L'?1:-1,ph=(this.ph+(s>0?0:.5))%1,st=.58-run*.14,fj=this.J[Bi['foot'+S]];let o=0,h=0,pt=0;if(ph<st){o=mix(.5,-.5,ph/st);pt=ph/st>.8?(ph/st-.8)*2.6:0}else{const q=(ph-st)/(1-st);o=mix(-.5,.5,ease(q));h=Math.sin(q*Math.PI)*(.07+run*.13);pt=mix(.55,-.28,q)}
   o*=L*mv;h*=mv;pt*=mv;const wx=fj.x*(.74-.1*mv)+s*c*.05+dx*o,wz=fj.z+dz*o+(c?(s>0?.16:-.2)*c:0);va.set(wx,fj.y+h+Math.max(0,pt)*.07,wz);const tgt=vf.copy(va).applyMatrix4(g.matrixWorld);
   vb.set(s*.08+c*s*.15,0,1).applyQuaternion(g.quaternion);const r=this.rest[S];this.limb('thigh','shin',S,tgt.clone(),vb.clone(),r.th,r.sh,r.lp);
   const ft=this.B('foot'+S);ft.parent.getWorldQuaternion(q3);q1.copy(g.quaternion).multiply(q2.setFromEuler(EUL.set(pt+(c&&s<0?.5*c:0),s*.1,0)));ft.quaternion.copy(q3.invert().multiply(q1));ft.updateMatrixWorld(true)}
 }
 // свободно висящие руки
 relax(S,k=1){const s=S==='L'?1:-1,sw=Math.sin(this.ph*TAU+(s>0?Math.PI:0))*clamp(this.sp*.22,0,.55)*s*s,sh=this.wp('uarm'+S,V3()),cy=this.g.quaternion;const run=clamp((this.sp-1.8)/1.8,0,1);
  const t=V3(s*.07,-.5+run*.16,.06+sw*.55+run*.12).applyQuaternion(cy).add(sh),p=V3(s*.35,0,-1).applyQuaternion(cy);const f=V3(s*-.06,-1+run*.7,.22+sw*.4+run*.6).applyQuaternion(cy),h=V3(s*-.12,.05+run*.6,1).applyQuaternion(cy);this.arm(S,t,p,f,h);this.fingers(S,this.curl[S])}
 // точка в системе персонажа
 loc(x,y,z){return V3(x,y,z).applyMatrix4(this.g.matrixWorld)}
 dirL(x,y,z){return V3(x,y,z).applyQuaternion(this.g.quaternion)}
 // держит пистолет: gun уже выставлен в мире
 grip(gun,trig=.35,two=true){gun.updateMatrixWorld(true);gun.getWorldQuaternion(q3);const Q=q3.clone(),at=(x,y,z)=>V3(x,y,z).applyMatrix4(gun.matrixWorld),dr=(x,y,z)=>V3(x,y,z).applyQuaternion(Q);
  this.arm('R',at(.01,-.022,.092),dr(.75,-1,.25),dr(-.02,-.28,-1),dr(0,1,-.28));this.fingers('R',.86,trig);
  if(two){this.arm('L',at(-.038,-.058,.072),dr(-.75,-1,.2),dr(.5,-.05,-1),dr(.5,1,.1));this.fingers('L',.72)}}
 // падение: запоминаем позу и ведём к лежачей
 die(dir){this.dead=.001;this.from=this.b.map(b=>b.quaternion.clone());this.fp=this.b[0].position.clone();const back=dir>=0,r=()=>rnd(-.18,.18),E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));this.back=back;
  const t={pelvis:E((back?-1:1)*1.5,rnd(-.35,.35),r()),spine:E(r()*.5,r(),r()),chest:E(back?.05:-.05,r()*1.5,r()),neck:E(back?.12:-.15,rnd(-.5,.5),r()),head:E(back?.1:-.1,rnd(-.6,.6),r()),jaw:E(.12,0,0)};
  for(const S of 'LR'){const s=S==='L'?1:-1;t['thigh'+S]=E(back?rnd(-.5,.02):rnd(-.12,.05),s*rnd(0,.3),s*rnd(.02,.22));t['shin'+S]=E(back?rnd(.1,.9)*(Math.random()<.5?1:.2):rnd(0,.25),0,0);t['foot'+S]=E(.5,0,0);t['clav'+S]=E(0,0,0);t['uarm'+S]=E(back?rnd(-.2,.25):rnd(-.5,0),0,s*rnd(-.35,.5));t['farm'+S]=E(rnd(-.7,-.1),s*rnd(-.3,.3),0);t['hand'+S]=E(0,0,s*-.25);t['lid'+S]=E(.45,0,0)}
  this.to_=PD.bones.map(([n])=>t[n]||new T.Quaternion());const py=back?.125:.14;this.tp=V3(0,py,back?-.42:.4)}
 dying(dt){if(this.dead>=1)return false;const was=this.dead;this.dead=Math.min(1,this.dead+dt/ .95);const t=this.dead,f=t*t*(1.6-.6*t),y=Math.min(1,Math.pow(t,1.7)*1.25);
  this.b.forEach((b,i)=>{const n=PD.bones[i][0],k=/arm|hand|head|neck/.test(n)?clamp((t-.12)/.88,0,1):/thigh|shin/.test(n)?clamp(t*1.5,0,1):f;b.quaternion.copy(this.from[i]).slerp(this.to_[i],ease(k)*(/shin|thigh/.test(n)&&t<.6?1:1));if(/shin/.test(n)&&t<.75)b.rotateX(Math.sin(t/.75*Math.PI)*.9);if(/thigh/.test(n)&&t<.75)b.rotateX(-Math.sin(t/.75*Math.PI)*.55)});
  this.b[0].position.set(mix(this.fp.x,0,t),mix(this.fp.y,this.tp.y,y)+(t>.8?Math.sin((t-.8)*5*Math.PI)*.02:0),mix(this.fp.z,this.tp.z,f));this.g.updateMatrixWorld(true);return was<.72&&t>=.72}
 show(v){this.g.visible=v}
}
Human.prototype.twist=0;
/* ---------- пистолет ---------- */
function makeGun(){
 const g=new T.Group(),add=(ge,m,x,y,z,p=g)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o},bx=(w,h,d)=>new T.BoxGeometry(w,h,d);
 const ext=(s,w,bev)=>{const e=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:8});e.translate(0,0,-(w-bev*2)/2);e.rotateY(Math.PI/2);return e};
 const slide=new T.Group();g.add(slide);
 let s=new T.Shape();s.moveTo(-.013,0);s.lineTo(.013,0);s.lineTo(.013,.019);s.lineTo(.0095,.0265);s.lineTo(-.0095,.0265);s.lineTo(-.013,.019);const sl=new T.ExtrudeGeometry(s,{depth:.184,bevelEnabled:true,bevelThickness:.0015,bevelSize:.0012,bevelSegments:2});sl.translate(0,.018,-.142);add(sl,M.gun,0,0,0,slide);
 for(let i=0;i<7;i++)for(const k of [-1,1])add(bx(.0012,.017,.0022),M.gun2,k*.0146,.031,.018+i*.0036-.002,slide);add(bx(.0012,.011,.034),M.steelD,.0143,.037,-.045,slide);
 add(new T.CylinderGeometry(.0062,.0062,.006,14).rotateX(Math.PI/2),M.black,0,.033,-.1455,slide);add(new T.TorusGeometry(.0072,.0016,6,16),M.steelD,0,.033,-.1445,slide);
 add(bx(.0032,.0065,.007),M.gun2,0,.0487,-.133,slide);add(bx(.0016,.0016,.0006),glow(0xdfe8d8,.7),0,.0507,-.1293,slide);for(const k of [-1,1]){add(bx(.0062,.0065,.008),M.gun2,k*.0063,.0487,.031,slide);add(bx(.0016,.0016,.0006),glow(0xdfe8d8,.5),k*.0062,.0502,.0353,slide)}
 // рамка, скоба и рукоять одним профилем (x вперёд, y вверх)
 s=new T.Shape();s.moveTo(.138,.018);s.lineTo(.138,.004);s.lineTo(.066,-.001);s.quadraticCurveTo(.072,-.03,.05,-.034);s.lineTo(.026,-.034);s.quadraticCurveTo(.014,-.034,.012,-.03);s.lineTo(-.012,-.108);s.lineTo(-.056,-.1);s.lineTo(-.036,-.02);s.quadraticCurveTo(-.034,0,-.05,.012);s.lineTo(-.044,.018);
 const h=new T.Path();h.moveTo(.058,-.004);h.quadraticCurveTo(.062,-.026,.046,-.028);h.lineTo(.024,-.028);h.quadraticCurveTo(.014,-.024,.018,-.004);s.holes.push(h);add(ext(s,.025,.003),M.gun2,0,0,0);
 s=new T.Shape();s.moveTo(.04,-.004);s.quadraticCurveTo(.03,-.014,.036,-.026);s.lineTo(.031,-.026);s.quadraticCurveTo(.024,-.012,.031,-.004);add(ext(s,.006,.001),M.gun,0,0,0);
 add(bx(.026,.007,.05).rotateX(-.17),M.gun2,0,-.108,.034);add(bx(.027,.004,.07),M.gun,0,.016,-.09);add(bx(.018,.012,.045),M.gun2,0,-.004,-.108);const lens=add(new T.CylinderGeometry(.006,.006,.002,12).rotateX(Math.PI/2),glow(0xfff6dd,.6),0,-.004,-.131);
 g.slide=slide;g.lens=lens;return g}
