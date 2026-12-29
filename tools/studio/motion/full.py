"""python3 full.py <images> <out>   between start and end of every exercise: 16 pictures <out>/<id>/00..15.png
<images>: folder with <id>-0.webp and <id>-1.webp (img/ex, better lossless from gen.py). Start next to r/models/rife-v4.6."""
import os,cv2
import ncnn,numpy as np,sys
from PIL import Image
net=ncnn.Net();net.opt.num_threads=2
class Warp(ncnn.Layer):
    def __init__(s):ncnn.Layer.__init__(s);s.one_blob_only=False
    def forward(s,b,t,o):
        im=np.array(b[0]);f=np.array(b[1]);c,h,w=im.shape
        import cv2
        y,x=np.mgrid[:h,:w].astype('f4')
        r=cv2.remap(im.transpose(1,2,0),x+f[0],y+f[1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if r.ndim==2:r=r[...,None]
        q=np.ascontiguousarray(r.transpose(2,0,1)).astype('f4').copy();M=ncnn.Mat(q);t[0].clone_from(M,o.blob_allocator);del M
        return 0
keep=[]
def mk():
    l=Warp();keep.append(l);return l
net.register_custom_layer('rife.Warp',mk,lambda l:None)
net.load_param('r/models/rife-v4.6/flownet.param');net.load_model('r/models/rife-v4.6/flownet.bin')
L=[l.split() for l in open('r/models/rife-v4.6/flownet.param')][2:]
W=[l for l in L if l[0]=='rife.Warp'][-2:];FL=[w[5] for w in W];SG=[l for l in L if l[0]=='Sigmoid'][0][5]
def flow(a,b,t,s):
    h,w=a.shape[:2];hh,ww=round(h*s),round(w*s);A,B=[cv2.resize(i,(ww,hh),interpolation=cv2.INTER_AREA) for i in(a,b)]
    H,Wd=(hh+63)//64*64,(ww+63)//64*64
    P=lambda i:np.ascontiguousarray(np.pad(i,((0,H-hh),(0,Wd-ww),(0,0)),mode='edge').transpose(2,0,1).astype('f4')/255)
    X,Y,T=P(A),P(B),np.full((1,H,Wd),t,'f4');e=net.create_extractor();e.set_light_mode(False);e.input('in0',ncnn.Mat(X));e.input('in1',ncnn.Mat(Y));e.input('in2',ncnn.Mat(T))
    r=[np.array(e.extract(n)[1]).copy() for n in FL+[SG]];up=lambda x:cv2.resize(x[:hh,:ww],(w,h),interpolation=cv2.INTER_CUBIC)
    f0=[up(c)*(w/ww) for c in r[1]];f1=[up(c)*(w/ww) for c in r[0]];return f0,f1,np.clip(up(r[2][0]),0,1)[...,None]
def warp(i,f):
    h,w=i.shape[:2];y,x=np.mgrid[:h,:w].astype('f4');return cv2.remap(i,x+f[0],y+f[1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4')
def mid2(a,b,t,s):f0,f1,m=flow(a,b,t,s);return np.clip(warp(a,f0)*m+warp(b,f1)*(1-m),0,255)
ONE='adductorMach ausRow backSquat ballCurl bandPull barCurl barDip bench boxSquat bulgarian cableCrunch cableRow calfOne calfPress calfRaise calfRaiseFloor calfSit chestPress chestRow chinUp closeBench crunch crunchMach declinePush dips farmer fingers frontSquat gluteBridge gobletSquat hipThrust inclinePush kneeRaise legPress overheadExt pecDeck pikePush pistol preacher proneT proneW pseudoPush pullUp pushUp pushdown rdl revCrunch ringRow scapPull scapPush smithSquat squat sumoSquat toeRaise torsoTwist wideRow rotThrow'.split()
HALF='closePush cableTwist catCow legCurl nordic legExtension legOut lyingCurl seatedKnee sideLunge stepUp'.split()
if __name__=='__main__':
    G,out=sys.argv[1:3];L=lambda i,k:np.array(Image.open(f'{G}/{i}-{k}.webp').convert('RGB'))
    for i,s in [(i,1) for i in ONE]+[(i,.5) for i in HALF]:
        a,b=L(i,0),L(i,1);os.makedirs(f'{out}/{i}',exist_ok=True)
        for k in range(16):Image.fromarray(mid2(a,b,(k+1)/17,s).round().astype('u1')).save(f'{out}/{i}/{k:02d}.png')
        print(i,flush=True)
