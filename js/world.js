/* Этаж: коридор, лифт, квартира 4C, квартиры 4B и 4F */
const solid=[];// [x0,z0,x1,z1,высота]
const shootables=[];
function uvw(geo,x,y,z,s=1.2){const p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i)+x,b=p.getY(i)+y,c=p.getZ(i)+z;Math.abs(n.getY(i))>.5?u.setXY(i,a/s,c/s):u.setXY(i,(Math.abs(n.getX(i))>.5?c:a)/2,b/2.7)}}
function wall(x0,z0,x1,z1,m,face={},y0=0,y1=2.7,s){const x=(x0+x1)/2,y=(y0+y1)/2,z=(z0+z1)/2,g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);uvw(g,x,y,z,s);
 const o=new T.Mesh(g,['px','nx','py','ny','pz','nz'].map(k=>face[k]||m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);shootables.push(o);if(y0<1.5&&y1>.2)solid.push([x0,z0,x1,z1,y1]);return o}
// размер текстуры на предметах считается от реальных размеров
function scaleUV(g,k){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i));b>.6?u.setXY(i,p.getX(i)*k,p.getZ(i)*k):a>.6?u.setXY(i,p.getZ(i)*k,p.getY(i)*k):u.setXY(i,p.getX(i)*k,p.getY(i)*k)}}
function add(ge,m,x,y,z,par=scene,hit){const o=new T.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);if(hit||par===scene)shootables.push(o);return o}
const BC={};
function box(w,h,d,m,x,y,z,par,b=.006){const k=[w,h,d,b].join();let g=BC[k];if(!g){b=Math.min(b,w*.3,h*.3,d*.3);if(b>.002){const s=new T.Shape(),a=w/2-b,c=h/2-b;s.moveTo(-a,-c);s.lineTo(a,-c);s.lineTo(a,c);s.lineTo(-a,c);g=new T.ExtrudeGeometry(s,{depth:d-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1});g.translate(0,0,-(d-b*2)/2)}else g=new T.BoxGeometry(w,h,d);scaleUV(g,.8);BC[k]=g}return add(g,m,x,y,z,par)}
const cyl=(a,b,h,m,x,y,z,par,n=20)=>add(new T.CylinderGeometry(a,b,h,n),m,x,y,z,par);
const ball=(r,m,x,y,z,par)=>add(new T.SphereGeometry(r,18,12),m,x,y,z,par);
const lathe=(pts,m,x,y,z,par)=>add(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),28),m,x,y,z,par);
function plane(w,h,m,x,y,z,ry=0,par=scene){const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;par.add(o);return o}
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.g=g;return t}
const F=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const W={};// подвижные части
{const c=M.corr,a=M.apt;
 // коридор: x -9..9, z 0..2.4
 wall(-9,-.12,-1.75,0,a,{pz:c});wall(-.85,-.12,3.45,0,a,{pz:c});wall(4.55,-.12,9.12,0,a,{pz:c});wall(3.45,-.12,4.55,0,a,{pz:c},2.1,2.7);wall(-1.75,-.12,-.85,0,a,{pz:c},2.1,2.7);
 wall(-9,2.4,6.15,2.52,c);wall(7.05,2.4,9,2.52,c);wall(6.15,2.4,7.05,2.52,c,{},2.1,2.7);
 wall(-9.12,-.12,-9,.7,c);wall(-9.12,1.7,-9,2.52,c);wall(-9.12,.7,-9,1.7,c,{},2.1,2.7);wall(9,0,9.12,2.52,c);
 wall(-9,0,9,2.4,M.carpet,{},-.1,0,1.6);solid.pop();wall(-9,0,9,2.4,M.ceil,{},2.7,2.8,2.4);
 // квартира 4C
 wall(-.5,-4.2,9,0,M.floor,{},-.1,0,1.5);solid.pop();wall(-.5,-4.2,9,0,M.ceil,{},2.7,2.8,2.4);
 wall(3.18,-2.3,3.3,-.12,a);wall(3.18,-4.2,3.3,-3.2,a);wall(3.18,-3.2,3.3,-2.3,a,{},2.1,2.7);wall(5.1,-1.3,5.22,-.12,a);wall(5.1,-4.2,5.22,-2.4,a);wall(5.1,-2.4,5.22,-1.3,a,{},2.1,2.7);
 wall(-.62,-4.32,9.12,-4.2,a);wall(9,-4.2,9.12,-.12,a);wall(-.62,-4.2,-.5,-.12,a);
 // прихожая 4B и 4F, кабина лифта
 for(const [x0,x1,z0,z1] of [[-2.2,-.7,-1.7,-.12],[5.7,7.5,2.52,4.6]]){wall(x0,z0,x1,z1,M.floor,{},-.1,0,1.5);solid.pop();wall(x0,z0,x1,z1,M.ceil,{},2.7,2.8);wall(x0-.1,z0,x0,z1,a);wall(x1,z0,x1+.1,z1,a);z0<0?wall(x0,z0-.1,x1,z0,a):wall(x0,z1,x1,z1+.1,a)}
 wall(-10.9,.5,-9.12,1.9,M.steelD,{},-.1,0);solid.pop();wall(-10.9,.5,-9.12,1.9,M.steelD,{},2.35,2.45);wall(-11,.4,-10.9,2,M.wood);wall(-10.9,.4,-9.12,.5,M.wood);wall(-10.9,1.9,-9.12,2,M.wood)}
