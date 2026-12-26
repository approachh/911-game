"""Builds the people of the 4th Precinct (MakeHuman data, CC0) into ../data/staff.json and their pictures.

Needs, in the folder given as the first argument: pk/ (the npm package ara3d-data 1.4.0, unpacked) and mh/ (a git clone
of makehumancommunity/makehuman, --filter=blob:none is enough). Then run simple/bake_people.py.
The builder itself is the one of the first people (build.py); only the cast, the uniforms and the sizes are new.
"""
import sys,pathlib,gzip,struct,json,numpy as np
from PIL import ImageDraw,ImageFont
HERE=pathlib.Path(__file__).resolve().parent
SRC=pathlib.Path(sys.argv[1]).resolve();D=str(SRC/'pk/package/assets')+'/'
os_cwd=__import__('os').chdir(SRC)
def load(f):
    b=gzip.decompress(open(D+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n
    T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Int16Array':'<i2','Uint16Array':'<u2','Int32Array':'<i4','Int8Array':'i1'}
    a={x['name']:np.frombuffer(b,T[x['type']],x['length'],o+x['offset']) for x in h['arrays']}
    return h['meta'],a
import subprocess,os,base64,json,re
from PIL import Image,ImageFilter,ImageOps,ImageEnhance
OUT=str(HERE.parent/'data')+'/';os.makedirs(OUT,exist_ok=True);TX=D+'textures/'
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
def macro(sex,race,age,weight='averageweight',muscle='averagemuscle',old=0.):
    r=race.split('+');k={}
    for a,w in(('young',1-old),('old',old)):
        if not w: continue
        k[f'{m}universal-{sex}-{a}-{muscle}-{weight}']=w
        for q in r: k[f'{m}{q}-{sex}-{a}']=w/len(r)
    return k
BOTH=lambda n,w:{'cheek/l-'+n:w,'cheek/r-'+n:w}
FONT=lambda s:ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf',s)
def picture(s,d,size,f=None,q=82):
    im=Image.open(TX+s);im=im.convert('RGBA' if s.endswith('png') else 'RGB').resize((size,size),Image.LANCZOS)
    if f:im=f(im)
    im.save(OUT+d,quality=q)
def tone(im,dark,mid,light): return ImageOps.colorize(ImageOps.autocontrast(im.convert('L'),cutoff=2),dark,light,mid=mid)
def flatten(im,box,blur=26):                                       # takes the print and the stripes off, keeps the folds
    g=im.convert('L').crop(box);b=g.filter(ImageFilter.GaussianBlur(blur));return b
def uniform(im,front,back,trousers,sleeves,turn,name):             # everything in 1024ths
    out=Image.new('RGB',im.size,(20,26,42))
    grey=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.2)),'f4');sat=np.asarray(im.convert('HSV'),'f4');orange=(sat[...,0]<40)&(sat[...,1]>90)|(sat[...,1]<60)
    base=np.median(grey[~orange]);grey[orange]=base
    x0,y0,x1,y1=front;f=grey[y0+30:y1-10,x0+25:x1-25];f[:]=np.asarray(Image.fromarray(f.astype('u1')).filter(ImageFilter.GaussianBlur(24)))      # no print on the chest
    k=np.clip((grey-base)/70,-.5,.7)[...,None];shirt=np.array([31,41,66],'f4')*(1+k*.9)
    a=shirt
    x0,y0,x1,y1=trousers;t=np.asarray(im.convert('L'),'f4')[y0:y1,x0:x1];a[y0:y1,x0:x1]=np.array([21,25,37],'f4')*(.75+t[...,None]/255*.7)
    out=Image.fromarray(np.clip(a,0,255).astype('u1'))
    # the front of the shirt is drawn upright and laid on
    x0,y0,x1,y1=front;w,h=(x1-x0,y1-y0) if not turn else (y1-y0,x1-x0)
    p=Image.new('RGBA',(w*2,h*2),(0,0,0,0));d=ImageDraw.Draw(p);W,H=w*2,h*2;c=W//2
    d.rectangle([c-14,int(H*.10),c+14,H],fill=(26,35,57,255));d.line([c-14,int(H*.10),c-14,H],fill=(14,19,32,255),width=3)
    for i in range(6): d.ellipse([c-5,int(H*(.2+i*.135))-5,c+5,int(H*(.2+i*.135))+5],fill=(118,124,136,255))
    for s in(-1,1):
        q=c+s*int(W*.235);y=int(H*.36);d.rounded_rectangle([q-48,y,q+48,y+110],8,outline=(15,20,34,255),width=3,fill=(28,37,60,255));d.polygon([(q-50,y),(q+50,y),(q+50,y+24),(q,y+38),(q-50,y+24)],fill=(35,46,73,255),outline=(15,20,34,255))
        d.polygon([(c+s*8,int(H*.1)),(c+s*88,int(H*.03)),(c+s*76,int(H*.17))],fill=(37,48,76,255),outline=(13,18,30,255))
    q=c+int(W*.235);y=int(H*.29);d.polygon([(q-22,y-26),(q,y-34),(q+22,y-26),(q+20,y+8),(q,y+28),(q-20,y+8)],fill=(196,166,84,255),outline=(92,74,30,255));d.ellipse([q-9,y-14,q+9,y+4],fill=(60,74,110,255))
    q=c-int(W*.235);d.rectangle([q-46,int(H*.315),q+46,int(H*.315)+20],fill=(196,166,84,255));d.text((q,int(H*.315)+10),name,font=FONT(18),fill=(24,20,10,255),anchor='mm')
    p=p.resize((w,h),Image.LANCZOS)
    if turn:p=p.rotate(turn,expand=True)
    out.paste(p,(x0,y0),p)
    d=ImageDraw.Draw(out)
    for x,y in sleeves:                                             # shoulder patches
        d.polygon([(x-24,y-26),(x+24,y-26),(x+24,y+8),(x,y+28),(x-24,y+8)],fill=(24,30,48),outline=(190,160,82));d.text((x,y-14),'POLICE',font=FONT(12),fill=(214,190,120),anchor='mm');d.ellipse([x-9,y-6,x+9,y+12],fill=(190,160,82))
    x0,y0,x1,y1=trousers
    d.rectangle([x0,y0,x1,y0+26],fill=(11,11,13))                    # the duty belt
    return out
