import numpy as np,cv2
O='/home/claude/game5/data/';rng=np.random.default_rng(7)
def fbm(h,w,base=4,oct=6,p=.55):
    out=np.zeros((h,w),'f4');a=1;s=0
    for o in range(oct):
        n=base*2**o
        if n>min(h,w):break
        g=rng.random((n,n)).astype('f4');g=np.pad(g,((0,4),(0,4)),mode='wrap');k=cv2.resize(g,(int(w*(n+4)/n),int(h*(n+4)/n)),interpolation=cv2.INTER_CUBIC);y=int(h/n*1.5);x=int(w/n*1.5)
        out+=a*k[y:y+h,x:x+w];s+=a;a*=p
    return out/s
def norm(hm,st):
    hm=hm.astype('f4');dx=(np.roll(hm,-1,1)-np.roll(hm,1,1))*st;dy=(np.roll(hm,-1,0)-np.roll(hm,1,0))*st;l=np.sqrt(dx*dx+dy*dy+1)
    return np.stack([-dx/l,dy/l,1/l],-1)*.5+.5
def save(n,rgb,hm,st,rough=None,q=84):
    cv2.imwrite(O+n+'.jpg',np.clip(rgb[...,::-1]*255,0,255).astype('u1'),[1,q]);nn=norm(hm,st)
    cv2.imwrite(O+n+'_n.jpg',np.clip(nn[...,::-1]*255,0,255).astype('u1'),[1,82])
    if rough is not None:cv2.imwrite(O+n+'_r.jpg',np.clip(cv2.resize(rough,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)*255,0,255).astype('u1'),[1,80])
def C(*c):return np.array(c,'f4')/255
def lin(a,b,t):return a+(b-a)*t[...,None]
S=1024
# старые обои с дамасским узором
def damask(h,w,cw,ch):
    y,x=np.mgrid[0:h,0:w].astype('f4');out=np.zeros((h,w),'f4')
    for ox,oy in((0,0),(.5,.5)):
        u=((x/cw+ox)%1-.5)*2;v=((y/ch+oy)%1-.5)*2;r=np.sqrt((u*1.5)**2+(v*.95)**2);a=np.arctan2(v,u)
        petal=.52+.2*np.cos(a*6+np.pi)*np.cos(a*2)+.07*np.cos(a*12);f=1/(1+np.exp((r-petal)*28));f-=.75/(1+np.exp((np.abs(r-petal*.6)-.05)*40));stem=np.exp(-(u*13)**2)*(np.abs(v)<.95)*.6
        out=np.maximum(out,np.maximum(f,stem*(r>petal)))
    return np.clip(out,0,1)