// косяки, плинтус, карниз
const jamb=(x,z,w,ax,m=M.wood)=>{const t=.085;if(ax==='x'){for(const s of [-1,1])for(const k of [-1,1])box(t,2.16,.03,m,x+s*(w/2+t/2-.012),1.08,z+k*.072);for(const k of [-1,1])box(w+t*2,t,.034,m,x,2.14,z+k*.073);for(const s of [-1,1])box(.02,2.1,.13,m,x+s*(w/2-.004),1.05,z)}
 else{for(const s of [-1,1])for(const k of [-1,1])box(.03,2.16,t,m,x+k*.072,1.08,z+s*(w/2+t/2-.012));for(const k of [-1,1])box(.034,t,w+t*2,m,x+k*.073,2.14,z);for(const s of [-1,1])box(.13,2.1,.02,m,x,1.05,z+s*(w/2-.004))}};
jamb(4,-.06,1.1,'x');jamb(-1.3,-.06,.9,'x');jamb(6.6,2.46,.9,'x');jamb(3.24,-2.75,.9,'z',M.woodL);jamb(5.16,-1.85,1.1,'z',M.woodL);
for(const z of [.02,2.38]){box(18,.07,.045,M.wood,0,2.665,z)}
// дверь: полотно с филёнками, петля в нуле
const labelT=(t,n)=>ctex(256,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#c9a65c');q.addColorStop(.5,'#8d6d31');q.addColorStop(1,'#b8954d');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#4a3512';g.lineWidth=4;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#1d1406';g.textAlign='center';g.font='800 76px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';g.fillText(t,128,n?74:90);if(n){g.font='600 28px "Golos Text",sans-serif';g.fillText(n,128,106)}});
function door(w,m,label,name){const g=new T.Group(),d=.045;scene.add(g);box(w,2.09,d,m,w/2,1.05,0,g,.004);
 for(const k of [-1,1]){for(const [y,h] of [[.52,.7],[1.5,.86]])for(const cx of [.28,.72]){const pw=w*.34;for(const s of [-1,1]){box(.022,h,.014,m,w*cx+s*pw/2,y,k*(d/2+.004),g,.005);box(pw+.022,.022,.014,m,w*cx,y+s*h/2,k*(d/2+.004),g,.005)}box(pw-.09,h-.09,.012,m,w*cx,y,k*(d/2+.002),g,.005)}
  box(.055,.2,.007,M.brass,w-.075,1.02,k*(d/2+.004),g,.002);const n=lathe([[0,0],[.012,0],[.011,.028],[.027,.036],[.031,.052],[.024,.066],[0,.07]],M.brass,w-.075,1.05,k*(d/2+.006),g);n.rotation.x=k*Math.PI/2;cyl(.017,.017,.012,M.brass,w-.075,1.2,k*(d/2+.005),g).rotation.x=Math.PI/2}
 if(label){const p=plane(.19,.095,std({map:labelT(label,name),metalness:.55,roughness:.4}),w/2,1.72,d/2+.0125,0,g);p.castShadow=false;cyl(.011,.011,.012,M.brass,w/2,1.56,d/2+.006,g).rotation.x=Math.PI/2;cyl(.006,.006,.014,M.black,w/2,1.56,d/2+.007,g).rotation.x=Math.PI/2}
 for(const y of [.25,1.05,1.85])cyl(.009,.009,.09,M.brass,0,y,d/2,g,10);return g}
const leaf=door(1.1,M.door,'4C','R. Hale');leaf.position.set(3.45,0,-.045);
const leafB=door(.9,M.wood,'4B');leafB.position.set(-1.75,0,-.045);
const leafF=door(.9,M.wood,'4F');leafF.position.set(7.05,0,2.445);leafF.rotation.y=Math.PI;
function neighbour(x,s,label){const z=s>0?.022:2.378,g=door(.9,M.wood,label);g.position.set(x-s*.45,0,z);if(s<0)g.rotation.y=Math.PI;const t=.085;for(const k of [-1,1])box(t,2.16,.04,M.wood,x+k*.49,1.08,z+s*.012);box(1.07,t,.044,M.wood,x,2.14,z+s*.012)}
neighbour(-5.5,1,'4A');neighbour(-3.2,-1,'4D');neighbour(1.4,-1,'4E');
{const g=new T.Group();leaf.add(g);const m=std({color:0xd9b596,roughness:.6});for(let i=0;i<14;i++){const s=box(.0025,rnd(.02,.075),.002,m,1.02+rnd(-.06,.05),1.03+rnd(-.12,.12),.024,g,0);s.rotation.z=rnd(-1.2,1.2)}W.scratch=g}
// лифт
W.liftL=box(.035,2.08,.5,M.steel,-9.05,1.04,.95);W.liftR=box(.035,2.08,.5,M.steel,-9.05,1.04,1.45);shootables.push(W.liftL,W.liftR);for(const z of [.66,1.74])box(.05,2.2,.09,M.steelD,-8.985,1.1,z);box(.05,.12,1.17,M.steelD,-8.985,2.17,1.2);box(.02,.2,.1,M.steel,-8.985,1.15,2.0);W.liftDot=cyl(.016,.016,.012,glow(0xc8372d,1.6),-8.97,1.18,2);W.liftDot.rotation.z=Math.PI/2;W.liftNum=plane(.16,.1,new T.MeshBasicMaterial({map:ctex(64,40,(g,w,h)=>{F(g,'#120505',0,0,w,h);g.fillStyle='#ff5a3c';g.font='bold 34px monospace';g.textAlign='center';g.fillText('4',32,31)}),fog:false}),-8.955,2.17,1.2,Math.PI/2);
box(1.5,.02,.7,glow(0xe9e4cc,1.5),-10,2.33,1.2).castShadow=false;box(.04,.05,1.3,M.steel,-10.86,.95,1.2);
// окна
const rainT=ctex(256,320,()=>{}),rainD=Array.from({length:70},()=>[rnd(256),rnd(320),rnd(.5,1.6)]);
function rain(t){const g=rainT.g,q=g.createLinearGradient(0,0,0,320);q.addColorStop(0,'#070d14');q.addColorStop(1,'#16232b');g.fillStyle=q;g.fillRect(0,0,256,320);for(const [x,y,r,c] of [[30,200,34,'90,74,40'],[88,150,26,'60,72,84'],[170,215,40,'98,72,34'],[222,130,22,'54,66,80'],[130,262,30,'80,40,32']]){const b=g.createRadialGradient(x,y,1,x,y,r);b.addColorStop(0,`rgba(${c},.75)`);b.addColorStop(.35,`rgba(${c},.32)`);b.addColorStop(1,`rgba(${c},0)`);g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2)}for(const [x,y,v] of rainD){const b=(y+t*70*v)%345-15;g.strokeStyle=`rgba(150,176,188,${.1+v*.14})`;g.lineWidth=v;g.beginPath();g.moveTo(x+Math.sin(b*.05+x)*1.5,b);g.lineTo(x+Math.sin((b+14*v)*.05+x)*1.5,b+14*v);g.stroke();g.fillStyle=`rgba(180,200,210,${.12+v*.12})`;g.beginPath();g.arc(x+Math.sin((b+14*v)*.05+x)*1.5,b+14*v,v*1.1,0,TAU);g.fill()}rainT.needsUpdate=true}
rain(0);const rainM=std({map:rainT,emissiveMap:rainT,emissive:0x8899aa,roughness:.06,metalness:.1});
function win(x,y,z,ry,cur){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);plane(1.1,1.3,rainM,0,0,.012,0,g);for(const k of [-.58,.58])box(.08,1.42,.07,M.white,k,0,.025,g);box(.035,1.3,.05,M.white,0,0,.02,g);for(const k of [-.68,.68])box(1.24,.08,.07,M.white,0,k,.025,g);box(1.1,.03,.045,M.white,0,.1,.02,g);box(1.36,.035,.2,M.white,0,-.73,.1,g);box(.02,.09,.03,M.brass,.03,-.05,.055,g);
 if(cur)for(const s of [-1,1]){const cg=new T.PlaneGeometry(.42,1.75,26,1),p=cg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*62)*.026);cg.computeVertexNormals();const o=add(cg,M.curtain,s*.72,-.1,.13,g)}if(cur)cyl(.012,.012,1.9,M.brass,0,.8,.13,g).rotation.z=Math.PI/2}
