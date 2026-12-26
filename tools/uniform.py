"""The patrol uniform every officer wears: a long-sleeved shirt with a collar and trousers, cut to any body, and one picture for the
men and one for the women. Used by build_staff.py. What hangs on it (badge, name, radio, camera, belt) is put on in the game:
Figure.equip in simple/people.js, so a new officer needs nothing here.

The picture is painted from the shape: for every point of the picture it is known where on the body it lies, so a pocket is drawn at
its place on the chest and the seams of the cut do not matter.
"""
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
SIZE=1024
SHIN=19                                                              # the number of the left shin among the joints; the foot follows
BELT=.35                                                             # the belt's middle over the pelvis joint, in decimetres (people.js: 0.035 m)
TROUSERS=lambda uv:uv*[.96,1.02]+[.043,.417]                         # hers move to where his are on the picture

def split(fv,n):                                                     # which loose piece each face belongs to
    par=list(range(n))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]];a=par[a]
        return a
    for q in fv:
        for k in q[1:]: par[f(k)]=f(q[0])
    return np.array([f(q[0]) for q in fv])
def parts(fv,p):                                                     # upper piece, lower piece
    c=split(fv,len(p));ids=sorted(np.unique(c),key=lambda i:-p[fv[c==i]].reshape(-1,3)[:,1].mean());return c==ids[0],c!=ids[0]

def cut(proxy,v,J,sex):
    """The clothes on body v, in the form proxy() returns."""
    hip=J[0][1]
    if sex=='male': p,fv,fu,uv,W,gone=proxy('proxies/outfit_male_casualsuit03.pack',v);up,low=parts(fv,p)
    else:
        a=proxy('proxies/outfit_female_elegantsuit01.pack',v);b=proxy('proxies/outfit_female_casualsuit01.pack',v)
        ua,_=parts(a[1],a[0]);_,lb=parts(b[1],b[0]);n,m=len(a[0]),len(a[3])
        p=np.concatenate([a[0],b[0]]);uv=np.concatenate([a[3],TROUSERS(b[3])]);W=np.concatenate([a[4],b[4]])
        fv=np.concatenate([a[1][ua],b[1][lb]+n]);fu=np.concatenate([a[2][ua],b[2][lb]+m]);up=np.arange(len(fv))<ua.sum();gone=np.union1d(a[5],b[5])
    p=p.copy();i=np.unique(fv[up]);y=p[i,1];mid=(p[i,2].max()+p[i,2].min())/2       # tucked in: the hem goes behind the belt
    k=np.clip((hip+BELT+.35-y)/.5,0,1)[:,None];q=p[i].copy();q[:,1]=np.maximum(y,hip+BELT-.18);q[:,[0,2]]=(q[:,[0,2]]-[0,mid])*(1-.035*k)+[0,mid];p[i]=q
    if sex=='female':                                                # her trousers are tight: room for the boots
        i=np.unique(fv[~up]);y=p[i,1]
        for side in(-1,1):
            knee,foot=J[SHIN],J[SHIN+1];w=(np.sign(p[i,0])==side)&(y<knee[1]);r=np.clip((y-foot[1])/(knee[1]-foot[1]),-.2,1);ax=side*(foot[0]+(knee[0]-foot[0])*r);az=foot[2]+(knee[2]-foot[2])*r;g=1+.26*np.clip((knee[1]-y)/2.2,0,1)*w
            p[i,0]=ax+(p[i,0]-ax)*np.where(w,g,1);p[i,2]=az+(p[i,2]-az)*np.where(w,g,1)
    return p,fv,fu,uv,W,gone

def lay(p,fv,fu,uv,up):                                              # for every point of the picture: where it is on the body, which way it faces, shirt or not
    n=np.zeros_like(p);q=p[fv];c=np.cross(q[:,2]-q[:,0],q[:,3]-q[:,1])
    for k in range(4): np.add.at(n,fv[:,k],c)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    P=np.zeros((SIZE,SIZE,3));N=np.zeros((SIZE,SIZE,3));M=np.zeros((SIZE,SIZE),'i1')
    for g,(a,b) in enumerate(zip(fv,fu)):
        for t in((0,1,2),(0,2,3)):
            x=uv[b[list(t)],0]*SIZE;y=(1-uv[b[list(t)],1])*SIZE;x0,x1,y0,y1=int(x.min()),int(x.max())+1,int(y.min()),int(y.max())+1
            D=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
            if abs(D)<1e-9: continue
            X,Y=np.meshgrid(np.arange(max(0,x0),min(SIZE,x1+1)),np.arange(max(0,y0),min(SIZE,y1+1)))
            u=((y[1]-y[2])*(X+.5-x[2])+(x[2]-x[1])*(Y+.5-y[2]))/D;w=((y[2]-y[0])*(X+.5-x[2])+(x[0]-x[2])*(Y+.5-y[2]))/D;r=1-u-w;k=(u>-.02)&(w>-.02)&(r>-.02)
            B=np.stack([u[k],w[k],r[k]],1);i=a[list(t)];P[Y[k],X[k]]=B@p[i];N[Y[k],X[k]]=B@n[i];M[Y[k],X[k]]=1 if up[g] else 2
    return P,N,M

