# the exercises that Open Exercise Illustrations does not have: own renders of the mannequin on the studio background
import cv2,numpy as np,json,sys
from PIL import Image
root,studio=sys.argv[1:3];J=json.load(open('m.json'));W,H=640,480
sys.path.insert(0,root+'/tools/studio');import gen
bg=cv2.resize(gen.back(*gen.load(studio,'lateral-lunge','start')),(W,H)).astype('f4')
STILL={'tuckLever','lsitTuck','lsitOne'};HERO=dict(pseudoPush=0,legIn=1,wideRow=1,rotThrow=1)
for i in 'tuckLever lsitTuck lsitOne pseudoPush torsoTwist fingers rotThrow wideRow legIn'.split():
    I=[]
    for t in (0,1):
        if i in STILL and t:I.append(I[0]);continue
        m=np.array(Image.open(f'm-{i}-{t}.png').convert('RGBA'));a=m[...,3].astype('f4')/255;c=m[...,:3]
        (x,y),r=J[i+str(t)]['hc'],J[i+str(t)]['hr'];k=int(r/3.2)|1;s=cv2.medianBlur(c,max(5,k));s=cv2.GaussianBlur(s,(0,0),r/16)
        yy,xx=np.mgrid[:c.shape[0],:c.shape[1]];d=np.hypot(xx-x,yy-y)/r
        inner=cv2.erode((a>.9).astype('u1'),np.ones((5,5))).astype('f4');inner=cv2.GaussianBlur(inner,(0,0),2)*(d<1.05);q=c*(1-inner[...,None])+s*inner[...,None]
        g=q@np.float32([.3,.55,.15]);g=np.where(g>70,70+(g-70)*.86,g);I.append((np.dstack([g*.985,g*.99,g]).clip(0,255),a))
    b=[]
    for c,a in I:
        z=a>.3
        if i=='fingers':z=z.copy();z[int(np.where(z)[0].min()+(np.where(z)[0].max()-np.where(z)[0].min())*.52):]=0
        ys,xs=np.where(z);b.append([xs.min(),ys.min(),xs.max(),ys.max()])
    b=np.array(b);x0,y0,x1,y1=b[:,0].min(),b[:,1].min(),b[:,2].max(),b[:,3].max();s=min(W*.86/(x1-x0),H*.86/(y1-y0));cx,cy=(x0+x1)/2,(y0+y1)/2
    if i=='tuckLever':s*=1.45;cy=y0+H*.44/s
    M=np.float32([[s,0,W/2-cx*s],[0,s,H/2-cy*s]])
    for t,(c,a) in enumerate(I):
        fl=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC;A=np.clip(cv2.warpAffine(a,M,(W,H),flags=fl),0,1)[...,None];C=cv2.warpAffine((c*a[...,None]).astype('f4'),M,(W,H),flags=fl)
        Image.fromarray((C+bg*(1-A)).clip(0,255).astype('u1')).save(f'{root}/img/ex/{i}-{t}.webp',quality=82,method=6)
    t=HERO.get(i,0);c,a=I[t];x0,y0,x1,y1=b[t]
    if i=='tuckLever':y1=int(y0+H*.92/s)
    q=np.dstack([c,a*255])[y0:y1+1,x0:x1+1].astype('u1');k=min(420/q.shape[0],420/q.shape[1]);Image.fromarray(q).resize((round(q.shape[1]*k),round(q.shape[0]*k)),Image.LANCZOS).save(f'{root}/img/hero/{i}.webp',quality=82,method=6)