win(8.99,1.5,1.2,-Math.PI/2);win(7.4,1.66,-4.2,0,1);
// свет
W.L1=new T.PointLight(0xd9e2b4,1,9,1.7);W.L1.position.set(-6,2.35,1.2);W.L2=new T.PointLight(0xe6d6a0,.8,8,1.7);W.L2.position.set(1.6,2.35,1.2);W.ALM=new T.PointLight(0xff2a18,0,10,1.5);W.ALM.position.set(5.4,2.4,1.2);W.KL=new T.PointLight(0xffc27a,1.6,7,1.8);W.KL.position.set(7.2,1.72,-2.2);W.AUX=new T.PointLight(0xffffff,0,5,1.6);W.MZ=new T.PointLight(0xffc98a,0,13,1.3);scene.add(W.L1,W.L2,W.ALM,W.KL,W.AUX,W.MZ);
W.HEM=new T.HemisphereLight(0x5f7280,0x2a2018,.16);scene.add(W.HEM);
function lamp(x){const g=new T.Group();g.position.set(x,2.7,1.2);scene.add(g);const m=glow(0xf4efcf,2.6);box(1.24,.05,.2,M.white,0,-.025,0,g);for(const k of [-1,1])box(1.16,.026,.028,m,0,-.06,k*.05,g).castShadow=false;return m}
W.t1=lamp(-6);W.t2=lamp(1.6);W.alarm=glow(0xff2a18,.2);{box(.16,.05,.16,M.black,5.4,2.67,1.2);const b=ball(.055,W.alarm,5.4,2.62,1.2);b.castShadow=false}
box(.5,.17,.03,glow(0x1f7a3a,.35),8.96,2.36,1.2).rotation.y=Math.PI/2;
// коридор: мелочи
{const x=-7.6,z=2.36;box(.7,.5,.1,M.steelD,x,1.35,z);for(let i=0;i<4;i++)for(let j=0;j<2;j++){box(.155,.2,.012,M.steel,x-.255+i*.17,1.24+j*.23,z-.055);box(.07,.008,.006,M.black,x-.255+i*.17,1.29+j*.23,z-.063)}
 const e=(x,z)=>{cyl(.065,.065,.4,M.red,x,.55,z);ball(.065,M.red,x,.75,z).scale.y=.55;cyl(.018,.022,.07,M.black,x,.82,z);box(.03,.02,.11,M.black,x,.86,z+.02)};e(2.6,.1);
 const bag=(x,z,s)=>{const g=new T.IcosahedronGeometry(.24*s,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=1+Math.sin(a*31+b*17)*.05+Math.sin(c*27+b*23)*.06;p.setXYZ(i,a*n,b*n*(b>0?1.25:.85),c*n)}g.computeVertexNormals();add(g,std({color:0x101113,roughness:.28}),x,.2*s,z)};bag(-4.35,2.13,1);bag(-4.0,2.2,.8);bag(-4.2,1.95,.7);solid.push([-4.6,1.8,-3.8,2.4,.5]);
 for(const y of [2.5,2.57])cyl(.022,.022,18,M.steelD,0,y,2.33).rotation.z=Math.PI/2;
 for(let i=0;i<9;i++){const o=box(.05,.62,.1,M.white,7.75+i*.075,.42,2.31);o.castShadow=i%2===0}solid.push([7.7,2.2,8.4,2.4,.8]);
 const pap=std({color:0xb8b2a0,roughness:.9});for(const [x,z,r] of [[-3.6,.5,.4],[.6,1.9,1.2],[2.9,.35,2.3],[3.3,.3,.2],[-6.5,1.8,2.9]]){const o=plane(.21,.29,pap,x,.004,z);o.rotation.set(-Math.PI/2,0,r)}}