if __name__=='__main__':
    char('park',{**macro('male','asian',0),m+'proportions/male-young-averagemuscle-averageweight-idealproportions':.4},{'head/head-round':.45,'nose/nose-scale-horiz-incr':.25,'head/head-fat-incr':.25},'park','male_casualsuit04','shoes04','short03','eyebrow003')
    char('osei',macro('male','african',0,'averageweight','averagemuscle',.5),{'head/head-rectangular':.5,'head/head-age-incr':.3,'chin/chin-width-incr':.3,'nose/nose-scale-horiz-incr':.4},'osei','toigo_male_double-breasted_suit','shoes02',None,'eyebrow002')
    char('diaz',{**macro('female','caucasian+african',0,'averageweight','averagemuscle',.3)},{'head/head-round':.3,'mouth/mouth-scale-horiz-incr':.2},'diaz','female_casualsuit01','shoes04','rehmanpolanski_hair_bun_brown','eyebrow007')
    char('nowak',macro('female','caucasian',0,'averageweight','averagemuscle',.08),{'head/head-diamond':.35,'chin/chin-width-decr':.2,'nose/nose-hump-incr':.25},'nowak','female_casualsuit01','shoes04','ponytail01','eyebrow009')
    char('drunk',macro('male','caucasian',0,'maxweight','averagemuscle',.75),{'head/head-fat-incr':.5,'head/head-age-incr':.7,'nose/nose-volume-incr':.6},'drunk','male_casualsuit05','shoes01','short02','eyebrow004')
    for n in CHARS:                                                  # both women wear the same cut with different names on it
        for p in CHARS[n]['parts']:
            if p[1]=='female_casualsuit01':p[1]='uniform_'+n
            if p[1]=='male_casualsuit04':p[1]='uniform_'+n
            if p[1].startswith('toigo_male'):p[1]='suit_osei'
            if p[1]=='male_casualsuit05':p[1]='vest_drunk'
    json.dump(dict(bones=[[b[0],BI[b[1]] if b[1] else -1] for b in BONES],chars=CHARS,parts=parts,bin=base64.b64encode(bytes(blob)).decode()),open(OUT+'staff.json','w'),separators=(',',':'))
    small=lambda im:im.resize((768,900),Image.LANCZOS)
    skin('skin_middleage_asian_male.jpg','skin_park',small);skin('skin_middleage_african_male.jpg','skin_osei',lambda im:small(ImageEnhance.Brightness(im).enhance(1.12)))
    skin('skin_middleage_caucasian_female.jpg','skin_nowak',small);skin('skin_old_caucasian_male.jpg','skin_drunk',lambda im:small(ImageEnhance.Color(im).enhance(1.25)))
    a=Image.open(TX+'skin_young_caucasian_female.jpg').convert('RGB');b=Image.open(TX+'skin_young_african_female.jpg').convert('RGB').resize(a.size);Image.blend(a,b,.38).save(TX+'mix_diaz.jpg',quality=95);skin('mix_diaz.jpg','skin_diaz',small)
    MF,MB,MT,MS=(382,45,560,408),(12,45,196,408),(0,430,820,1024),[(823,160),(823,320)]
    picture('outfit_male_casualsuit04.jpg','uniform_park.jpg',1024,lambda im:uniform(im,MF,MB,MT,MS,0,'PARK'))
    FF,FB,FT,FS=(532,52,994,428),(16,42,500,428),(10,440,800,1024),[(890,640),(890,790)]
    for n in('diaz','nowak'): picture('outfit_female_casualsuit01.jpg',f'uniform_{n}.jpg',1024,lambda im:uniform(im,FF,FB,FT,FS,-90,n.upper()))
    def calm(front):                                                 # nor in the folds
        def f(im):
            b=tuple(int(q*.75) for q in front);c=im.crop(b);im.paste(c.filter(ImageFilter.GaussianBlur(9)),b);return im
        return f
    picture('outfit_male_casualsuit04_normal.jpg','uniform_park_n.jpg',768,calm(MF));picture('outfit_female_casualsuit01_normal.jpg','uniform_f_n.jpg',768,calm(FF))
    picture('outfit_toigo_male_double-breasted_suit.jpg','suit_osei.jpg',1024,lambda im:ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.35)).enhance(.85))
    picture('outfit_male_casualsuit05.jpg','vest_drunk.jpg',1024,lambda im:ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.55)).enhance(.75))
    for h in('short03','ponytail01','rehmanpolanski_hair_bun_brown'): picture(f'hair_{h}.png',f'hair_{h}.webp',512)
    for h in('04','01'): picture(f'outfit_shoes{h}.jpg',f'shoes{h}.jpg',512,lambda im:ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.2)).enhance(.45))
    print(len(blob)//1024,'KB')
