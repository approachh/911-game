from mhp import *
import subprocess,os,base64,json,re
from PIL import Image,ImageFilter,ImageOps,ImageEnhance
OUT='/home/claude/game5/data/';os.makedirs(OUT,exist_ok=True);TX=D+'textures/'
BM,BA=load('base.pack');NV=BM['vertexCount'];V0=BA['positions'].reshape(-1,3).astype('f8')
BF=BA['faceVerts'].reshape(-1,4);BFU=BA['faceUVs'].reshape(-1,4);BUV=BA['uvs'].reshape(-1,2)
os.makedirs('tg',exist_ok=True)
def target(n):
    f='tg/'+n.replace('/','__')
    if not os.path.exists(f):
        r=subprocess.run(['git','-c','gc.auto=0','show','HEAD:makehuman/data/targets/'+n+'.target'],cwd='mh',capture_output=True)
        if r.returncode: raise SystemExit('no target '+n)
        open(f,'wb').write(r.stdout)
    d=np.zeros((NV,3))
    for l in open(f):
        if l[0] in '#\n': continue
        p=l.split();i=int(p[0])
        if i<NV: d[i]=[float(q) for q in p[1:4]]
    return d
def shape(sp):
    v=V0.copy()
    for n,w in sp.items(): v+=target(n)*w
    return v
def bmap(n):
    s=n[-2:] if n[-2:] in('.L','.R') else '';b=n[:-2] if s else n;S=s[1:]
    if b in('root','pelvis'):return 'pelvis'
    if b in('spine05','spine04'):return 'spine'
    if b in('spine03','spine02','spine01','breast'):return 'chest'
    if b.startswith('neck'):return 'neck'
    if b=='jaw' or b.startswith('tongue') or b in('special04','oris01','oris02') or (b in('oris06','oris07') and s):return 'jaw'
    if b=='eye':return 'eye'+S
    if b=='orbicularis03':return 'lid'+S
    if b in('clavicle','shoulder01'):return 'clav'+S
    if b.startswith('upperarm'):return 'uarm'+S
    if b.startswith('lowerarm'):return 'farm'+S
    if b=='wrist' or b.startswith('metacarpal'):return 'hand'+S
    m=re.match(r'finger(\d)-(\d)',b)
    if m:
        k={'1':'th','2':'in'}.get(m[1],'mi');return k+('1' if m[2]=='1' else '2')+S
    if b.startswith('upperleg'):return 'thigh'+S
    if b.startswith('lowerleg'):return 'shin'+S
    if b=='foot':return 'foot'+S
    if b.startswith('toe'):return 'toe'+S
    return 'head'
BONES=[('pelvis',None,'root'),('spine','pelvis','spine05'),('chest','spine','spine03'),('neck','chest','neck01'),('head','neck','head'),('jaw','head','jaw')]
for S in 'LR':
    BONES+=[('eye'+S,'head','eye.'+S),('lid'+S,'head','orbicularis03.'+S),('clav'+S,'chest','clavicle.'+S),('uarm'+S,'clav'+S,'upperarm01.'+S),('farm'+S,'uarm'+S,'lowerarm01.'+S),('hand'+S,'farm'+S,'wrist.'+S)]
    for k,f in(('th','1'),('in','2'),('mi','3')): BONES+=[(k+'1'+S,'hand'+S,f'finger{f}-1.{S}'),(k+'2'+S,k+'1'+S,f'finger{f}-2.{S}')]
    BONES+=[('thigh'+S,'pelvis','upperleg01.'+S),('shin'+S,'thigh'+S,'lowerleg01.'+S),('foot'+S,'shin'+S,'foot.'+S),('toe'+S,'foot'+S,'toe2-1.'+S)]
BI={b[0]:i for i,b in enumerate(BONES)}
bn=[b['name'] for b in BM['bones']];bt=np.array([BI[bmap(n)] for n in bn])
W0=np.zeros((NV,len(BONES)))
for i in range(NV):
    for k in range(BA['wOff'][i],BA['wOff'][i+1]): W0[i,bt[BA['wBone'][k]]]+=BA['wVal'][k]
W0/=np.maximum(W0.sum(1,keepdims=True),1e-9)
def joints(v):
    J=BM['joints'];g=lambda k:v[J[k]].mean(0)
    r=np.array([g(b[2]+'____head') for b in BONES])
    for S in 'LR': r[BI['lid'+S]]=g('eye.'+S+'____head')
    return r
def tail(v,n): return v[BM['joints'][n+'____tail']].mean(0)
parts=[]
blob=bytearray()
def put(a):
    global blob
    while len(blob)%4: blob+=b'\0'
    o=len(blob);blob+=a.tobytes();return [o,len(a.reshape(-1))]