// кухня
{const x=7.2,z=-2.2;cyl(.004,.004,.72,M.black,x,2.34,z);const sh=lathe([[.03,.13],[.05,.13],[.12,.09],[.19,0],[.186,0],[.115,.084],[.03,.12]],std({color:0x5d2a24,roughness:.3,side:T.DoubleSide}),x,1.86,z);sh.castShadow=false;W.bulb=glow(0xffd79a,5);const b=ball(.032,W.bulb,x,1.87,z);b.castShadow=false;
 box(1.5,.04,.9,M.woodL,x,.76,z,scene,.012);box(1.36,.09,.76,M.wood,x,.7,z);for(const i of [-1,1])for(const j of [-1,1])cyl(.032,.022,.7,M.wood,x+i*.66,.35,z+j*.36);solid.push([6.45,-2.65,7.95,-1.75,.78])}
function chair(x,z,r){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r;scene.add(g);box(.42,.035,.42,M.woodL,0,.45,0,g,.012);for(const i of [-1,1]){cyl(.018,.013,.44,M.wood,i*.17,.22,.17,g);const l=cyl(.018,.014,.98,M.wood,i*.18,.49,-.18,g);l.rotation.x=-.06}for(const y of [.6,.72,.92])box(.36,y>.9?.08:.035,.016,M.wood,0,y,-.2,g);for(const i of [-1,1])box(.012,.02,.32,M.wood,i*.17,.18,0,g);return g}
const ch1=chair(6.25,-2.2,Math.PI/2);chair(8.2,-2.2,-Math.PI/2);
function plateAt(x,z){const g=new T.Group();g.position.set(x,.782,z);scene.add(g);lathe([[0,.004],[.07,.004],[.085,.008],[.135,.02],[.138,.024],[.086,.013],[.07,.009],[0,.009]],M.china,0,0,0,g);const me=add(new T.IcosahedronGeometry(.045,2),std({color:0x5a2c18,roughness:.45}),-.025,.022,.01,g);me.scale.set(1.2,.4,.8);for(let i=0;i<9;i++)ball(.0085,std({color:0x56702c,roughness:.5}),.04+rnd(-.022,.022),.016,.02+rnd(-.03,.03),g);const p=ball(.03,std({color:0xc9b98a,roughness:.8}),.02,.02,-.045,g);p.scale.y=.5;box(.012,.002,.18,M.steel,.17,.002,0,g,0);box(.016,.002,.17,M.steel,-.17,.002,0,g,0);lathe([[0,0],[.03,.002],[.034,.09],[.032,.09],[.028,.006],[0,.005]],std({color:0xcfdcdc,roughness:.05,transparent:true,opacity:.28}),.13,0,-.13,g);return g}
plateAt(6.72,-2.2);plateAt(7.68,-2.2);const plate3=plateAt(7.2,-2.47);
{box(.3,.014,.21,M.black,7.2,.79,-2,scene,.003);const t=ctex(512,384,(g,w,h)=>{F(g,'#d8d0b6',0,0,w,h);const q=g.createLinearGradient(200,0,312,0);q.addColorStop(0,'#0000');q.addColorStop(.5,'#3a2f1c99');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(200,0,112,h);g.strokeStyle='#7c8aa055';for(let y=40;y<h;y+=22){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.fillStyle='#23263a';g.font='20px "Marck Script",cursive';['December 14.','In a week, on the 21st,','at 03:07, a cop will come.','Badge 3107.','He will knock three times.'].forEach((l,i)=>g.fillText(l,24,58+i*44))});const p=plane(.284,.196,std({map:t,color:0x9a9a9a,roughness:.9}),7.2,.7985,-2);p.rotation.x=-Math.PI/2}
{const c=M.cab;box(3.3,.8,.58,c,7.2,.47,-3.9);box(3.3,.08,.5,M.black,7.2,.04,-3.93);box(3.4,.04,.64,std({color:0x8b8578,roughness:.25}),7.2,.89,-3.88,scene,.01);for(let i=0;i<5;i++){const x=5.88+i*.66;box(.62,.56,.018,c,x,.38,-3.6);box(.5,.44,.01,c,x,.38,-3.59);box(.62,.14,.018,c,x,.76,-3.6);for(const y of [.6,.76]){const h=cyl(.005,.005,.1,M.brass,x,y,-3.57);h.rotation.z=Math.PI/2}}solid.push([5.5,-4.2,8.9,-3.55,.92]);
 const til=ctex(256,256,(g,w,h)=>{F(g,'#8f8b7d',0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const s=200+rnd(-14,14);F(g,`rgb(${s},${s-4|0},${s-20|0})`,i*64+2,j*64+2,60,60)}});til.wrapS=til.wrapT=T.RepeatWrapping;til.repeat.set(7,1.1);const b=plane(3.4,.5,std({map:til,roughness:.18}),7.2,1.16,-4.195);
 box(.5,.012,.36,M.steelD,7.4,.912,-3.9);box(.4,.01,.27,M.black,7.4,.914,-3.88);cyl(.012,.012,.22,M.steel,7.4,1.02,-4.1);const n=add(new T.TorusGeometry(.055,.011,8,16,Math.PI),M.steel,7.4,1.13,-4.045);n.rotation.y=Math.PI/2;
 for(const x of [5.75,8.55]){box(.6,.62,.34,c,x,1.95,-4.02);box(.52,.54,.014,c,x,1.95,-3.845)}
 box(.56,.02,.5,M.black,6.2,.92,-3.88);for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])add(new T.TorusGeometry(.075,.007,6,20),M.steelD,6.2+i*.13,.934,-3.88+j*.11).rotation.x=Math.PI/2;lathe([[0,0],[.1,0],[.108,.02],[.1,.1],[.06,.135],[.02,.145],[.018,.165],[0,.17]],std({color:0x7b2420,roughness:.2,metalness:.3}),6.07,.945,-3.99);const kh=add(new T.TorusGeometry(.075,.008,8,18,Math.PI),M.black,6.07,1.07,-3.99);cyl(.012,.02,.09,M.steel,6.17,1.03,-3.99).rotation.z=-.9;
 lathe([[0,0],[.1,0],[.105,.01],[.105,.11],[.112,.115],[.1,.115],[.1,.01],[0,.008]],M.steel,6.33,.945,-3.77);const ph=cyl(.01,.012,.18,M.black,6.5,1.04,-3.72);ph.rotation.z=Math.PI/2;ph.rotation.y=-.3;for(let i=0;i<3;i++)lathe([[0,0],[.032,0],[.04,.085],[.036,.085],[.029,.006],[0,.006]],M.china,8.15+i*.13,.91,-3.98+(i%2)*.08);box(.12,.2,.09,M.woodL,8.65,1.01,-4);for(let i=0;i<4;i++)box(.016,.09,.022,M.black,8.61+i*.027,1.14,-4,scene,.002)}
{const m=std({color:0xc6c5b6,roughness:.28});box(.66,1.72,.62,m,8.62,.9,-.48,scene,.02);const d=new T.Group();d.position.set(8.28,0,-.79);scene.add(d);box(.05,1.68,.61,m,-.028,.9,.31,d,.018);box(.022,.34,.03,M.steel,-.066,1.15,.54,d);W.fdoor=d;W.fin=glow(0xdfe8dc,1);const p=box(.004,1.5,.54,W.fin,8.286,.95,-.48,scene,0);p.castShadow=false;const w=std({color:0xaeb4b2,roughness:.25});for(let i=0;i<7;i++)box(.03,.06,.15,w,8.268,.36+(i%4)*.36,-.62+(i>3)*.26);solid.push([8.25,-.82,9,-.12,1.8])}
const photoT=ctex(192,240,()=>{});
function photo(ch){const g=photoT.g,e=(c,x,y,r,s)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,s||r,0,0,TAU);g.fill()};F(g,'#b7ae92',0,0,192,240);const q=g.createLinearGradient(0,16,0,224);q.addColorStop(0,'#8c8168');q.addColorStop(1,'#54493a');g.fillStyle=q;g.fillRect(16,16,160,208);g.save();g.beginPath();g.rect(16,16,160,208);g.clip();
 if(ch){e('#121a28',96,214,66,78);e('#0b0c0e',96,96,28,36);F(g,'#121a28',60,50,72,22);e('#0b111c',96,72,44,9);e('#a68c3c',116,166,8,10)}else{e('#4e3a30',62,214,48,66);e('#a37f66',62,96,23,30);e('#2b221c',62,78,25,17);e('#6b3230',132,220,44,62);e('#2c201a',132,104,29,38);e('#ab866c',132,108,20,26)}g.restore();dirtC(g,192,240);photoT.needsUpdate=true}