def wallpaper(h,w,c1,c2,stainc,sc):
    p=damask(h,w,w/8,w/6);n=fbm(h,w,3,7);f=fbm(h,w,48,4,.7);x=np.mgrid[0:h,0:w][1];seam=np.exp(-((x%(w//2))-3.)**2/6)
    rgb=lin(C(*c1),C(*c2),p*.8+f*.25);st=np.clip((n-.5)*4.2,0,1)
    rgb=rgb*(1-.55*st[...,None]*(1-C(*stainc)));yy=np.linspace(0,1,h)[:,None]
    rgb*=(1-.35*np.exp(-yy*7)-.18*np.exp(-(1-yy)*5))[...,None];rgb*=(1-.4*seam)[...,None];rgb*=(.86+.28*f)[...,None]
    bub=np.clip((fbm(h,w,7,3)-.62)*6,0,1)
    return rgb,p*.35+f*.5+bub*1.2-seam*1.2,np.clip(.62+.25*f-.2*p+.15*st,0,1)
def wood(h,w,c1,c2,horiz=False,freq=9):
    a,b=(w,h) if horiz else (h,w)
    g=fbm(a,b,2,4);y,x=np.mgrid[0:a,0:b].astype('f4');warp=cv2.resize(fbm(a//8,b,8,4),(b,a));ring=np.sin((x/b*freq+g*2.6+warp*.8)*6.28)*.5+.5
    fib=cv2.blur(rng.random((a,b)).astype('f4'),(1,61));fib=(fib-fib.min())/(fib.max()-fib.min())
    t=np.clip(ring*.55+fib*.6-.1,0,1);rgb=lin(C(*c1),C(*c2),t)
    if horiz:rgb=rgb.transpose(1,0,2);t=t.T;fib=fib.T
    return rgb,t*.3+fib*.5
H=1384;rgb,hm,ro=wallpaper(H,S,(88,98,78),(122,128,98),(120,86,44),1)
# деревянная панель снизу
y0=int(H*.64);wd,wh=wood(H-y0,S,(38,22,13),(86,52,30));pan=np.zeros((H-y0,S),'f4');ph=H-y0
for i in range(3):
    a=int(i*S/3)+34;b=int((i+1)*S/3)-34;t0,b0=70,ph-86
    yy,xx=np.mgrid[0:ph,0:S];d=np.minimum(np.minimum(xx-a,b-xx),np.minimum(yy-t0,b0-yy)).astype('f4');pan+=np.where(d>0,-np.clip(d/7,0,1)*5+np.clip((d-26)/14,0,1)*5,0)
occ=cv2.GaussianBlur(pan,(0,0),7)-pan;wd*=np.clip(1-occ*.09,.55,1.15)[...,None]
yy=np.linspace(0,1,ph)[:,None];rail=np.exp(-((yy-.035)/.022)**2)*7;base=np.clip((yy-.9)*60,0,5);pan=pan+rail+base
wd*=(1-.45*np.clip((yy-.7)*3,0,1)*fbm(ph,S,5,5)*1.4)[...,None];wd*=(1-.5*np.exp(-((yy-.075)/.02)**2)-.4*np.exp(-((yy-.89)/.012)**2))[...,None]
rgb[y0:]=wd;hm=hm*1.3;hm[y0:]=pan*1.1+wh;ro[y0:]=.38+.3*fbm(ph,S,6,5)
rgb[y0-14:y0]*=np.linspace(1,.45,14)[:,None,None]
save('wallC',rgb,hm,1.5,ro)
rgb,hm,ro=wallpaper(H,S,(126,116,88),(146,128,92),(116,84,46),1);y0=int(H*.945);wd,wh=wood(H-y0,S,(70,58,44),(110,94,72),True,3);rgb[y0:]=wd*np.linspace(1.1,.7,H-y0)[:,None,None];rgb[y0-10:y0]*=np.linspace(1,.5,10)[:,None,None];hm[y0:]=6+wh;save('wallA',rgb,hm,1.4,ro)
# ковёр
y,x=np.mgrid[0:S,0:S].astype('f4');q=S/4;u=((x/q)%1-.5);v=((y/q)%1-.5);dia=np.abs(u)+np.abs(v);pt=(np.abs(dia-.42)<.035)*1.+(dia<.2)*1.+(np.abs(dia-.28)<.012)*1.
f=rng.random((S,S)).astype('f4');fb=cv2.GaussianBlur(f,(3,3),0);n=fbm(S,S,3,6);rgb=lin(C(66,22,20),C(120,84,48),np.clip(pt,0,1)*.75)*(.55+.8*fb)[...,None]*(1.15-.75*np.clip((n-.45)*3,0,1))[...,None];save('carpet',rgb,fb*2.2+pt*.3,1.1)
# паркет
rgb=np.zeros((S,S,3),'f4');hm=np.zeros((S,S),'f4');pw=S//8
for i in range(8):
    wd,wh=wood(S,pw,(74,46,26),(134,90,54),False,2.2);off=rng.integers(S);
    for s in range(2):
        a=(off+s*S//2)%S;idx=(np.arange(S//2)+a)%S;k=rng.uniform(.72,1.12);ww,hh=wood(S//2,pw,(74,46,26),(134,90,54),False,rng.uniform(1.5,3));ww=ww*k;d=np.minimum(np.arange(S//2),np.arange(S//2)[::-1]);ww[d<2]*=.3;hh[d<3]-=2.5;rgb[idx,i*pw:(i+1)*pw]=ww;hm[idx,i*pw:(i+1)*pw]=hh+rng.uniform(-.3,.3)
    rgb[:,i*pw:i*pw+3]*=.3;hm[:,i*pw:i*pw+3]-=2.5
n=fbm(S,S,3,7);rgb*=(1.12-.5*np.clip((n-.45)*3,0,1))[...,None];save('floor',rgb,hm,1.2,np.clip(.3+.55*n,0,1))
# потолок и штукатурка
n=fbm(S,S,2,7);f=fbm(S,S,64,3,.7);cr=np.abs(fbm(S,S,4,6)-.5);crack=np.exp(-(cr/.0045)**2)*np.clip((n-.42)*5,0,1);st=np.clip((fbm(S,S,2,5)-.55)*6,0,1);ring=np.exp(-((st-.5)/.16)**2)
rgb=lin(C(142,138,122),C(158,153,136),f);rgb=rgb*(1-.4*st[...,None]*(1-C(140,104,60)))*(1-.28*ring[...,None]*(1-C(110,76,40)))*(1-.6*crack)[...,None];save('ceil',rgb,f*1.3-crack*3,1.2)
# крашеное дерево двери
wd,wh=wood(S,S,(92,30,24),(112,42,32));n=fbm(S,S,4,7);chip=np.clip((fbm(S,S,10,6)-.74)*24,0,1);rgb=wd*(1.1-.45*np.clip((n-.45)*3,0,1))[...,None];rgb=lin(rgb,C(70,50,36)*np.ones((S,S,3),'f4'),chip);save('paint',rgb,wh*.9-chip*2,1.0,np.clip(.36+.4*n,0,1))
wd,wh=wood(S,S,(52,32,20),(98,64,40));save('wood',wd,wh,1.0,np.clip(.35+.3*fbm(S,S,4,5),0,1))
# ткань
f=rng.random((512,512)).astype('f4');y,x=np.mgrid[0:512,0:512];wv=(np.sin(x*np.pi/2)*np.sin(y*np.pi/2)*.5+.5);t=wv*.4+cv2.GaussianBlur(f,(0,0),1)*.8;save('cloth',np.repeat((.55+.5*t)[...,None],3,2),t*2+fbm(512,512,3,4)*9,1)