def emit(name,pos,fv,fu,uv,w,y0,wn=None):
    # нормали по сваренным вершинам
    q=pos[fv];n=np.cross(q[:,2]-q[:,0],q[:,3]-q[:,1]);N=np.zeros_like(pos)
    for k in range(4): np.add.at(N,fv[:,k],n)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    pr=np.stack([fv.reshape(-1),fu.reshape(-1)],1).astype('i8');key=pr[:,0]*1000003+pr[:,1];_,ix,inv=np.unique(key,return_index=True,return_inverse=True)
    p=pos[pr[ix,0]].copy();p[:,1]-=y0;p*=.1;nn=N[pr[ix,0]];u=uv[pr[ix,1]];ww=w[pr[ix,0]]
    o=np.argsort(-ww,1)[:,:4];wv=np.take_along_axis(ww,o,1);wv/=wv.sum(1,keepdims=True);wq=np.round(wv*255).astype(int);wq[:,0]+=255-wq.sum(1)
    f=inv.reshape(-1,4);tri=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
    assert len(p)<65536
    lo=p.min(0);hi=p.max(0)
    parts.append(dict(name=name,lo=lo.tolist(),hi=hi.tolist(),p=put(np.round((p-lo)/(hi-lo+1e-9)*65535).astype('<u2')),n=put(np.round(nn*127).astype('i1')),u=put(np.round(np.clip(u,0,1)*65535).astype('<u2')),j=put(o.astype('u1')),w=put(np.clip(wq,0,255).astype('u1')),i=put(tri.astype('<u2'))))
    print(name,len(p),len(tri))
def proxy(f,v):
    m,a=load(f);r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3);s=np.array([abs(v[s[0]][k]-v[s[1]][k])/s[2] for k,s in enumerate(m['scale'])])
    p=(v[r]*w[...,None]).sum(1)+a['offsets'].reshape(-1,3)*s
    W=(W0[r]*np.abs(w)[...,None]).sum(1);W/=np.maximum(W.sum(1,keepdims=True),1e-9)
    return p,a['faceVerts'].reshape(-1,4),a['faceUVs'].reshape(-1,4),a['uvs'].reshape(-1,2),W,a['deleteVerts']
# атлас кожи: голова крупно, кисти и стопы, шея
AT=(1024,1200)
def atlasuv(fu):
    uv=BUV.copy();c=uv[fu].mean(1);x,y=c[:,0],1-c[:,1];new=np.zeros((len(fu)*4,2));reg=np.where((x>.635)&(y<.72),0,np.where(y>.865,1,2))
    q=uv[fu].copy();q[...,1]=1-q[...,1]
    for r,(x0,y0,x1,y1,X,Y,WW,H) in enumerate([(.63,.17,.995,.70,0,0,704,1022),(0,.865,.76,.985,0,1030,1024,166),(0,0,.65,.865,712,0,312,415)]):
        k=reg==r;q[k,:,0]=(X+(q[k,:,0]-x0)/(x1-x0)*WW)/AT[0];q[k,:,1]=(Y+(q[k,:,1]-y0)/(y1-y0)*H)/AT[1]
    q[...,1]=1-q[...,1];return q
def skin(src,name,f=None):
    im=Image.open(TX+src).convert('RGB');S=im.size[0];o=Image.new('RGB',AT,im.getpixel((10,10)))
    for(x0,y0,x1,y1,X,Y,WW,H) in [(.63,.17,.995,.70,0,0,704,1022),(0,.865,.76,.985,0,1030,1024,166),(0,0,.65,.865,712,0,312,415)]:
        o.paste(im.crop([int(x0*S),int(y0*S),int(x1*S),int(y1*S)]).resize((WW,H),Image.LANCZOS),(X,Y))
    if f:o=f(o)
    o.save(OUT+name+'.jpg',quality=84)
MALE={'macrodetails/universal-male-young-averagemuscle-averageweight':1,'macrodetails/height/male-young-averagemuscle-averageweight-maxheight':.18,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.5}
def race(**k): return {f'macrodetails/{r}-{g}':w for (r,g),w in k.items()} if 0 else None
C=json.load(open(D+'catalog.json'))
CHARS={}
def char(name,body,face,sk,outfit,shoes,hair,brow,sleevesOnly=False):
    v=shape({**body,**face});dele=np.zeros(NV,bool);J=joints(v);ps=[]
    outs=[]
    if outfit: outs.append((outfit,'proxies/outfit_'+outfit+'.pack'))
    if shoes: outs.append((shoes,'proxies/shoes_'+shoes+'.pack'))
    ymin=1e9;ex=[]
    for n,f in outs:
        P_=proxy(f,v);dele[P_[5]]=True;ex.append((n,P_));ymin=min(ymin,P_[0][:,1].min())
    k=~dele[BF].all(1);ymin=min(ymin,v[BF[k]].reshape(-1,3)[:,1].min())
    q=atlasuv(BFU);qi=np.arange(len(BF)*4).reshape(-1,4);uq,uinv=np.unique(np.round(q.reshape(-1,2),6),axis=0,return_inverse=True)
    emit(name+'_body',v,BF[k],uinv.reshape(-1,4)[k],uq,W0,ymin)
    for n,P_ in ex: emit(name+'_'+n,*P_[:5],ymin);ps.append([name+'_'+n,n])
    for n,f in(('eyes','proxies/eyes_low-poly.pack'),('hair','proxies/hair_'+str(hair)+'.pack'),('brow','proxies/eyebrows_'+brow+'.pack'),('lash','proxies/eyelashes_eyelashes01.pack')):
        if n=='hair' and not hair: continue
        P_=proxy(f,v);emit(name+'_'+n,*P_[:5],ymin);ps.append([name+'_'+n,n if n!='hair' else 'hair_'+hair])
    J[:,1]-=ymin
    tl={S:((tail(v,'finger3-3.'+S)-[0,ymin,0])*.1).tolist() for S in 'LR'}
    CHARS[name]=dict(parts=[[name+'_body','skin_'+sk]]+ps,joints=(J*.1).round(5).tolist(),tips=tl)