function dirtC(g,w,h){for(let i=0;i<260;i++){g.fillStyle=`rgba(${Math.random()<.5?'30,22,10':'240,230,200'},${rnd(.1)})`;const s=rnd(1,3);g.fillRect(rnd(w),rnd(h),s,s)}}
photo(0);for(const [w,h,y,z] of [[.035,.05,1.24,0],[.035,.05,1.86,0]])box(w,h,.56,M.wood,8.98,y,-2.2);for(const s of [-1,1])box(.035,.66,.05,M.wood,8.98,1.55,-2.2+s*.255);plane(.47,.6,std({map:photoT,roughness:.22}),8.985,1.55,-2.2,-Math.PI/2);
{const t=ctex(256,256,(g)=>{g.fillStyle='#d6cfb8';g.beginPath();g.arc(128,128,127,0,TAU);g.fill();g.fillStyle='#1d1810';g.font='600 26px "Golos Text",sans-serif';g.textAlign='center';for(let i=1;i<13;i++){const q=i*TAU/12;g.fillText(i,128+Math.sin(q)*98,137-Math.cos(q)*98)}g.strokeStyle='#15120d';g.lineCap='round';for(const [q,l,k] of [[(3+7/60)*TAU/12,56,9],[7*TAU/60,86,6]]){g.lineWidth=k;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.sin(q)*l,128-Math.cos(q)*l);g.stroke()}});const r=add(new T.TorusGeometry(.19,.022,10,40),M.wood,6.7,1.95,-.145);const f=add(new T.CircleGeometry(.185,40),std({map:t,roughness:.2}),6.7,1.95,-.14);f.rotation.y=Math.PI}
box(.012,.12,.075,M.white,5.235,1.25,-1.05);box(.01,.03,.016,M.white,5.245,1.25,-1.05);
// спальня
{box(1.5,.3,2,M.wood,.4,.2,-1.3);const pillow=(x)=>{const g=new T.SphereGeometry(.3,20,12);g.scale(1,.28,.62);add(g,M.sheet,x,.6,-.52)};box(1.46,.2,1.94,M.sheet,.4,.44,-1.3,scene,.05);const bg=new T.BoxGeometry(1.54,.07,1.4,40,2,40),p=bg.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>-.03)p.setY(i,p.getY(i)+Math.sin(p.getX(i)*9+p.getZ(i)*5)*.012+Math.sin(p.getZ(i)*17-p.getX(i)*6)*.008);bg.computeVertexNormals();add(bg,M.blanket,.4,.565,-1.65);box(1.5,.36,.02,M.blanket,.4,.4,-2.35);pillow(.04);pillow(.76);box(1.6,1.05,.07,M.wood,.4,.55,-.2,scene,.02);solid.push([-.4,-2.36,1.2,-.12,.6]);
 box(1.5,2.1,.55,M.wood,.6,1.05,-3.9);for(const s of [-1,1]){box(.71,1.95,.02,M.woodL,.6+s*.363,1.06,-3.62);box(.55,.8,.012,M.wood,.6+s*.363,1.5,-3.608);box(.55,.8,.012,M.wood,.6+s*.363,.6,-3.608);ball(.018,M.brass,.6+s*.05,1.05,-3.59)}solid.push([-.2,-4.2,1.4,-3.6,2.1]);
 box(.5,.5,.4,M.wood,1.55,.25,-.36);box(.42,.17,.015,M.woodL,1.55,.38,-.57);ball(.014,M.brass,1.55,.38,-.59);lathe([[0,0],[.07,0],[.075,.012],[.02,.03],[.028,.1],[.012,.17],[0,.17]],M.china,1.55,.5,-.33);lathe([[.07,.32],[.13,.16],[.127,.16],[.067,.32]],std({color:0xb8a27a,roughness:.9,side:T.DoubleSide}),1.55,.5,-.33);solid.push([1.3,-.6,1.8,-.12,.5]);
 const r=plane(1.7,1.1,pbr('carpet',{color:0x9fa6b0,roughness:1}),1.9,.005,-2.2);r.rotation.x=-Math.PI/2}
