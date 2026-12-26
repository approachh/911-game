/* ================= СОСТОЯНИЕ ================= */
let G,run=0;const P={x:-8.1,z:1.2,yaw:-Math.PI/2,pitch:0,vx:0,vz:0,bob:0,st:0,cr:0};
const ROLES=['tenant','hostage','killer'],MAG=15,NAMES={};
let cast={},pool=[],cops=[],arms,gun;
const foes=[],allies=[];
const phone=new T.Group();{box(.074,.15,.009,M.black,0,0,0,phone,.004);const s=plane(.066,.138,new T.MeshBasicMaterial({map:ctex(132,276,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#17324a');q.addColorStop(1,'#0b1822');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.font='600 40px sans-serif';g.fillText('911',66,86);g.font='20px sans-serif';g.fillStyle='#9fd0e8';g.fillText('02:41',66,116);g.fillStyle='#d23a2c';g.beginPath();g.arc(66,220,24,0,TAU);g.fill()})}),0,0,.0052,0,phone);s.material.color.setScalar(2.2);scene.add(phone);phone.visible=false}
const manGun=makeGun();scene.add(manGun);manGun.visible=false;
function buildCast(){
 const hale=new Human('hale'),hall=new Human('hall');cast={tenant:hale,hostage:hale,killer:hall,cop:new Human('cop'),old:new Human('neighbor')};
 pool=['gun1','gun2','hall','gun1','gun2'].map(k=>new Human(k));cops=[new Human('cop'),new Human('cop')];
 for(const h of [cast.cop,...cops]){const hd=h.B('head'),j=h.J[Bi.head],c=new T.Group();c.position.set(0,.165,.012);hd.add(c);const n=M.navy;add(new T.CylinderGeometry(.128,.108,.055,28),n,0,0,0,c);add(new T.CylinderGeometry(.11,.128,.02,28),n,0,.037,0,c);add(new T.CylinderGeometry(.109,.109,.026,28),M.black,0,-.03,0,c);const v=add(new T.CylinderGeometry(.095,.1,.007,24,1,false,-1.15,2.3),M.black,0,-.045,.048,c);v.rotation.x=.24;v.scale.set(1.05,1,1);add(new T.CylinderGeometry(.021,.021,.006,6),M.brass,0,.004,.12,c).rotation.x=Math.PI/2;
  const ch=h.B('chest'),jc=h.J[Bi.chest];add(new T.CylinderGeometry(.024,.024,.006,7),M.brass,.095,1.36-jc.y,.128-jc.z,ch).rotation.x=Math.PI/2}
 {const blk={};const dm=std({color:0x050506,roughness:.9,skinning:true});for(const m of cast.cop.mesh)if(m.material.map&&m.material!==pmat('male_casualsuit01')&&m.material!==pmat('shoes02'))m.material=dm}
 {const b=add(new T.SphereGeometry(.02,10,8),M.blood,0,-.01,0,hale.B('handL'));const f=hale.rest.L.hf.clone().multiplyScalar(.62);b.position.copy(f);b.scale.set(1.3,.5,1.6);hale.blood=b;const rp=add(new T.TorusGeometry(.031,.0035,8,24),std({color:0x7d2a20,roughness:.6}),0,0,0,hale.B('handL'));rp.quaternion.setFromUnitVectors(V3(0,0,1),hale.rest.L.hf.clone().normalize());rp.scale.set(1.05,.85,1);hale.rope=rp;const k=add(new T.TorusGeometry(.036,.012,8,24),M.blood,0,0,0,hall.B('handL'));k.quaternion.setFromUnitVectors(V3(0,0,1),hall.rest.L.hf.clone().normalize());k.scale.set(1.05,.85,1.2)}
 arms=new Human('cop',{arms:1});gun=makeGun();cam.add(gun);gun.traverse(o=>{o.castShadow=false});
}
function fresh(){
 let last='';try{last=localStorage.getItem('4c-last')||''}catch(e){}
 const pl=ROLES.filter(r=>r!==last),role=window.__role||pl[Math.random()*pl.length|0];try{localStorage.setItem('4c-last',role)}catch(e){}
 Object.assign(P,{x:-8.1,z:1.2,yaw:-Math.PI/2,pitch:0,vx:0,vz:0,bob:0,cr:0});
 G={role,man:'none',open:0,openT:0,reach:0,fear:{tenant:3,hostage:4,killer:1}[role],trust:0,turns:0,drawn:false,gunY:0,ammo:MAG,spare:3,load:0,backup:false,seen:{},asked:{},dwell:0,hot:null,recoil:0,aim:0,aimOn:false,spread:0,hp:100,hurtT:9,hurt:0,lamp:1,lampOn:1,power:1,kit:1,acts:[],use:{},hist:[],fall:0,live:false,dark:0,darkT:0,canHit:false,door:'shut',mx:4.2,mz:-1.12,blink:0,fridge:0,crouch:false,kills:0,lift:0,liftT:0,doorB:0,doorBT:0,doorF:0,alarm:0,shake:0,hitM:0};
 for(const a of [...foes,...allies])a.off();foes.length=allies.length=0;for(const h of [...new Set(Object.values(cast)),...pool,...cops]){h.show(false);h.dead=0;h.crouch=0;h.pelvY=0;h.twist=0;h.lean=0;h.gy=0;h.mvx=h.mvz=0;h.jaw=0;h.lid=0;h.used=false}
 cast.tenant.blood.visible=role==='tenant';cast.tenant.rope.visible=role==='hostage';phone.visible=manGun.visible=false;
 plate3.visible=false;uni.visible=false;photo(0);ch1.position.set(6.25,0,-2.2);ch1.rotation.y=Math.PI/2;drawMat(role);W.scratch.visible=role==='killer';W.uS2.visible=role==='hostage';scene.fog.density=.045;W.AUX.intensity=0;
 for(const h of holes)scene.remove(h);holes.length=0;$('hole').hidden=true;$('fade').style.opacity=0;goal('');hudGun();
}
const by=(a,b,c)=>({tenant:a,hostage:b,killer:c})[G.role];
const V=new T.Vector3(),V2=new T.Vector3(),RC=new T.Raycaster();
const me=()=>cast[G.role];
const zone=()=>P.z>-.06?(P.x<-9.1?'lift':'corr'):P.x<3.24?'bed':P.x>5.16?'kit':'hall';
const atDoor=()=>G.man==='up'&&G.open>.6;
const at=(x,y,z)=>()=>V2.set(x,y,z);
const goal=t=>{$('goal').textContent=t;$('goal').hidden=!t};
/* ---------- детали ---------- */
const SPOTS=[
 {id:'plate',z:'corr',p:at(4,1.72,0),d:2.6,on:()=>G.door==='shut',t:()=>'The plate reads "4C. R. Hale".'},
 {id:'lock',z:'corr',p:at(4.47,1.05,0),d:2.2,on:()=>G.door==='shut',t:()=>by('Old lock, but intact.','Lock is fine. The chain is off.','Fresh scratches around the lock. Someone was in a hurry.')},
 {id:'mat',z:'corr',p:at(4,0,.45),d:3.2,t:()=>by('The mat is dry. Nobody walked in here tonight.','Two pairs of wet footprints. Both going in.','One pair of wet footprints. Recent.')},
 {id:'face',z:'corr',p:()=>me().wp('head',V2).add(V.set(0,.08,.08)),d:3,on:atDoor,t:()=>by("Red eyes. Hasn't slept. He looks straight at me.",'He talks to me but keeps glancing behind the door.','He barely blinks. He is looking at my holster.')},
 {id:'cuff',z:'corr',p:()=>me().wp('handL',V2),d:3,on:atDoor,t:()=>by('Cut on his palm. Fresh blood.','A red line around his wrist, like from a rope.',"Blood on his cuff. I don't see a cut.")},
 {id:'feet',z:'corr',p:()=>V2.set(G.mx,.05,G.mz+.1),d:3.4,on:atDoor,t:()=>by('Dry shoes, laces undone. He has been home a while.','Shoes on, laces tucked in. Someone else put them on him.','Good leather shoes. Soaking wet.')},
 {id:'edge',z:'corr',p:()=>leaf.localToWorld(V2.set(1.08,1.12,0)),d:3,on:()=>atDoor()&&!G.reach,t:()=>by('He keeps his right hand behind the door. His shoulder is shaking.','Fingers on the edge of the door. Not his.','His right hand stays low, near his belt.')},
 {id:'dinner',z:'kit',p:at(7.2,.8,-2.25),d:2.6,v:()=>plate3.visible,t:()=>plate3.visible?'Three plates. There were two.':'Dinner for two. Still warm.'},
 {id:'clock',z:'kit',p:at(6.7,1.95,-.16),d:4.2,t:()=>'The clock stopped at 3:07.'},
 {id:'photo',z:'kit',p:at(8.96,1.55,-2.2),d:3.6,v:()=>G.photo,t:()=>G.photo?"One person in the photo now. In uniform. I can't make out the face.":'A family photo. A man and a woman.'},
 {id:'window',z:'kit',p:at(7.4,1.62,-4.2),d:3.4,t:()=>'Rain. Locked from the inside, dust on the sill.'},
 {id:'uni',z:'bed',p:at(2.3,1.35,-4.1),d:3.4,v:()=>!uni.visible,on:()=>uni.visible||G.seen.uni,t:()=>uni.visible?'A police uniform. Badge 3107. That is my number.':'The uniform is gone.'},
 {id:'bedm',z:'bed',p:at(.4,.6,-1.4),d:3.2,t:()=>'The bed is made. A thick layer of dust on the blanket.'},
];
const DOORN=7,key=s=>s.id+(s.v&&s.v()?'2':'');
const quiet=()=>!G.fight;
const USES=[
 {id:'knock',p:at(4,1.2,0),d:1.9,t:()=>'Knock',on:()=>G.ready&&G.door==='shut'&&zone()==='corr'},
 {id:'talk',p:()=>me().wp('head',V2),d:2.8,t:()=>'Talk',on:()=>G.canTalk},
 {id:'after',p:()=>me().wp('chest',V2),d:2.2,t:()=>'Talk to him',multi:1,on:()=>G.man==='side'&&G.door==='free'&&quiet(),do:()=>say('man',{phone_ok:'The notebook is on the kitchen table. I write down everything you do.',saved:"Don't read it out loud. Please.",surrender:'Go on in. You always do.'}[G.out]||'...')},
 {id:'body',p:()=>me().wp('chest',V2),d:2,t:()=>'Check on him',multi:1,on:()=>G.man==='down'&&G.door==='free'&&quiet(),do:()=>think(by("No pulse. The phone in his hand is still connected. I can hear myself breathing in it.","No pulse. There's a rope mark on his wrist.",'No pulse. In his pocket: a slip of paper with my badge number.'))},
 {id:'n4b',p:at(-1.3,1.2,0),d:1.7,t:()=>'Knock on 4B',on:()=>zone()==='corr'&&G.ready&&quiet(),do:()=>{S.knock(V3(-1.3,1.2,0));const r=run;setTimeout(()=>{if(r!==run)return;const o=cast.old;o.x=-1.08;o.z=-.62;o.yaw=.05;o.show(true);G.doorBT=1.15;S.creak(V3(-1.3,1.2,0));setTimeout(()=>{if(r!==run)return;say('near','You again? Third night in a row. Go home, officer.');o.talk=2.6;setTimeout(()=>{if(r===run){G.doorBT=0;S.creak(V3(-1.3,1.2,0))}},5200*FAST())},900*FAST())},1500*FAST())}},
 ...[['n4a',-5.5,0],['n4d',-3.2,2.4],['n4e',1.4,2.4],['n4f',6.6,2.4]].map(([id,x,z])=>({id,p:at(x,1.2,z),d:1.5,t:()=>'Knock on '+id.slice(1).toUpperCase(),on:()=>zone()==='corr'&&G.ready&&quiet(),do:()=>{S.knock(V3(x,1.2,z));const r=run;setTimeout(()=>{if(r===run)think(id==='n4f'?'No answer. Someone is breathing right behind the door.':'No answer. No light under the door.')},1300*FAST())}})),
 {id:'liftb',p:at(-8.95,1.15,2),d:1.6,t:()=>'Call the elevator',on:quiet,do:()=>{S.click();think('The button lights up. Nothing moves.')}},
 {id:'street',p:at(9,1.5,1.2),d:1.9,t:()=>'Look outside',on:()=>zone()==='corr'&&quiet(),do:()=>think("My patrol car, lights on. Someone is sitting in the driver's seat.")},
 {id:'fridge',p:at(8.3,1.1,-.5),d:1.7,multi:1,t:()=>G.fridge?'Close the fridge':'Open the fridge',on:()=>zone()==='kit',do:()=>{G.fridge=!G.fridge;S.click();if(G.fridge)think('The same dinner, wrapped, seven times. Each one is dated. The last label is for tomorrow.')}},
 {id:'light',p:at(5.26,1.25,-1.05),d:1.3,multi:1,t:()=>'Light switch',on:()=>zone()==='kit',do:()=>{G.kit=!G.kit;S.click()}},
 {id:'ward',p:at(.6,1.2,-3.62),d:1.7,t:()=>'Open the wardrobe',on:()=>zone()==='bed',do:()=>{S.creak();think('Empty hangers. Every one has a tag with the number 3107.')}},
 {id:'drawer',p:at(1.55,.45,-.5),d:1.5,t:()=>'Open the drawer',on:()=>zone()==='bed',do:()=>{S.cloth();G.spare+=2;hudGun();think('A police radio, same model as mine, still warm. And two loaded magazines.')}},
 {id:'read',p:at(7.2,.8,-2),d:2,t:()=>'Read the notebook',on:()=>G.book},
 {id:'peep',p:at(4,1.5,-.1),d:1.7,t:()=>'Look through the peephole',on:()=>G.peep},
];
/* ================= БОЙ ================= */
const ND=[[-9.8,1.2],[-8,1.2],[-5.6,.8],[-5.4,1.7],[-2.6,1.2],[0,.7],[.2,1.8],[2.4,1.3],[4,.9],[4,-.75],[4.2,-1.85],[5.16,-1.85],[5.95,-1.2],[6,-3.1],[7.3,-1.1],[8.35,-1.3],[8.4,-3.15],[7.2,-3.15],[4.2,-3.4],[3.24,-2.75],[2.4,-2.75],[2.3,-1.1],[6.2,1.2],[8.2,.8],[6.6,1.9],[6.6,3.4],[-1.3,.6]];
const NE=[];{for(let i=0;i<ND.length;i++){NE[i]=[];for(let j=0;j<ND.length;j++)if(i!==j){const a=ND[i],b=ND[j],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<4.6){const nx=(b[1]-a[1])/d*.2,nz=-(b[0]-a[0])/d*.2;if(los(a[0]+nx,.4,a[1]+nz,b[0]+nx,.4,b[1]+nz)&&los(a[0]-nx,.4,a[1]-nz,b[0]-nx,.4,b[1]-nz))NE[i].push([j,d])}}}}
const nearN=(x,z)=>{let b=0,bd=1e9;for(let i=0;i<ND.length;i++){const d=Math.hypot(ND[i][0]-x,ND[i][1]-z);if(d<bd&&los(x,.4,z,ND[i][0],.4,ND[i][1])){bd=d;b=i}}return b};
function route(x,z,tx,tz){const s=nearN(x,z),e=nearN(tx,tz),D=ND.map(()=>1e9),pr=[],q=new Set(ND.keys());D[s]=0;while(q.size){let u=-1;for(const i of q)if(u<0||D[i]<D[u])u=i;if(D[u]>1e8||u===e)break;q.delete(u);for(const [v,d] of NE[u]){const n=D[u]+d*rnd(.85,1.25);if(n<D[v]){D[v]=n;pr[v]=u}}}const p=[];for(let u=e;u!==undefined&&u!==s;u=pr[u])p.unshift(ND[u]);if(!p.length||D[s]>1e8)p.unshift(ND[s]);return p.map(a=>[a[0]+rnd(-.12,.12),a[1]+rnd(-.12,.12)])}
const rayCap=(o,d,a,b,r)=>{// луч против капсулы: ближайшие точки
 const u=V3().subVectors(b,a),w=V3().subVectors(o,a),A_=1,B_=d.dot(u),C_=u.dot(u),D_=d.dot(w),E_=u.dot(w),den=A_*C_-B_*B_;let s=den>1e-6?clamp((A_*E_-B_*D_)/den,0,1):0;const p=a.clone().addScaledVector(u,s),t=Math.max(0,V3().subVectors(p,o).dot(d)),q=o.clone().addScaledVector(d,t),k=q.distanceTo(p);return k<r?t-Math.sqrt(r*r-k*k)*.6:null};
function hitBody(h,o,d){let best=null;const w=n=>h.wp(n),chk=(a,b,r,part)=>{const t=rayCap(o,d,a,b,r);if(t!==null&&t>=0&&(!best||t<best.t-.03||(part==='head'&&t<best.t+.1)))best={t,part}};const hd=w('head'),q=h.B('head').getWorldQuaternion(new T.Quaternion()),top=V3(0,.11,.02).applyQuaternion(q).add(hd);chk(hd,top,.115,'head');chk(w('pelvis'),w('neck'),.185,'torso');for(const s of 'LR'){chk(w('thigh'+s),w('shin'+s),.095,'leg');chk(w('shin'+s),w('foot'+s),.07,'leg');chk(w('uarm'+s),w('farm'+s),.06,'arm');chk(w('farm'+s),w('hand'+s),.05,'arm')}return best}
class Actor{
 constructor(h,x,z,yaw,team,o={}){Object.assign(this,{h,x,z,yaw,team,hp:team?120:o.hp||100,path:[],t:rnd(.4),see:0,burst:0,cd:o.react!==undefined?o.react:rnd(.5,1),aim:0,last:null,wait:0,mv:0,st:0,cr:0,delay:o.delay||0,fast:o.fast||rnd(2.3,3.1)});h.used=true;h.dead=0;h.show(true);h.x=x;h.z=z;h.yaw=yaw;h.pelvY=0;h.mvx=h.mvz=0;h.lid=0;this.gun=makeGun();scene.add(this.gun);h.update(.001);this.place(0)}
 off(){scene.remove(this.gun);this.h.show(false);this.h.used=false}
 eye(){return V3(this.x,1.58-this.cr*.42,this.z)}
 target(){ // ближайшая видимая цель
  const e=this.eye();let b=null,bd=1e9;const test=(o,x,y,z)=>{const d=Math.hypot(x-this.x,z-this.z);if(d<bd&&d<19&&los(e.x,e.y,e.z,x,y,z)){bd=d;b={o,x,y,z,d}}};
  if(this.team){for(const f of foes)if(f.hp>0)test(f,f.x,1.3-f.cr*.4,f.z)}else{if(!G.stuck)test('P',P.x,1.5-P.cr*.62,P.z);for(const f of allies)if(f.hp>0)test(f,f.x,1.3-f.cr*.4,f.z)}return b}
 place(dt){const h=this.h,k=1-Math.pow(.0006,dt);this.aimP=this.aimP||0;this.aimP+=(this.aim-this.aimP)*k;const a=this.aimP;const y=h.B('head');h.twist=-.32*a;
  const p=h.loc(-.03-.05*(1-a),mix(1.02,1.45,a)-h.crouch*.4+h.pelvY*.5,mix(.3,.5,a)),L=this.look||V3(this.x+Math.sin(this.yaw)*5,1.3,this.z+Math.cos(this.yaw)*5);
  this.gun.position.copy(p);const dn=h.loc(-.05,.1,1.1);V.copy(L).sub(p).normalize();V2.copy(dn).sub(p).normalize();V2.lerp(V,ease(clamp(a,0,1))).normalize();if(this.kick){V2.y+=this.kick*.18;V2.normalize()}this.gun.quaternion.setFromUnitVectors(V3(0,0,-1),V3(V2.x,0,V2.z).normalize());this.gun.rotateX(Math.asin(clamp(V2.y,-1,1)));this.gun.slide.position.z=(this.kick||0)*.03;h.grip(this.gun,.3)}
 shoot(t){this.kick=1;this.gun.updateMatrixWorld(true);const o=V3(0,.033,-.15).applyMatrix4(this.gun.matrixWorld),d=V3(t.x,t.y-.12,t.z).sub(o),L=d.length();d.normalize();S.shot(o);muzzle(o,d);shell(V3(.02,.04,-.04).applyMatrix4(this.gun.matrixWorld),V3(d.z*-1.2+rnd(-.3,.3),rnd(1.2,2),d.x*1.2));
  const isP=t.o==='P';let p=isP?clamp(.62-t.d*.028,.2,.6)*(Math.hypot(P.vx,P.vz)>1.6?.62:1)*(P.cr>.5?.78:1)*(this.first?.45:1):.34;this.first=false;const hit=Math.random()<p;
  if(isP){const m=hit?.0:rnd(.22,.6),a=rnd(TAU),e=V3(t.x+Math.cos(a)*m,t.y-.1+Math.sin(a)*m*.6,t.z+Math.sin(a)*m).sub(o).normalize();if(hit){tracer(o,V3(t.x,t.y-.1,t.z));hurtP(rnd(9,15),this)}else{RC.set(o,e);RC.far=30;const h=RC.intersectObjects(hitList,true)[0];if(h){tracer(o,h.point);impact(h.point,h.face.normal.clone().transformDirection(h.object.matrixWorld))}if(m<.45)noise(0,.07,5200,.22,'bandpass',V3(P.x+Math.cos(a),1.5,P.z+Math.sin(a)))}}
  else{tracer(o,V3(t.x,t.y,t.z));if(hit)t.o.damage(rnd(20,34),d,'torso',false)}}
 damage(n,d,part,byP){if(this.hp<=0)return;this.hp-=n;const h=this.h,w=h.wp(part==='head'?'head':'chest');S.body(w);for(let i=0;i<5;i++)puff(w.clone().addScaledVector(d,-.12),V3(rnd(-.6,.6),rnd(-.1,.7),rnd(-.6,.6)).addScaledVector(d,-.5),0x4a0906,.03,.35,.45,.55,1.2);
  RC.set(w,d);RC.far=2.6;const q=RC.intersectObjects(hitList,true)[0];if(q&&Math.random()<.8)decal(q.point,q.face.normal.clone().transformDirection(q.object.matrixWorld),spatM,rnd(3,7));
  const f=Math.sin(this.yaw)*d.x+Math.cos(this.yaw)*d.z;h.flin.x=clamp(-f*.7,-.8,.8);h.flin.z=rnd(-.4,.4);this.cd=Math.max(this.cd,.35);this.see=Math.max(this.see,.2);if(this.hp<=0){this.gun.parent&&(this.drop={v:V3(d.x*.8+rnd(-.4,.4),rnd(.6,1.4),d.z*.8),r:rnd(-6,6)});h.mvx=h.mvz=0;const fw=f<=0?-1:1,bx=this.x+Math.sin(this.yaw)*fw*-1,bz=this.z+Math.cos(this.yaw)*fw*-1;h.die(f>0?-1:1);if(byP)G.kills++;if(!this.team&&!foes.some(q=>q.hp>0))G.lastDown=time}}
 update(dt){
  const h=this.h;if(this.delay>0){this.delay-=dt;return}
  if(this.hp<=0){if(h.dying(dt))S.fall(V3(this.x,.2,this.z));if(this.drop){const g=this.gun,q=this.drop;q.v.y-=9*dt;g.position.addScaledVector(q.v,dt);g.rotation.z+=q.r*dt;if(g.position.y<.03){g.position.y=.02;g.rotation.set(0,g.rotation.y,Math.PI/2);this.drop=null;S.click()}}
   if(!this.looted&&!this.team&&h.dead>=1&&near(this.x,this.z,1.25)){this.looted=1;G.spare++;hudGun();S.gun();think('Took a magazine off him.')}return}
  this.kick=Math.max(0,(this.kick||0)-dt*7);const t=this.target();let vx=0,vz=0,run=false;
  if(t){this.see+=dt;this.last=[t.x,t.z];this.look=V3(t.x,t.y-.1,t.z);this.lost=0}else{this.see=0;this.lost=(this.lost||0)+dt;this.first=true}
  const wantAim=!!t||this.lost<1.4&&this.last;this.aim=wantAim?1:0;this.cd-=dt;
  if(t&&this.see>.38&&this.aimP>.82&&this.cd<=0){this.shoot(t);this.burst=(this.burst||0)-1;if(this.burst<0){this.burst=Math.random()*3|0;this.cd=rnd(.7,1.5);if(Math.random()<.5&&!this.path.length){const c=NE[nearN(this.x,this.z)];if(c.length){const n=ND[c[Math.random()*c.length|0][0]];if(Math.hypot(n[0]-P.x,n[1]-P.z)>1.7)this.path=[[n[0]+rnd(-.2,.2),n[1]+rnd(-.2,.2)]]}}this.crT=Math.random()<.4?1:0}else this.cd=rnd(.16,.3)}
  if(!t&&this.lost>(this.last?1.2:0)){this.crT=0;if(!this.path.length&&(this.wait-=dt)<=0){const g=this.team?(foes.find(f=>f.hp>0)||{x:4,z:1.2}):{x:P.x,z:P.z};this.path=route(this.x,this.z,g.x,g.z);if(this.team&&near(this.x,this.z,2))this.path=[];this.wait=rnd(.4,1.4)}}
  if((this.x<-8.7||this.z>2.35)&&!this.path.length){const e=this.x<-8.7?[[-7.4,.7],[-5.6,.8],[-6.4,1.8],[-4.6,1.2]]:[[6.2,1.2],[5.2,.7],[8.1,.8],[7.4,1.7]],q=e[Math.random()*4|0];this.path=this.x<-8.7?[[-8.6,1.2],q]:[[6.6,1.9],q]}
  if(this.path.length&&!(t&&t.d<2.2)){const [px,pz]=this.path[0],dx=px-this.x,dz=pz-this.z,d=Math.hypot(dx,dz);if(d<.22)this.path.shift();else{const s=t?1.35:this.fast;vx=dx/d*s;vz=dz/d*s;run=s>2}}
  for(const f of [...foes,...allies])if(f!==this&&f.hp>0){const dx=this.x-f.x,dz=this.z-f.z,d=Math.hypot(dx,dz);if(d<.55&&d>.01){vx+=dx/d*1.2;vz+=dz/d*1.2}}
  {const dx=this.x-P.x,dz=this.z-P.z,d=Math.hypot(dx,dz);if(d<.6&&d>.01){vx+=dx/d*2;vz+=dz/d*2}}
  const k=1-Math.pow(.002,dt);h.mvx+=(vx-h.mvx)*k;h.mvz+=(vz-h.mvz)*k;const nx=this.x+h.mvx*dt,nz=this.z+h.mvz*dt;if(!inSolid(nx,this.z,.17))this.x=nx;else h.mvx=0;if(!inSolid(this.x,nz,.17))this.z=nz;else h.mvz=0;
  const L=this.look&&wantAim?this.look:null,ty=L?Math.atan2(L.x-this.x,L.z-this.z):Math.hypot(vx,vz)>.3?Math.atan2(vx,vz):this.yaw;let dy=((ty-this.yaw+Math.PI*3)%TAU)-Math.PI;this.yaw+=dy*Math.min(1,dt*8);
  this.cr+=((this.crT||0)-this.cr)*Math.min(1,dt*5);h.crouch=this.cr;h.x=this.x;h.z=this.z;h.yaw=this.yaw;h.lookYaw=0;h.lookPitch=L?.02:.1;this.st+=Math.hypot(h.mvx,h.mvz)*dt;if(this.st>.85){this.st=0;S.step(this.z<-.05,V3(this.x,0,this.z),run?1.5:.9)}
  h.update(dt);this.place(dt)}
}
function spawn(x,z,yaw,o){const h=pool.find(h=>!h.used)||pool[0];const a=new Actor(h,x,z,yaw,0,o);a.last=null;foes.push(a);return a}
const aliveF=()=>foes.some(f=>f.hp>0);
function hurtP(n,from){if(!G.live||G.stuck||G.god)return;G.hp-=n;G.hurtT=0;G.hurt=1;G.shake=1;S.hit();if(from){const a=Math.atan2(from.x-P.x,from.z-P.z)-P.yaw-Math.PI;$('dir').style.transform=`rotate(${-a}rad)`;G.dirT=1}if(G.hp<=0){G.hp=0;cut(Down)}}
class Down extends Error{}
