# makes img/ex/muscle-base.webp (front|back) and img/ex/muscle-masks.webp (18 muscles, 6x3 cells of front|back, alpha) from the renders
import cv2,numpy as np,sys
from PIL import Image
W,H=800,1400;out=sys.argv[1]
L=lambda i,s:np.array(Image.open(f'o-{i}{s}.png').convert('RGBA')).astype('f4')
base=[];x0,x1=150,650
for s in 'fb':
    b=L(0,s);a=b[...,3:]/255;g=(b[...,:3]@np.float32([.3,.55,.15]))[...,None]
    if s=='f':
        ys,xs=np.where(a[...,0]>.5);t=ys.min();cx=W/2;yy,xx=np.mgrid[:H,:W];m=np.exp(-np.maximum(0,((xx-cx)/46)**2+((yy-(t+105))/72)**2-.55)*3.2)[...,None]*a
        n=cv2.GaussianBlur(g*a,(0,0),17)[...,None]/np.maximum(cv2.GaussianBlur(a,(0,0),17)[...,None],.01);g=g*(1-m)+n*m
    if s=='f':  # chest without nipples: filled from the skin around them
        yy,xx=np.mgrid[:H,:W];hole=np.zeros((H,W),'f4')
        for nx in (329,470):hole=np.maximum(hole,np.exp(-np.maximum(0,((xx-nx)/19)**2+((yy-379)/18)**2-1)*2.2).astype('f4'))
        q=((1-hole)**2)[...,None]*a;f=cv2.GaussianBlur(g*q,(0,0),11)[...,None]/np.maximum(cv2.GaussianBlur(q.astype('f4'),(0,0),11)[...,None],1e-4);g=g*(1-hole[...,None])+f*hole[...,None]
    g=np.clip(g,0,255)/255;g=np.where(g>.25,.25+np.maximum(g-.25,0)**1.08*1.0,g)
    c=np.dstack([g*.985,g*.99,g*1.0])*255;base.append(np.dstack([np.clip(c,0,255),a*255]).astype('u1')[:,x0:x1])
B=np.hstack(base);print(B.shape,np.where(B[...,3]>100)[0].min(),np.where(B[...,3]>100)[0].max(),np.where(base[0][...,3]>100)[1].min(),np.where(base[0][...,3]>100)[1].max())
Image.fromarray(B).resize((720,1008),Image.LANCZOS).save(out+'/muscle-base.webp',quality=86,method=6)
cw,ch=240,336;S=np.zeros((ch*3,cw*6),'u1')
for i in range(1,19):
    r=[]
    for s in 'fb':
        b,z=L(0,s),L(i,s);dark=b[...,1]<70
        m=np.where(dark,(z[...,0]-b[...,0])/120,1-(z[...,1]+4)/(b[...,1]+4));m=np.clip((m-.06)*1.12,0,1)*(b[...,3]/255);r.append(m[:,x0:x1])
    m=cv2.GaussianBlur(np.hstack(r).astype('f4'),(0,0),3);m=cv2.resize(m,(cw,ch),interpolation=cv2.INTER_AREA);k=i-1;S[k//6*ch:k//6*ch+ch,k%6*cw:k%6*cw+cw]=np.clip(m*255,0,255)
Image.fromarray(np.dstack([np.full_like(S,255)]*3+[S])).save(out+'/muscle-masks.webp',quality=70,alpha_quality=80,method=6)
