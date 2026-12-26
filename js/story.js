/* ================= СЦЕНАРИЙ ================= */
async function signal(){
 await wait(700);G.blink=1.4;await wait(1600);think('He blinked. Twice.');feel(-1,2);
 let b;do b=await ask([{id:'pull',t:'Pull him out over the threshold',k:'hot'},{id:'go',t:'Rush inside'},{id:'more',t:'Keep talking like nothing happened'}]);while(b==='gun');
 if(b==='pull')return saved();if(b==='go')return rush();
 await line('cop','All right. Sorry to bother you, sir.');await line('man','Wait.');return reach()}
async function play(){
 cut(Gone);run++;pick=null;skip=null;$('log').replaceChildren();shut();$('bar').firstChild.style.width=0;fresh();G.live=true;const r=run;
 try{await hall();if(r!==run)return;await wrap()}
 catch(e){if(e instanceof Gone)return;if(e instanceof Down){await dead();return}throw e}
}
async function hall(){
 goal('Find apartment 4C');await wait(900);await line('radio','3107, noise complaint. Fourth floor, apartment 4C. Caller left no name.');
 G.ready=true;await line('cop','Copy. On my way up the hall.');
 await until(()=>G.use.knock);goal('');
 G.door='wait';S.knock();say('cop','Police. Open the door, please.');await wait(2900);
 const m=me();m.x=G.mx;m.z=G.mz;m.yaw=0;m.show(true);G.man='up';S.creak(V3(4,1.2,0));G.door='open';G.openT=1.08;G.canHit=true;
 if(G.role==='hostage'){const h=pool[1];h.used=true;h.x=3.62;h.z=-1.3;h.yaw=.75;h.show(true);G.second=h}
 try{await wait(1500);await line('man','Yes? Is something wrong?');await talk()}
 catch(e){if(!(e instanceof Hit))throw e;await killed()}
}
async function peace(){S.cloth();G.reach=1;await wait(900);await line('man',"It's my phone. I'm the one who called you.");G.out='phone_ok';await line('man','Somebody was trying my door an hour ago. I thought you were him.');side(5.75,2.05,2.6)}
async function giveUp(){await line('man','All right. All right. Putting it down.');side(5.75,2.05,2.6,true);think('Pistol on the floor. The cuffs click shut.');G.out='surrender';await wait(1800)}
async function reach(){
 S.cloth();if(!G.told){G.told=1;think("He's reaching for something. The wall is right there. Get out of his line.")}
 const L_=4400*(window.__reach||1),t0=performance.now(),r=run;let done=false,shout=false;
 const tick=()=>{if(done||r!==run)return;const t=(performance.now()-t0)/L_;G.reach=clamp(t,.001,1);$('bar').firstChild.style.width=(1-clamp(t,0,1))*100+'%';if(t>=1){done=true;if(pick)choose('time');return}setTimeout(tick,30)};
 const beat=()=>{if(done||r!==run)return;S.beat();setTimeout(beat,750)};tick();beat();
 try{for(;;){const a=await ask([{id:'shout',t:'"Stop! Hands!"',k:'gun'}]);if(a==='shout'){shout=true;say('cop','Stop! Hands where I can see them!')}if(a!=='gun')break}
 if(shout)await wait(450)}finally{done=true;$('bar').firstChild.style.width=0}
 G.reach=1;
 if(G.role==='tenant'){await wait(450);await line('man',shout?"It's a phone! It's just a phone!":"Here. My phone. I'm the one who called you.");
  await line('man','Somebody was trying my door an hour ago. I thought you were him.');G.out='phone_ok';side(5.75,2.05,2.6);return}
 if(G.role==='hostage'){if(shout&&!G.drawn)return rush(true);
  think('His hand is empty. One finger points behind the door.');let b;do b=await ask([{id:'pull',t:'Pull him out over the threshold',k:'hot'},{id:'go',t:'Rush inside'}]);while(b==='gun');return b==='go'?rush():saved()}
 if(shout&&G.drawn&&(G.backup||G.fear<=5))return giveUp();
 // он стреляет
 G.canHit=false;G.man='foe';manGun.visible=false;const a=new Actor(me(),G.mx,G.mz,0,0,{react:exposed()?.12:.7});a.aim=a.aimP=1;foes.push(a);G.out='killer_shot';await battle('Take him down');
}
async function battle(t){G.fight=1;goal(t);if(!G.drawn)think('Q: draw!');await until(()=>!aliveF());G.fight=0;goal('');await wait(900)}
function side(x,z,ry,kneel){G.canHit=false;G.man='side';G.to=[x,z,ry,kneel];G.reach=0}
function second(react){const h=G.second;h.used=false;const a=new Actor(h,3.72,-1.45,.4,0,{react});a.aim=1;foes.push(a);G.second=null}
async function saved(){think('I grab his shirt and pull him toward me.');S.cloth();side(2.0,2.1,1.2,true);G.openT=1.5;S.slam(V3(3.4,1,-.6));await wait(420);second(.35);G.out='saved';await battle('The man behind the door');await line('man','He was behind the door the whole time. He said he would shoot me if I let you in.')}
async function rush(sp){think(sp?'The shout spooked the man behind the door!':'I throw myself at the door.');side(4.75,-3.2,2.4,true);G.openT=1.5;S.slam(V3(3.4,1,-.6));second(.15);G.out='saved';await battle('The man behind the door');await line('man',"He was right there. He would have killed us both.")}
async function killed(){
 $('bar').firstChild.style.width=0;G.canHit=false;const got=G.reach>0;G.man='down';G.canTalk=false;shut();
 G.out={tenant:'phone_shot',hostage:'hostage_shot',killer:'killer_shot'}[G.role];
 if(G.role==='hostage'){G.openT=1.5;await wait(350);second(.3);await battle('Someone behind the door!')}else await wait(2300);
 think({tenant:'A phone on the floor. The screen is still lit: 911, third minute of the call.',hostage:'The first man is unarmed. His hand still points behind the door.',killer:got?'A pistol next to his hand. Safety off.':"A pistol in his belt. He hadn't reached for it yet."}[G.role]);
 await wait(2600);await line('cop','Dispatch, shots fired at 4C. I need an ambulance.');await line('radio',G.role==='tenant'?'Copy. 3107... the call from that address is still open. We can hear you on it.':'Copy. Ambulance on the way.');
}
async function wrap(){
 await wait(1200);
 if(G.out==='phone_ok'){await line('cop','Dispatch, 3107. 4C is secure. Tenant is fine, just scared.');await line('radio','Copy, 3107.')}
 else if(G.out==='surrender'){await line('cop','Dispatch, one in custody at 4C. Weapon recovered. Send a unit for transport.');await line('radio','Copy. Unit on the way.')}
 else if(G.out==='saved'||G.out==='killer_shot'){await line('cop','Dispatch, shots fired at 4C. Suspect down. I need an ambulance.');await line('radio','Copy, 3107. Ambulance on the way.')}
 await wait(2500);G.stuck=true;G.darkT=1;await wait(1900);end();
}
async function dead(){G.stuck=true;G.fall=.01;shut();await wait(500).catch(()=>{});try{G.darkT=1;await wait(1900);G.why='He was faster. You were still standing in his line of fire.';G.out='dead';say('radio','3107, respond.');await wait(2200);say('radio','3107, respond. All units, officer not responding, fourth floor.');await wait(2500);end()}catch(e){}}
const ENDS={
 phone_ok:['Just a phone','It was the tenant himself. He was as scared as you were, and you let him explain.'],
 phone_shot:['The phone','It was the tenant himself. He had called 911 and wanted to show you the screen.'],
 saved:['Two behind the door','Hale was a hostage. You got to the second man before he got to Hale.'],
 hostage_shot:['The wrong man','Hale was a hostage. He was trying to show you where the other one was hiding.'],
 killer_shot:['Fast enough',"That wasn't Hale. He got here before you. Hale himself was never found in the apartment."],
 surrender:['No shots at the door',"That wasn't Hale, and he was armed. You made him put the gun down."],
 dead:['3107 is not responding',''],
};
const TELL={mat:'the footprints on the mat',face:'his eyes',cuff:'his wrist',feet:'his shoes',edge:'the edge of the door',lock:'the lock',plate:'the name plate'};
function end(){
 G.live=false;free();const [t,b]=ENDS[G.out],n=Object.keys(TELL).filter(k=>G.seen[k]).length,miss=Object.keys(TELL).filter(k=>!G.seen[k]).map(k=>TELL[k]);
 $('et').textContent=t;$('eb').replaceChildren(...[G.why||b,`At the door you noticed ${n} of ${DOORN} details.`+(miss.length?` You missed ${miss.slice(0,3).join(', ')}.`:''),...(G.kills?[`Shots fired: you put down ${G.kills===1?'one man':G.kills+' men'}.`]:[])].map(s=>{const p=document.createElement('p');p.textContent=s;return p}));
 $('hud').hidden=true;$('dot').hidden=true;$('end').hidden=false;$('again').focus();
}
/* ================= ПИСТОЛЕТ ================= */
function hudGun(){$('gs').textContent=G.load>0?'Reloading':G.drawn?`${G.ammo} / ${MAG}`:'Pistol holstered';$('gk').innerHTML=G.drawn?`${G.spare} mags <u>R</u> Reload <u>Q</u> Holster`:'<u>Q</u> Draw';$('tg').textContent=G.drawn?'Holster':'Draw';for(const i of ['tf','tr','ta'])$(i).hidden=!G.drawn}
function toggleGun(){if(!G.live||G.stuck||G.view)return;G.drawn=!G.drawn;G.aimOn=false;if(G.drawn)G.ever=true;else G.load=0;S.gun();hudGun();if(pick&&G.man==='up')choose('gun')}
function reload(){if(!G.live||!G.drawn||G.load>0||G.ammo===MAG||!G.spare||G.stuck||G.view)return;G.load=1.5;S.gun();hudGun()}
function fire(){
 if(!G.live||!G.drawn||G.gunY<.8||G.recoil>.42||G.load>0||G.stuck||G.view||!$('book').hidden)return;
 if(!G.ammo){S.click();if(G.spare)reload();else think('Empty. Take one off a body.');return}
 cam.updateMatrixWorld();const sp=mix(.012+G.spread*.03+Math.hypot(P.vx,P.vz)*.006,.0012+G.spread*.006,G.aim),a=rnd(TAU),r=Math.sqrt(Math.random())*sp,o=cam.position.clone(),d=V3(Math.cos(a)*r,Math.sin(a)*r,-1).applyQuaternion(cam.quaternion).normalize();
 RC.set(o,d);RC.far=40;const h=RC.intersectObjects(hitList,true).find(q=>{let c=q.object;while(c){if(!c.visible)return false;c=c.parent}return true}),wd=h?h.distance:40;
 let tg=null,b=null;const man_=G.man==='up'||G.man==='side'?me():null;for(const f of [...foes,...allies])if(f.hp>0&&f.delay<=0){const q=hitBody(f.h,o,d);if(q&&q.t<wd&&(!b||q.t<b.t)){b=q;tg=f}}if(man_){const q=hitBody(man_,o,d);if(q&&q.t<wd&&(!b||q.t<b.t)){b=q;tg='man'}}
 if(tg==='man'&&!G.canHit||tg&&tg.team){think("No. I'm not doing that.");return}
 G.ammo--;G.recoil=1;G.spread=Math.min(1,G.spread+.34);P.pitch=Math.min(1.35,P.pitch+mix(.014,.009,G.aim));P.yaw+=rnd(-.005,.005);hudGun();gun.updateMatrixWorld(true);const mz=V3(0,.033,-.155).applyMatrix4(gun.matrixWorld);S.shot();muzzle(mz,d,.8);shell(V3(.015,.04,-.05).applyMatrix4(gun.matrixWorld),V3(rnd(.8,1.5),rnd(1.3,2.1),rnd(-.2,.4)).applyQuaternion(cam.quaternion));G.ever=true;
 const end_=b?o.clone().addScaledVector(d,b.t):h?h.point:o.clone().addScaledVector(d,20);tracer(mz,end_);
 if(tg){G.hitM=b.part==='head'?1.4:1;noise(0,.03,b.part==='head'?5200:3400,.25,'bandpass');if(tg==='man'){const m=me(),w=m.wp(b.part==='head'?'head':'chest');S.body(w);for(let i=0;i<5;i++)puff(w,V3(rnd(-.6,.6),rnd(0,.7),rnd(-.6,.6)),0x4a0906,.03,.35,.45,.55,1.2);phone.visible=G.role==='tenant'&&G.reach>.5;m.mvx=m.mvz=0;m.die(d.z<0?1:-1);G.phoneV=V3(.3,.6,.4);cut(Hit)}else tg.damage(b.part==='head'?130:b.part==='torso'?rnd(38,52):rnd(18,26),d,b.part,true);return}
 if(h){impact(h.point,h.face.normal.clone().transformDirection(h.object.matrixWorld));let c=h.object,front=false;while(c){if(c===leaf)front=true;c=c.parent}
  if(front&&G.peep){const r=run;setTimeout(()=>{if(r===run)say('','The voice behind the door: "You did that last time, too."')},1600*FAST())}}
 if(G.man==='up'){G.fear=9;if(pick&&!G.reach)choose('gun')}
}
/* ================= ВВОД ================= */
const held={};let locked=false,look=0.0022,noLock=false;const st=$('stage');
function lock(){if(isTouch()||noLock)return;try{const p=st.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){noLock=true}}
function free(){for(const k in held)delete held[k];G.aimOn=false;if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===st;if(!locked){for(const k in held)delete held[k];if(G)G.aimOn=false}});
document.addEventListener('pointerlockerror',()=>{if(++lock.n>1)noLock=true});lock.n=0;
const turn=(dx,dy,k)=>{if(!G.live||G.stuck||G.view)return;k*=mix(1,.5,G.aim);P.yaw-=dx*k;P.pitch=clamp(P.pitch-dy*k,-1.35,1.35)};
document.addEventListener('mousemove',e=>{if(locked)turn(clamp(e.movementX,-250,250),clamp(e.movementY,-250,250),look)});
const touches={},typing=()=>document.activeElement===$('txt');
function interact(){if(!G.live)return;if(pick&&pick.list){const o=pick.list[sel];if(o)choose(o.id);return}if(G.can)return useIt();if(skip)skip()}
st.addEventListener('contextmenu',e=>e.preventDefault());
st.addEventListener('pointerdown',e=>{
 if(!G||!G.live)return;
 if(e.pointerType==='mouse'){if(e.button===2){if(G.drawn)G.aimOn=true;return}if(locked){if(e.button===0){if(G.drawn)fire();else if(skip)skip()}}else{lock();touches[e.pointerId]={x:e.clientX,y:e.clientY,k:'look'}}return}
 document.body.classList.add('touch');if(skip)skip();const k=e.clientX<innerWidth*.42?'move':'look';touches[e.pointerId]={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,k};st.setPointerCapture(e.pointerId);
 if(k==='move'){const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px'}});
// при зажатой правой кнопке левая приходит как mousedown
st.addEventListener('mousedown',e=>{if(G&&G.live&&locked&&e.button===0&&(e.buttons&2)&&G.drawn)fire()});
addEventListener('mouseup',e=>{if(e.button===2&&G)G.aimOn=false});
st.addEventListener('pointermove',e=>{const t=touches[e.pointerId];if(!t||locked)return;
 if(t.k==='look')turn(e.clientX-t.x,e.clientY-t.y,look*2);else{const a=clamp((e.clientX-t.ox)/50,-1,1),b=clamp((e.clientY-t.oy)/50,-1,1);t.ax=a;t.ay=b;$('stick').firstChild.style.transform=`translate(${a*36}px,${b*36}px)`}
 t.x=e.clientX;t.y=e.clientY});
const up=e=>{const t=touches[e.pointerId];if(t&&t.k==='move'){$('stick').hidden=true;$('stick').firstChild.style.transform=''}delete touches[e.pointerId]};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
let wheelT=0;addEventListener('wheel',e=>{if(!G||!G.live||!pick||!pick.list||Math.abs(e.deltaY)<4)return;const n=performance.now();if(n-wheelT<90)return;wheelT=n;mark(sel+(e.deltaY>0?1:-1))},{passive:true});
function openType(){if(!pick||!pick.talk)return;for(const k in held)delete held[k];$('ask').hidden=false;$('txt').value='';$('txt').focus();$('tip').textContent='Enter to say it, Esc to go back'}
$('ask').onsubmit=e=>{e.preventDefault();const t=$('txt').value.trim();if(!t)return;$('txt').value='';choose('say',t)};
addEventListener('keydown',e=>{
 if(typing()){if(e.key==='Escape'){$('txt').blur();if(!isTouch())$('ask').hidden=true;$('tip').textContent='Wheel or numbers to pick, E to say it, T to type your own words'}return}
 if(!G||!G.live||!$('book').hidden)return;held[e.code]=1;
 if(/^(Arrow|Space)/.test(e.code)||/^Key[WASDEQFRTC]$/.test(e.code)&&!e.ctrlKey&&!e.metaKey)e.preventDefault();if(e.repeat||e.ctrlKey||e.metaKey)return;
 if(e.code==='KeyE'||e.code==='Enter'&&e.target===document.body)interact();if(e.code==='KeyQ')toggleGun();if(e.code==='KeyR')reload();if(e.code==='KeyT')openType();if(e.code==='KeyC')G.crouch=!G.crouch;if(e.code==='Space')fire();if(e.code==='KeyF'&&!G.view){G.off=!G.off;S.click()}
 if(pick&&pick.list){if(e.code==='ArrowUp')mark(sel-1);if(e.code==='ArrowDown')mark(sel+1)}
 const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);if(m&&pick&&pick.list&&pick.list[m[1]-1])choose(pick.list[m[1]-1].id)});
addEventListener('keyup',e=>delete held[e.code]);addEventListener('blur',()=>{for(const k in held)delete held[k]});
$('tg').onclick=toggleGun;$('tf').onclick=fire;$('tr').onclick=reload;$('ta').onclick=()=>{G.aimOn=!G.aimOn};$('tc').onclick=()=>{G.crouch=!G.crouch};$('use').onclick=()=>useIt();
function useIt(){const u=G.can;if(!u||!G.live)return;if(u.spot){G.seen[key(u.spot)]=1;think(u.spot.t());return}G.use[u.id]=1;if(u.do)u.do()}
/* ================= КАДР ================= */
function inSolid(x,z,r){for(const [a,b,c,d] of solid)if(x>a-r&&x<c+r&&z>b-r&&z<d+r)return true;
 if(G.liftT<.5&&x<-8.95+r&&z>.7&&z<1.7&&x>-9.2)return true;if(G.doorF<.5&&z>2.4-r&&z<2.6&&x>6.1&&x<7.1)return true;if(z<.02+r&&z>-.2&&x>-1.8&&x<-.8)return true;return false}
function blocked(x,z){const r=.24;if(inSolid(x,z,r))return true;if(G.door!=='free'&&!G.fight&&x>3.45-r&&x<4.55+r&&z>-1&&z<r)return true;if(x<-8.9)return true;return false}
let time=0,lightDir=V3(1,0,0),lastRain=0;
const torch=new T.SpotLight(0xfff3dc,5,16,.46,.75,1.35);torch.castShadow=true;torch.shadow.mapSize.set(1024,1024);torch.shadow.camera.near=.18;torch.shadow.bias=-.0015;torch.shadow.normalBias=.012;torch.shadow.radius=2.5;scene.add(torch,torch.target);
const copDisc=new T.Sprite(new T.SpriteMaterial({map:softT,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));copDisc.material.color.setScalar(9);copDisc.scale.setScalar(.17);copDisc.visible=false;scene.add(copDisc);
function step(dt){
 time+=dt;const L=G.live&&!G.stuck&&!G.view&&$('book').hidden;
 P.cr+=((G.crouch?1:0)-P.cr)*Math.min(1,dt*8);G.aim+=((G.aimOn&&G.drawn&&!G.load?1:0)-G.aim)*Math.min(1,dt*11);
 if(L){const ar=!(pick&&pick.list);let f=(held.KeyW||ar&&held.ArrowUp?1:0)-(held.KeyS||ar&&held.ArrowDown?1:0),s=(held.KeyD?1:0)-(held.KeyA?1:0);
  if(held.ArrowLeft)P.yaw+=dt*1.9;if(held.ArrowRight)P.yaw-=dt*1.9;for(const k in touches)if(touches[k].k==='move'){s+=touches[k].ax||0;f-=touches[k].ay||0}
  const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const v=((held.ShiftLeft||held.ShiftRight)&&G.aim<.3?3.7:2.1)*(1-P.cr*.5)*(1-G.aim*.45),sn=Math.sin(P.yaw),cs=Math.cos(P.yaw),k=1-Math.pow(.0001,dt);
  P.vx+=((-sn*f+cs*s)*v-P.vx)*k;P.vz+=((-cs*f-sn*s)*v-P.vz)*k;const nx=P.x+P.vx*dt,nz=P.z+P.vz*dt;if(!blocked(nx,P.z))P.x=nx;else P.vx=0;if(!blocked(P.x,nz))P.z=nz;else P.vz=0;
  const sp=Math.hypot(P.vx,P.vz);P.bob+=sp*dt;P.st+=sp*dt;if(P.st>.82){P.st=0;S.step(P.z<0,null,P.cr>.5?.35:1)}}else P.vx=P.vz=0;
 G.hurtT+=dt;if(G.hurtT>4.5&&G.hp<100)G.hp=Math.min(100,G.hp+dt*16);G.hurt=Math.max(0,G.hurt-dt*1.1);G.shake=Math.max(0,G.shake-dt*3);G.spread=Math.max(0,G.spread-dt*2.2);G.hitM=Math.max(0,G.hitM-dt*4);G.dirT=Math.max(0,(G.dirT||0)-dt);
 // двери
 G.open+=clamp(G.openT-G.open,-dt*(G.fight?5:1.5),dt*(G.fight?5:1.5));leaf.rotation.y=G.open;G.doorB+=clamp(G.doorBT-G.doorB,-dt*.9,dt*.9);leafB.rotation.y=G.doorB;if(G.doorB<.02&&!G.doorBT)cast.old&&cast.old.show(false);const fo=leafF.rotation.y,ft=Math.PI+(G.doorF?1.75:0);leafF.rotation.y+=(ft-fo)*Math.min(1,dt*(G.doorF?14:6));
 G.lift+=clamp(G.liftT-G.lift,-dt*.9,dt*.9);const lo=ease(G.lift)*.5;W.liftL.position.z=.95-lo;W.liftR.position.z=1.45+lo;
 const ud=G.open<.03&&G.power>.5;W.under.visible=W.uS.visible=ud;W.uS2.visible=ud&&G.role==='hostage';W.uS.position.x=3.95+Math.sin(time*.5)*.25;
 people(dt);for(const f of foes)f.update(dt);for(const f of allies)f.update(dt);
 if(G.vanish)for(const f of [...foes,...allies])if(f.h.g.visible){V.set(f.x,.3,f.z).sub(cam.position);const d=V.length();if(!los(cam.position.x,cam.position.y,cam.position.z,f.x,.5,f.z)||d>.8&&V.normalize().dot(cam.getWorldDirection(V2))<.35)f.off()}
 if(G.live&&G.door==='free'&&!G.fight){
  const away=(x,y,z,rm)=>zone()!==rm||V.set(x-cam.position.x,y-cam.position.y,z-cam.position.z).normalize().dot(cam.getWorldDirection(V2))<.25;
  if(G.seen.dinner&&!plate3.visible&&away(7.2,.8,-2.2,'kit'))plate3.visible=true;if(G.seen.photo&&!G.photo&&away(8.9,1.5,-2.2,'kit')){G.photo=1;photo(1)}
  if((G.seen.clock||G.seen.window)&&!G.chair&&away(6.2,.5,-2.2,'kit')){G.chair=1;ch1.position.set(5.75,0,-1.0);ch1.rotation.y=-1.9;S.creak(V3(5.8,.5,-1))}if(G.seen.uni&&uni.visible&&zone()!=='bed')uni.visible=false}
 // взгляд
 let hot=null,bd=0,can=null;
 if(L){const dir=cam.getWorldDirection(new T.Vector3()),z=zone();
  if(G.lampOn&&!G.off&&!G.fight)for(const s of SPOTS){if(s.z!==z||G.seen[key(s)]||(s.on&&!s.on()))continue;V.copy(s.p()).sub(cam.position);const d=V.length();if(d>s.d)continue;const q=V.normalize().dot(dir);if(q>.978&&q>bd){bd=q;hot=s}}
  let cb=.55;if(!G.fight)for(const u of USES){if(u.on&&!u.on()||G.use[u.id]&&!u.multi)continue;V.copy(u.p()).sub(cam.position);const d=Math.hypot(V.x,V.z);if(d<u.d){const q=V.normalize().dot(dir)+(u.id==='read'||u.id==='peep'||u.id==='knock'?.12:0);if(q>cb){cb=q;can=u}}}
  if(!pick&&!G.fight)for(const s of SPOTS){if(s.z!==z||(s.on&&!s.on())||s.z==='corr'&&G.door==='shut'&&s.id!=='plate'&&s.id!=='lock'&&s.id!=='mat')continue;V.copy(s.p()).sub(cam.position);const d=V.length();if(d<s.d&&V.normalize().dot(dir)>Math.max(.95,cb)){cb=V.dot(dir);can=s.u||(s.u={id:'x'+s.id,spot:s,t:()=>'Examine'})}}
  if(pick)can=null;if(pick&&pick.talk&&!near(4,.3,3.5))choose('far');
  if(hot!==G.hot){G.hot=hot;G.dwell=0}else if(hot&&(G.dwell+=dt)>.7){G.seen[key(hot)]=1;think(hot.t());G.hot=null;G.dwell=0}}
 const ck=can?can.id+can.t():'';if(ck!==G.ck){G.ck=ck;const b=$('use');b.hidden=!can;if(can){const u=document.createElement('u');u.textContent='E';b.replaceChildren(u,can.t())}}G.can=can;
 $('dot').firstChild.style.strokeDashoffset=88*(1-(G.hot?Math.min(1,G.dwell/.7):0));
 $('free').hidden=locked||noLock||isTouch()||!G.live||!$('book').hidden||!!G.view||!!window.__fast;
 const cr=$('cross'),so=G.drawn&&G.aim<.5&&L;cr.hidden=!so;$('dot').classList.toggle('dim',G.drawn);if(so)cr.style.setProperty('--g',(7+G.spread*20+Math.hypot(P.vx,P.vz)*4)+'px');$('mark').style.opacity=G.hitM;$('mark').classList.toggle('head',G.hitM>1);$('dir').style.opacity=G.dirT;$('hp').firstChild.style.width=G.hp+'%';$('hp').style.opacity=G.hp<100||G.fight?1:0;
 if(G.load>0&&(G.load-=dt)<=0){G.load=0;G.spare--;G.ammo=MAG;S.click();hudGun()}
 W.fdoor.rotation.y+=((G.fridge?1.75:0)-W.fdoor.rotation.y)*Math.min(1,dt*5);W.fin.color.copy(srgb(0xdfe8dc)).multiplyScalar(G.power?1.4:.02);
 // свет
 const fl=1,al=G.alarm?(calm?.7:.5+.5*Math.sin(time*5.2)):0;W.L1.intensity=1.5*fl*(G.alarm?.5:1);W.t1.color.copy(srgb(0xf4efcf)).multiplyScalar(2.6*fl);
 W.L2.intensity=G.alarm?0:1.15;if(!G.alarm)W.t2.color.copy(srgb(0xf4e6bf)).multiplyScalar(2.2);W.ALM.intensity=al*3.4;W.alarm.color.copy(srgb(0xff2a18)).multiplyScalar(.15+al*7);
 const on=G.power&&G.kit;W.KL.intensity+=((on?2.3*(G.alarm&&!calm?.75+.25*Math.sin(time*29)*Math.sin(time*7):1):0)-W.KL.intensity)*.3;W.bulb.color.copy(srgb(0xffd79a)).multiplyScalar(on?6:.03);
 const X=W.AUX;if(G.view){X.position.set(4.45,1.55,.72);X.color.setHex(0xffffff);X.intensity=1.3;copDisc.visible=true;copDisc.position.set(3.72,1.5,.72)}else{copDisc.visible=false;if(G.lift>.05){X.position.set(-9.9,2.1,1.2);X.color.setHex(0xfff0d0);X.intensity=2.6*G.lift}else if(phone.visible){X.position.copy(phone.position).add(V.set(0,0,.12));X.color.setHex(0x9fd4ff);X.intensity=.6}else if(G.doorB>.05){X.position.set(-1.5,2.2,-1.1);X.color.setHex(0xffb070);X.intensity=.5}else if(G.fridge&&G.power){X.position.set(7.9,1.3,-.5);X.color.setHex(0xe4f0e4);X.intensity=1.2}else if(G.open>.05&&G.power){X.position.set(4.6,2.3,-2.6);X.color.setHex(0xffc890);X.intensity=.85}else X.intensity=0}
 effects(dt);G.recoil=Math.max(0,G.recoil-dt*5.2);G.gunY=clamp(G.gunY+(G.drawn?dt:-dt)*4.2,0,1);
 if(time-lastRain>.05&&!calm){lastRain=time;rain(time)}
 if(A&&A.fight)A.fight.setTargetAtTime(G.fight?.11:0,A.c.currentTime,.6);
 // камера
 if(G.fall)G.fall=Math.min(1,G.fall+dt*1.6);const fa=ease(G.fall),b=calm?0:1,fov=(innerWidth<innerHeight?80:68)*mix(1,.68,G.aim);
 if(G.view==='peep'){cam.position.set(4,1.56,.1);cam.rotation.set(0,Math.PI,0);if(cam.fov!==92){cam.fov=92;cam.updateProjectionMatrix()}}
 else{if(Math.abs(cam.fov-fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}const sh=G.shake*b*.012;cam.position.set(P.x+Math.cos(P.bob*3.8)*.012*b,mix(1.65-P.cr*.62+Math.sin(P.bob*7.6)*.02*b*(1-G.aim*.7),.2,fa),P.z);cam.rotation.set(P.pitch+G.recoil*.012+fa*.35+rnd(-sh,sh),P.yaw+rnd(-sh,sh),fa*1.2)}
 cam.updateMatrixWorld();viewGun(dt,b);
 cam.getWorldDirection(V);lightDir.lerp(V,1-Math.pow(.00002,dt)).normalize();torch.position.set(cam.position.x-Math.cos(P.yaw)*.16,cam.position.y-.14,cam.position.z+Math.sin(P.yaw)*.16);torch.target.position.copy(torch.position).addScaledVector(lightDir,3);torch.target.updateMatrixWorld();torch.intensity=G.lampOn&&!G.off?2.9*(calm?1:1+Math.sin(time*31)*.012):0;
 const du=dustM.uniforms;du.o.value.copy(torch.position);du.d.value.copy(lightDir);du.t.value=time;du.k.value=torch.intensity?.3:0;du.c.value.copy(cam.position);du.s.value=ren.domElement.height/ 260;
 if(G.darkT)G.dark=Math.min(1,G.dark+dt*1.4);$('fade').style.opacity=G.dark;
 const fx=pFx.uniforms;fx.time.value=(time*7)%31;fx.hurt.value=clamp(G.hurt*.8+Math.max(0,.5-G.hp/100)*.9,0,1);fx.low.value=clamp((55-G.hp)/55,0,1);fx.blurE.value=clamp(G.aim*.5+(G.hp<40?.5:0),0,1);
}
function viewGun(dt,b){
 const v=G.gunY>.02&&!G.view&&!G.fall;gun.visible=v;arms.show(v);if(!v)return;const e=ease(G.gunY),a=ease(G.aim),rl=G.load>0?Math.sin(Math.min(1,(1.5-G.load)/1.5)*Math.PI):0,sp=Math.hypot(P.vx,P.vz),run_=clamp((sp-2.4)/1.2,0,1)*(1-a);
 RC.set(cam.position,cam.getWorldDirection(V));RC.far=.75;const w=!G.fight&&(!G.wallT||time-G.wallT>.1)?(G.wallT=time,G.wall=(q=>q?clamp((.75-q.distance)/.45,0,1):0)(RC.intersectObjects(hitList,true)[0])):G.wall||0;
 const bx=Math.cos(P.bob*3.8)*.007*b*(1-a*.8),by_=Math.sin(P.bob*7.6)*.006*b*(1-a*.8),br=Math.sin(time*1.5)*.0015*b;
 gun.position.set(mix(.105,0,a)+bx,mix(-.128,-.0508,a)+by_+br-(1-e)*.3-rl*.05-w*.06,mix(-.43,-.33,a)+G.recoil*.045+w*.14);
 gun.rotation.set(G.recoil*mix(.16,.07,a)-(1-e)*.8+rl*.45-run_*.45+w*.75,mix(.03,0,a)+run_*.35+rl*.2,rl*.45+run_*.15);gun.slide.position.z=G.ammo||G.load?G.recoil*.034:.034;gun.updateMatrixWorld(true);
 const g=arms.g;g.quaternion.copy(cam.quaternion).multiply(q1.setFromAxisAngle(V.set(0,1,0),Math.PI));g.position.set(0,-1.66,.1).applyQuaternion(cam.quaternion).add(cam.position);g.updateMatrixWorld(true);
 for(const S_ of 'LR')arms.e('clav'+S_,0,0,0);arms.grip(gun,G.recoil>.5?.62:.4,!rl);
 if(rl){const t=V3(-.1-.05*rl,-.27-rl*.08,-.26).applyQuaternion(cam.quaternion).add(cam.position),q=(x,y,z)=>V3(x,y,z).applyQuaternion(cam.quaternion);arms.arm('L',t,q(-.7,-1,.2),q(.4,.5,-.8),q(.3,.8,.4));arms.fingers('L',.7)}}
function people(dt){
 const m=me(),o=cast.old;
 if(o.g.visible){o.update(dt);o.relax('L');o.relax('R');o.lookYaw=clamp(Math.atan2(P.x-o.x,P.z-o.z)-o.yaw,-.8,.8);if(o.talk>0){o.talk-=dt;o.jaw=Math.max(0,Math.sin(time*16))*.8}else o.jaw=0}
 if(G.second&&G.second.g.visible){const h=G.second;h.update(dt);h.relax('R');const t=leaf.localToWorld(V3(1.05,1.12,-.05));h.arm('L',t.add(V3(-.05,-.0,-.1)),h.dirL(.5,-1,-.2),leaf.localToWorld(V3(1.4,1.25,.05)).sub(leaf.localToWorld(V3(1,1.2,-.05))),V3(0,1,0));h.fingers('L',.55)}
 if(m.g.visible&&G.man!=='foe'&&G.man!=='none'){
  if(G.man==='down'){m.dead<1?m.dying(dt)&&S.fall(V3(m.x,.2,m.z)):0;if(phone.visible&&G.phoneV){G.phoneV.y-=9*dt;phone.position.addScaledVector(G.phoneV,dt);phone.rotation.x-=dt*4;if(phone.position.y<.02){phone.position.y=.018;phone.rotation.set(-Math.PI/2,0,.6);G.phoneV=null}}}
  else{const nerv=G.role==='tenant'?.004+G.fear*.0012:G.role==='hostage'?.004:0,j=calm?0:nerv;let yaw=clamp(((Math.atan2(P.x-m.x,P.z-m.z)-m.yaw+Math.PI*3)%TAU)-Math.PI,-1,1),gx=0,gy=0;
   if(G.man==='up'){m.x=G.mx;m.z=G.mz;m.yaw=clamp(Math.atan2(P.x-G.mx,P.z-G.mz)*.5,-.3,.3);m.mvx=m.mvz=0;if(G.role==='hostage'&&time%3.2>1.7){gx=-1;yaw-=.2}if(G.role==='killer'&&!G.reach)gy=.5}
   if(G.man==='side'){const [x,z,ry,kn]=G.to,dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);if(d>.08){const s=Math.min(2.6,d*5);m.mvx=dx/d*s;m.mvz=dz/d*s;m.x+=m.mvx*dt;m.z+=m.mvz*dt;const t=Math.atan2(dx,dz);m.yaw+=(((t-m.yaw+Math.PI*3)%TAU)-Math.PI)*Math.min(1,dt*7)}else{m.mvx=m.mvz=0;m.yaw+=(((ry-m.yaw+Math.PI*3)%TAU)-Math.PI)*Math.min(1,dt*4);m.crouch+=((kn?1:0)-m.crouch)*Math.min(1,dt*3)}}
   if(G.shake2>0){G.shake2-=dt;yaw+=Math.sin(time*8)*.2}m.lookYaw+=(yaw-m.lookYaw)*Math.min(1,dt*6);if(G.think)gx=Math.sin(time*2.5)>0?.8:-.8;m.gz=[gx,gy];m.lookPitch=(G.man==='side'&&G.to[3]?.35:.02)+(G.think?.1:0);
   let bl=time%(G.role==='killer'?9:3.4)<.13;if(G.blink>0){G.blink-=dt;bl=(G.blink>.95&&G.blink<1.2)||(G.blink>.4&&G.blink<.65)}m.lid+=((bl?1:G.role==='tenant'?.16:0)-m.lid)*Math.min(1,dt*30);
   if(G.mouth>0)G.mouth-=dt;m.jaw=G.mouth>0?Math.max(0,Math.sin(time*15)*.6+Math.sin(time*9.3)*.5):0;m.update(dt);
   if(G.man==='up'){m.relax('L');if(j){m.B('handL').rotateX(Math.sin(time*41)*j*14)}const r=G.reach,p=ease(clamp(r/.42,0,1)),f=ease(clamp((r-.46)/.32,0,1)),A1=m.loc(-.4,.98,-.18),A2=m.loc(-.24,1.0,.02),A3=m.loc(-.1,1.3,.36),t=A1.lerp(A2,p).lerp(A3,f);t.y+=Math.sin(time*43)*j;
    const at_=V3(P.x,cam.position.y-.15,P.z);phone.visible=G.role==='tenant'&&f>.05;manGun.visible=G.role==='killer'&&f>.05;
    if(G.role==='killer'&&f>.05){const q=m.loc(-.06,mix(1.05,1.42,f),mix(.2,.46,f));manGun.position.copy(q);manGun.lookAt(q.clone().multiplyScalar(2).sub(at_));manGun.rotateX(-(1-f)*.9);m.grip(manGun,.3,false)}
    else{const hf=G.role==='hostage'&&f>.3?m.dirL(-1,.12,-.35):m.dirL(mix(.1,.15,f),mix(-1,.95,f),mix(.15,.3,f)),ht=G.role==='hostage'&&f>.3?m.dirL(0,1,.1):m.dirL(mix(.2,.95,f),.05,mix(1,.2,f));m.arm('R',t,m.dirL(-.6,-.5,-1),hf,ht);m.fingers('R',mix(.45,.8,f),G.role==='hostage'&&f>.3?0:undefined);if(phone.visible){const h=m.wp('handR');phone.position.copy(h).add(m.dirL(.015,.115,.045));phone.lookAt(at_)}}}
   else{phone.visible=manGun.visible=false;if(G.to[3]&&m.crouch>.2){for(const s of [1,-1]){const S_=s>0?'L':'R';m.arm(S_,m.loc(s*.1,1.12-m.crouch*.3,.2),m.dirL(s,-.6,-.2),m.dirL(-s*.35,1,.1),m.dirL(-s,.1,-.4));m.fingers(S_,.5)}}else{m.relax('L');m.relax('R')}}}}
 const c=cast.cop;if(c.g.visible){c.lookPitch+=((G.stare?-.02:.4)-c.lookPitch)*Math.min(1,dt*9);c.update(dt);const t=G.knockA?(G.knockA+=dt)-1:0,h=t>0&&t<1?Math.abs(Math.sin(t*9.8))*.07:0;c.arm('R',c.loc(-.16,1.46,.42+h),c.dirL(-.7,-1,0),c.dirL(.1,1,.35),c.dirL(.9,-.05,0));c.fingers('R',.95);c.arm('L',c.loc(.27,1.45,.3),c.dirL(.7,-1,0),c.dirL(-.1,.3,1),c.dirL(-.3,1,0));c.fingers('L',.8)}
}
let prev=performance.now(),acc=0,cnt=0;
function frame(now){const raw=(now-prev)/1000,dt=Math.min(.05,raw);prev=now;step(dt);draw();
 if(raw<.2&&!window.__fast){acc+=raw;if(++cnt>=50){const a=acc/cnt;acc=cnt=0;if(a>.027&&resK>.5){resK=Math.max(.5,resK*.84);size()}else if(a<.0145&&resK<1&&!G.fight){resK=Math.min(1,resK*1.06);size()}}}
 if(!window.__stop)requestAnimationFrame(frame)}
const sens=$('sens');try{sens.value=localStorage.getItem('4c-sens')||10}catch(e){}sens.oninput=()=>{look=sens.value*.00022;try{localStorage.setItem('4c-sens',sens.value)}catch(e){}};sens.oninput();
const begin=()=>{initAudio();$('start').hidden=$('end').hidden=true;$('hud').hidden=false;$('dot').hidden=false;document.activeElement.blur();lock();play()};$('go').onclick=$('again').onclick=begin;
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.c.suspend():A.c.resume()});
(async()=>{try{prog();peopleInit(await getPeople());buildCast();await texReady;fresh();P.x=1.0;P.z=1.8;P.yaw=-1.02;lightDir.set(.85,0,-.52);size();
 // прогреть шейдеры, чтобы не дёргалось в игре
 for(const h of [cast.killer,pool[0],pool[1],cast.old,cast.cop])h.show(true);arms.show(true);step(.016);ren.compile(scene,cam);draw();for(const h of [cast.killer,pool[0],pool[1],cast.old,cast.cop])h.show(false);
 $('go').disabled=false;$('go').textContent='Step out of the elevator';prev=performance.now();requestAnimationFrame(frame)}catch(e){console.error(e);$('go').textContent='Loading failed. Reload the page'}})();
window.__g={get G(){return G},P,foes,allies,fire,toggleGun,exposed,hurtP,step,draw};