def paint(cloth,J,B,sex,folds):
    """folds: a grey picture of the same cut, for wrinkles. J, B: joints and their numbers. Returns a picture."""
    p,fv,fu,uv=cloth[:4];up,_=parts(fv,p);P,N,M=lay(p,fv,fu,uv,up);x,y,z=P[...,0],P[...,1],P[...,2]
    hip,neck=J[B['pelvis']][1],J[B['neck']][1];tall=neck-hip;t=(y-hip)/tall;wide=1. if sex=='male' else .86
    rnd=np.random.default_rng(4);noise=np.asarray(Image.fromarray((rnd.random((SIZE,SIZE))*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)),'f4')/255-.5
    fold=np.sin(x*2.1+y*3.7+np.sin(z*3+y)*1.3)*np.sin(y*1.7-x*2.9+z*2.3)
    col=np.where((M==1)[...,None],np.array([29,38,64.]),np.array([20,25,39.]))
    col*=(1+.16*noise+.07*fold+np.clip(folds/255-.5,-.5,.5)*np.where(M==2,.55,0))[...,None]
    def mix(k,c,a=1.): 
        k=np.clip(k,0,1)[...,None]*a;col[:]=col*(1-k)+np.array(c,'f8')*k
    line=lambda d,w=.035:np.clip(1.5-np.abs(d)/w,0,1)
    dark,lite=(13,17,30),(44,55,86)
    front=(M==1)&(N[...,2]>.15)&(t>-.1);F=front.astype('f8')
    # placket and buttons
    s=np.abs(x)<.17;mix(F*s*(t<.98),(33,43,71),.8);mix(F*line(x-.17)*(t<.98),dark,.9);mix(F*line(x+.17,.02)*(t<.98),dark,.6)
    for k in range(6): mix(F*np.clip((.085-np.hypot(x,y-(hip+tall*(.16+.142*k))))/.02,0,1),(96,104,124))
    # chest pockets with a flap
    for side in(-1,1):
        cx,half,top,low=side*.92*wide,.5*wide,hip+tall*.70,hip+tall*.50;dx=np.abs(x-cx);inside=F*(dx<half)*(y<top)*(y>low)
        edge=np.minimum(half-dx,np.minimum(top-y,y-low));mix(inside*line(edge,.03),dark,.85)
        tip=top-.34-.13*(1-dx/half);flap=inside*(y>tip);mix(flap,(35,45,74),.9);mix(inside*line(y-tip,.03),dark,.95);mix(inside*line(dx,.02)*(y<tip),dark,.45)
        mix(F*np.clip((.05-np.hypot(x-cx,y-tip-.1))/.02,0,1),(96,104,124))
    # yoke over the back, two pressed creases, straps on the shoulders
    back=((M==1)&(N[...,2]<-.1)).astype('f8');mix(back*line(y-(hip+tall*.83),.03),dark,.8)
    for side in(-1,1): mix(back*line(x-side*.75*wide,.025)*(t<.82),dark,.45);mix(F*line(x-side*.92*wide,.02)*(t<.5),lite,.35)
    top=((M==1)&(N[...,1]>.45)).astype('f8');sx=np.abs(x);a,b=J[B['uarmL']][0]*.42,J[B['uarmL']][0]*1.02;zc=J[B['uarmL']][2]
    strap=top*(sx>a)*(sx<b);d=np.abs(z-zc);mix(strap*(d<.2),(35,45,74),.8);mix(strap*line(d-.2,.03),dark,.9);mix(top*np.clip((.05-np.hypot(sx-a-.12,z-zc))/.02,0,1),(96,104,124))
    # sleeves: a patch high on the outside, a cuff
    for S in 'LR':
        A,E,H=(J[B[n+S]] for n in('uarm','farm','hand'));out=np.array([np.sign(A[0])*.75,.66,0]);d=E-A;L=np.linalg.norm(d);d=d/L;q=P-A;along=q@d;mine=(M==1)&(np.sign(x)==np.sign(A[0]))&(along>.1)
        out=out-d*(out@d);out/=np.linalg.norm(out);side=(q@np.cross(d,out))*(1 if A[0]>0 else -1);face=mine&(N@out>.2)&(q@out>0)&(np.linalg.norm(q-along[...,None]*d,axis=2)<1.05)&(np.abs(x)>np.abs(A[0])*.96)
        art=patch();h,w=art.shape[:2];k=w/.86;px=np.round(side*k*(-1)+w/2).astype(int);py=np.round((along-.62)*k+0).astype(int);ok=face&(px>=0)&(px<w)&(py>=0)&(py<h)
        al=np.zeros(M.shape);al[ok]=art[py[ok],px[ok],3]/255.;c=np.zeros(P.shape);c[ok]=art[py[ok],px[ok],:3];col[:]=col*(1-al[...,None])+c*al[...,None]
        w2=H-E;l2=np.linalg.norm(w2);w2=w2/l2;reach=(P-E)@w2;arm=(M==1)&(np.sign(x)==np.sign(A[0]))&(np.linalg.norm((P-E)-reach[...,None]*w2,axis=2)<1.2)
        end=reach[arm&(reach>0)].max();mix(arm*(reach>end-.62),(33,43,71),.8);mix(arm*line(reach-end+.62,.035),dark,.9)
    # collar: the two pieces that lie apart on the picture
    U,V=np.meshgrid((np.arange(SIZE)+.5)/SIZE,1-(np.arange(SIZE)+.5)/SIZE)
    boxes=[(.04,.15,.49,.74),(.43,.48,.44,.71)] if sex=='male' else [(.78,.83,.68,.94),(.89,.99,.015,.262)]
    c=np.zeros(M.shape,bool)
    for u0,u1,v0,v1 in boxes: c|=(U>u0)&(U<u1)&(V>v0)&(V<v1)&(M==1)
    if sex=='female': c&=~((V<.262)&(x*0+np.abs(x)>1.4))
    mix(c.astype('f8'),(34,44,73),.85)
    # trousers: a seam and a fine stripe down the side, a pressed crease, pockets
    leg=(M==2).astype('f8');side=np.abs(N[...,0])*(np.abs(x)>.9);J2=J[B['thighL']];mix(leg*line(z-J2[2]-.05,.1)*(side>.55),(10,12,20),.9)
    kx=np.abs(x)-np.interp(y,[J[B['footL']][1],J[B['shinL']][1],J2[1]],[J[B['footL']][0],J[B['shinL']][0],J2[0]]);mix(leg*line(kx,.03)*(N[...,2]>.5)*(y<J2[1]-.6),lite,.35)
    mix(leg*(N[...,2]>0)*line(y-(J2[1]+.35)-(np.abs(x)-1.2)*(-1.1),.035)*(np.abs(x)>.75)*(np.abs(x)<1.6*wide),(9,11,18),.85)
    im=np.clip(col,0,255).astype('u1');im[M==0]=0
    # spread the colours over the edge of every piece, so that no seam shows
    have=M>0;im=im.astype('f4')
    for _ in range(10):
        acc=np.zeros_like(im);cnt=np.zeros(have.shape)
        for a,b in((0,1),(0,-1),(1,0),(-1,0)): h=np.roll(have,(a,b),(0,1));acc+=np.roll(im,(a,b),(0,1))*h[...,None];cnt+=h
        new=~have&(cnt>0);im[new]=acc[new]/cnt[new][:,None];have|=new
    im[~have]=(24,31,50)
    return Image.fromarray(im.astype('u1'))

def patch():                                                         # the shoulder patch, drawn large
    W,H=172,200;im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);f=lambda s:ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf',s)
    shape=lambda m:[(m,m+16),(W/2,m),(W-m,m+16),(W-m,H*.62),(W/2,H-m),(m,H*.62)]
    d.polygon(shape(4),fill=(172,146,82,255));d.polygon(shape(12),fill=(14,18,32,255))
    d.text((W/2,48),'POLICE',font=f(36),fill=(206,184,122,255),anchor='mm');d.text((W/2,156),'VESPER',font=f(19),fill=(206,184,122,255),anchor='mm')
    d.ellipse([W/2-30,76,W/2+30,136],outline=(206,184,122,255),width=5);d.polygon([(W/2,82),(W/2+8,102),(W/2+28,104),(W/2+12,116),(W/2+18,134),(W/2,123),(W/2-18,134),(W/2-12,116),(W/2-28,104),(W/2-8,102)],fill=(206,184,122,255))
    return np.asarray(im.resize((86,100),Image.LANCZOS))