// форма на вешалке
const uni=new T.Group();uni.position.set(2.3,1.72,-4.1);scene.add(uni);
{const cl=(w0,w1,h,d,n)=>{const g=new T.CylinderGeometry(w0,w1,h,36,14,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+Math.sin(a*n+y*4)*.035*(.6-y/h);p.setXYZ(i,x*k,y,z*d*k)}g.computeVertexNormals();return g};const m=M.navy.clone();m.side=T.DoubleSide;add(cl(.2,.25,.66,.34,9),m,0,-.38,.03,uni);for(const s of [-1,1]){const a=add(cl(.075,.06,.6,.7,5),m,s*.27,-.36,.03,uni);a.rotation.z=s*.1;const sh=add(new T.SphereGeometry(.13,16,10),m,s*.14,-.08,.03,uni);sh.scale.set(1.15,.5,.6)}
 add(cl(.17,.15,.8,.35,7),std({color:0x10141f,roughness:.95,side:T.DoubleSide}),0,-1.05,.02,uni);const s=new T.Shape();for(let i=0;i<14;i++){const a=i*TAU/14,r=i%2?.034:.024;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}add(new T.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false}),M.brass,.1,-.24,.108,uni);const pl=plane(.09,.022,std({map:ctex(128,32,(g,w,h)=>{F(g,'#b8954d',0,0,w,h);g.fillStyle='#1b1204';g.font='bold 26px sans-serif';g.textAlign='center';g.fillText('3107',64,26)}),metalness:.4,roughness:.4}),-.1,-.22,.118,0,uni);for(let i=0;i<5;i++)ball(.006,M.brass,0,-.18-i*.1,.112,uni);const h=add(new T.TorusGeometry(.022,.003,6,16,4.4),M.steel,0,.05,.03,uni)}