m='macrodetails/'
cau={m+'caucasian-male-young':1};afr={m+'african-male-young':1};asi={m+'asian-male-young':1}
old={m+'universal-male-old-averagemuscle-averageweight':.45,m+'universal-male-young-averagemuscle-averageweight':.55}
if __name__=='__main__':
    char('hale',{**MALE,**old},{m+'caucasian-male-young':.55,m+'caucasian-male-old':.45,'head/head-oval':.4,'head/head-age-incr':.35,'nose/nose-hump-incr':.5},'hale','male_casualsuit03','shoes02','short02','eyebrow001')
    char('hall',MALE,{**cau,'head/head-square':.5,'chin/chin-width-incr':.4,'nose/nose-point-down':.3,'head/head-fat-decr':.6},'hall','male_elegantsuit01','shoes02','short04','eyebrow002')
    char('gun1',MALE,{**afr,'head/head-square':.4,'head/head-fat-decr':.3},'gun1','male_elegantsuit01','shoes02',None,'eyebrow003')
    char('gun2',MALE,{**asi,'head/head-oval':.4,'chin/chin-width-incr':.2},'gun2','male_elegantsuit01','shoes02','short01','eyebrow002')
    char('cop',MALE,{**cau,'head/head-oval':.3,'chin/chin-width-incr':.6},'hall','male_casualsuit01','shoes02','short04','eyebrow001')
    F={m+'universal-female-old-averagemuscle-averageweight':1,m+'caucasian-female-old':1}
    char('neighbor',F,{'head/head-age-incr':.4},'old','mindfront_kimono','shoes02','bob01','eyebrow005')
    json.dump(dict(bones=[[b[0],BI[b[1]] if b[1] else -1] for b in BONES],chars=CHARS,parts=parts,bin=base64.b64encode(bytes(blob)).decode()),open(OUT+'people.json','w'),separators=(',',':'))
    print(len(blob),os.path.getsize(OUT+'people.json'))
    skin('skin_middleage_caucasian_male.jpg','skin_hale');skin('skin_young_caucasian_male2.jpg','skin_hall');skin('skin_middleage_african_male.jpg','skin_gun1');skin('skin_young_asian_male.jpg','skin_gun2');skin('skin_old_caucasian_female.jpg','skin_old')
    def tx(s,d,size=1024,f=None):
        im=Image.open(TX+s);im=im.convert('RGBA' if s.endswith('png') else 'RGB').resize((size,size),Image.LANCZOS)
        if f:im=f(im)
        if d.endswith('webp'):im.save(OUT+d,quality=82)
        else:im.convert('RGB').save(OUT+d,quality=82)
    dark=lambda b,s=.5:(lambda im:ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(s)).enhance(b))
    tx('outfit_male_casualsuit03.jpg','male_casualsuit03.jpg',1024,dark(.72,.55));tx('outfit_male_elegantsuit01.jpg','male_elegantsuit01.jpg',1024)
    def navy(im):
        g=ImageOps.autocontrast(im.convert('L'),cutoff=1);return ImageOps.colorize(g,(6,8,14),(40,47,68),mid=(16,20,34))
    tx('outfit_male_casualsuit01.jpg','male_casualsuit01.jpg',1024,navy);tx('outfit_mindfront_kimono.jpg','mindfront_kimono.jpg',1024,dark(.6,.45));tx('outfit_shoes02.jpg','shoes02.jpg',512)
    for n in('male_casualsuit03','male_casualsuit01','mindfront_kimono'): tx('outfit_'+n+'_normal.jpg',n+'_n.jpg',1024)
    for h in('short01','short02','short04','bob01'): tx('hair_'+h+'.png','hair_'+h+'.webp',512)
    for i in(1,2,3,5): tx(f'eyebrows_eyebrow00{i}.png',f'brow{i}.webp',256)
    tx('eyelashes_eyelashes01.png','lash.webp',256);tx('eyes_brown.png','eyes.jpg',512)