// прихожая
box(.9,.05,.03,M.wood,4.2,1.72,-4.18);for(const [x,m] of [[4,M.coat],[4.42,M.coat2]]){const g=new T.CylinderGeometry(.1,.23,.95,28,10,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i));const k=1+Math.sin(a*7)*.09;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.42)}g.computeVertexNormals();const mm=m.clone();mm.side=T.DoubleSide;add(g,mm,x,1.2,-4.08)}
for(const [x,c] of [[3.75,0x1a1512],[3.98,0x1a1512]]){const s=box(.09,.08,.27,std({color:c,roughness:.35}),x,.05,-4.02,scene,.03)}
// коврик у двери
const matT=ctex(512,300,()=>{});const rug=new T.Mesh(new T.PlaneGeometry(1,.6),std({map:matT,normalMap:tex('cloth_n.jpg',0,1),roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(4,.008,.42);rug.receiveShadow=true;scene.add(rug);
function drawMat(role){const g=matT.g;F(g,'#4d4532',0,0,512,300);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'20,16,8':'150,136,100'},.18)`;g.fillRect(rnd(512),rnd(300),2,5)}g.strokeStyle='#231d12';g.lineWidth=10;g.strokeRect(22,22,468,256);
 const f=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle='rgba(12,11,8,.8)';g.beginPath();g.ellipse(0,0,24,44,0,0,TAU);g.fill();g.beginPath();g.ellipse(0,66,18,21,0,0,TAU);g.fill();g.restore()};if(role!=='tenant'){f(140,105,-.1);f(216,136,.1)}if(role==='hostage'){f(330,100,.12);f(400,146,.2)}matT.needsUpdate=true}
W.under=plane(1.06,.02,glow(0xffd68a,1.4),4,.012,.004);W.uS=box(.09,.03,.004,glow(0),3.95,.012,.007);W.uS2=box(.09,.03,.004,glow(0),4.15,.012,.007);
// стены, которые останавливают пули и взгляд
function los(ax,ay,az,bx,by,bz){for(const [x0,z0,x1,z1,h] of solid){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;let ok=true;for(const [o,d,l,u] of [[ax,dx,x0,x1],[az,dz,z0,z1]]){if(Math.abs(d)<1e-6){if(o<l||o>u){ok=false;break}}else{let a=(l-o)/d,b=(u-o)/d;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1){ok=false;break}}}if(!ok)continue;const ya=ay+(by-ay)*t0,yb=ay+(by-ay)*t1;if(Math.min(ya,yb)<h)return false}return true}
// слить неподвижное в несколько больших сеток, чтобы видеокарте было легче
function mergeStatic(root,skip=new Set()){
 const by=new Map(),gone=[];root.updateMatrixWorld(true);const inv=root===scene?new T.Matrix4():root.matrixWorld.clone().invert();
 const visit=o=>{for(const c of o.children){if(skip.has(c)||c.isBone||c.isSkinnedMesh||c.isLight||c.isCamera)continue;visit(c);if(!c.isMesh||c.children.length)continue;
  let g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();const m4=inv.clone().multiply(c.matrixWorld);g.applyMatrix4(m4);const mats=Array.isArray(c.material)?c.material:null,gr=mats?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}];
  for(const q of gr){const m=mats?mats[q.materialIndex]:c.material,k=m.uuid+(c.castShadow?1:0);if(!by.has(k))by.set(k,{m,cs:c.castShadow,l:[]});by.get(k).l.push([g,q.start,q.count])}gone.push(c)}};visit(root);
 for(const c of gone)c.parent.remove(c);const out=[];
 for(const {m,cs,l} of by.values()){let n=0;for(const q of l)n+=q[2];const P=new Float32Array(n*3),N=new Float32Array(n*3),Uv=new Float32Array(n*2);let o=0;for(const [g,s,c] of l){P.set(g.attributes.position.array.subarray(s*3,(s+c)*3),o*3);N.set(g.attributes.normal.array.subarray(s*3,(s+c)*3),o*3);Uv.set(g.attributes.uv.array.subarray(s*2,(s+c)*2),o*2);o+=c}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(Uv,2));const e=new T.Mesh(g,m);e.castShadow=cs;e.receiveShadow=true;root.add(e);out.push(e)}
 return out}
const moving=[leaf,leafB,leafF,uni,ch1,plate3,W.fdoor];
let hitList=[];
{for(const m of moving)mergeStatic(m,new Set([W.scratch]));const keep=new Set([...moving,W.liftL,W.liftR,W.liftDot,W.under,W.uS,W.uS2,rug,W.fin]);for(const w of [W.scratch])keep.add(w);hitList=[...mergeStatic(scene,keep),W.liftL,W.liftR,rug,leaf,leafB,leafF,ch1,plate3,W.fdoor,uni]}
