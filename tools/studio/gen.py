#!/usr/bin/env python3
"""Exercise pictures from Open Exercise Illustrations (CC0, github.com/hitmanrepo/open-exercise-illustrations).
python3 gen.py <folder images/ of that repo> <root of this repo> [id ...]   needs: rembg, onnxruntime, opencv, pillow
Writes img/ex/<id>-0.webp, -1.webp (start, end, 640x480) and img/hero/<id>.webp (cut out)."""
import os,sys,cv2,numpy as np
from PIL import Image
# id: (exercise, first frame, last frame, frame for the cut out picture)
def two(n,h='end'):return (n,'start','end',h)
def one(n,f='hold'):return (n,f,f,f)
MAP=dict(calfPress=two('leg-press-calf-raise'),smithSquat=two('smith-machine-squat'),splitSquat=one('reverse-lunge','end'),lyingCurl=two('leg-curl'),ballCurl=two('stability-ball-hamstring-curl'),cableCrunch=two('cable-crunch'),crunchMach=two('machine-abdominal-crunch'),cableTwist=two('horizontal-cable-twist'),chinUp=two('chin-up'),bandPull=two('assisted-pull-up'),dbBench=two('dumbbell-chest-press','end'),dbFly=two('dumbbell-fly'),pecDeck=two('pec-deck'),frontRaise=two('front-raises'),barCurl=two('ez-bar-curl'),preacher=two('preacher-curl'),closeBench=two('close-grip-bench-press','start'),calfSit=two('seated-calf-raise'),toeRaise=two('band-ankle-dorsiflexion'),sumoSquat=two('sumo-squat'),adductorMach=two('hip-adduction-machine','start'),abductorMach=two('hip-abduction-machine'),legOut=two('standing-cable-hip-abduction'),sideLeg=two('side-lying-leg-raise'),activeHang=one('dead-hang'),armCircle=two('arm-circles','start'),ausRow=two('inverted-row'),backExtension=two('back-extensions'),backSquat=two('squat'),barDip=two('dips'),bench=two('bench-press','start'),birdDog=two('bird-dog'),boxSquat=two('box-squat'),broad=two('broad-jump'),bulgarian=two('bulgarian-split-squat'),butterfly=one('butterfly-stretch'),cableRow=two('seated-cable-row'),calfOne=two('single-leg-calf-raise'),calfRaise=two('calf-raises'),calfRaiseFloor=two('calf-raises'),calfStretch=one('wall-calf-stretch'),catCow=two('cat-cow'),chestPass=one('medicine-ball-chest-pass','start'),chestPress=two('chest-press-machine'),chestRow=two('chest-supported-dumbbell-row'),chestStretch=one('doorway-chest-stretch'),childPose=one('childs-pose'),closePush=two('diamond-push-up','start'),cmj=two('jump-squat'),cobra=one('cobra-stretch'),crossArm=one('cross-body-shoulder-stretch'),crunch=two('crunches'),curl=two('biceps-curl'),deadBug=two('dead-bug'),deadlift=two('deadlift','start'),declinePush=two('decline-push-up','start'),deepSquat=one('squat-to-stand','end'),dipHold=one('dips','start'),dips=two('bench-dip'),farmer=two('farmers-walk'),farmerHold=one('farmers-walk','start'),figureFour=one('figure-four-stretch'),fly=two('dumbbell-fly'),frontSquat=two('front-squat'),gluteBridge=two('glute-bridge'),gobletSquat=two('goblet-squat'),hamStretch=one('standing-hamstring-stretch'),hammer=two('hammer-curls'),handstand=one('wall-handstand-hold'),handstandFree=one('wall-handstand-hold'),handstandShrug=one('wall-handstand-hold'),heelTap=one('dead-bug','start'),hipFlexor=one('kneeling-hip-flexor-stretch'),hipThrust=two('hip-thrusts'),hollow=one('hollow-body-hold'),inclineBench=two('incline-bench-press','start'),inclinePush=two('incline-push-up','start'),kneeLift=two('high-knees'),kneeRaise=two('hanging-knee-raise'),latStretch=one('overhead-lat-side-bend'),lateral=two('lateral-raises'),legCurl=two('seated-leg-curl'),legExtension=two('leg-extension'),legPress=two('leg-press'),legSwing=two('leg-swings','start'),lsit=one('l-sit'),lsitFull=one('l-sit'),lunge=two('reverse-lunge'),march=one('glute-bridge','start'),mobility=two('arm-circles'),muscleUp=two('muscle-up'),nordic=two('nordic-hamstring-curl'),oneArmRow=two('dumbbell-row'),overheadExt=two('overhead-triceps-extension'),pelvicTilt=one('glute-bridge','start'),pike=one('pike-push-up','start'),pikePush=two('pike-push-up','start'),pistol=two('pistol-squat'),plank=one('plank'),plankHigh=one('push-up','start'),pogo=two('jump-rope'),press=two('overhead-press'),proneT=two('prone-t-raise'),proneW=two('prone-w-raise'),pullUp=two('pull-up'),pulldown=two('lat-pulldown'),pushUp=two('push-up','start'),pushdown=two('tricep-pushdowns'),quadStretch=one('standing-quad-stretch'),rdl=two('romanian-deadlift'),rdlOne=two('single-leg-romanian-deadlift'),revCrunch=two('reverse-crunch'),reverseFly=two('rear-delt-fly'),ringRow=two('suspension-row'),russianTwist=two('russian-twists'),scapPull=two('scap-pulls'),scapPush=two('scap-push-ups'),scapRow=one('inverted-row','start'),seatedKnee=two('seated-knee-tuck'),sideLunge=two('lateral-lunge'),sidePlank=one('side-plank'),sidePlankKnee=one('knee-side-plank'),skater=two('skater-jump'),sprint=one('treadmill-run'),squat=two('bodyweight-squat'),stand=one('lateral-lunge','start'),stepUp=two('step-ups'),threadTwist=two('thoracic-rotations'),triStretch=one('overhead-triceps-stretch'),walk=two('marching-in-place'),wallAngel=two('wall-slides','start'),wristStretch=one('wrist-flexor-stretch'))
W,H=640,480
_s=None;C={}
def load(src,n,f):
    if (n,f) in C:return C[n,f]
    p=f'{src}/{n}/{f}.webp'
    if not os.path.exists(p):p=next(q for q in(f'{src}/{n}/{x}.webp' for x in('hold','start')) if os.path.exists(q))
    im=Image.open(p).convert('RGB');cache=os.path.join(os.environ.get('CUTS','/tmp/studio-cuts'),f'{n}-{os.path.basename(p)[:-5]}.png');os.makedirs(os.path.dirname(cache),exist_ok=True)
    if os.path.exists(cache):a=Image.open(cache)
    else:
        global _s
        from rembg import remove,new_session
        _s=_s or new_session('isnet-general-use');a=remove(im,session=_s,only_mask=True).convert('L');a.save(cache)
    a=np.array(a);k,l,st,_=cv2.connectedComponentsWithStats((a>90).astype('u1'))
    for i in range(1,k):
        if st[i,4]<st[1:,4].max()*.03:a[cv2.dilate((l==i).astype('u1'),np.ones((9,9)))>0]=0
    a[a<16]=0;C[n,f]=(np.array(im),a);return C[n,f]
def box(a):ys,xs=np.where(a>60);return [xs.min(),ys.min(),xs.max(),ys.max()]
def back(im,a):  # the studio behind the figure: every row takes the colour of its free pixels
    m=cv2.dilate((a>16).astype('u1'),np.ones((25,25)))>0;o=im.copy()
    for y in range(im.shape[0]):
        if m[y].any():o[y,m[y]]=np.median(im[y][~m[y]],0) if (~m[y]).sum()>20 else o[y-1,m[y]]
    return cv2.GaussianBlur(o,(0,0),6)
def main(src,root,ids):
    for i in ids or MAP:
        n,f0,f1,h=MAP[i];A=load(src,n,f0);B=load(src,n,f1)
        if i=='handstandFree':  # the same figure in the empty studio, without the wall
            im,a=A;z=back(*load(src,'lateral-lunge','start'));z=cv2.resize(z,(im.shape[1],im.shape[0]));m=(a/255.)[...,None];A=B=((im*m+z*(1-m)).astype('u1'),a)
        if A[0].shape!=B[0].shape:print('Groesse',i,A[0].shape,B[0].shape)
        b=np.array([box(A[1]),box(B[1])]);x0,y0,x1,y1=b[0:,0].min(),b[:,1].min(),b[:,2].max(),b[:,3].max()
        w,hh=x1-x0,y1-y0;s=min(W*.86/w,H*.86/hh);cx,cy=(x0+x1)/2,(y0+y1)/2
        ph,pw=A[0].shape[:2]  # cut off at the edge of the photo: the edge of the photo becomes the edge of the picture
        l,r,t=x0<4,x1>pw-5,y0<4
        if t:cy=H/2/s
        if l!=r:cx=W/2/s if l else pw-W/2/s
        for k,(im,a) in enumerate((A,B)):
            M=np.float32([[s,0,W/2-cx*s],[0,s,H/2-cy*s]])
            # around the photo the studio goes on, without repeating a hand or a plate at the edge
            fl=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC;o=cv2.warpAffine(im,M,(W,H),flags=fl,borderMode=cv2.BORDER_REPLICATE);g=cv2.warpAffine(back(im,a),M,(W,H),flags=fl,borderMode=cv2.BORDER_REPLICATE)
            c=np.zeros(im.shape[:2],'f4');c[2:-2,2:-2]=1;c=cv2.warpAffine(c,M,(W,H))[...,None];o=(o*c+g*(1-c)).astype('u1')
            Image.fromarray(o).save(f'{root}/img/ex/{i}-{k}.webp',quality=80,method=6)
        im,a=A if h==f0 else B;a=np.clip((a.astype('f4')-135)*2.6,0,255).astype('u1')
        x0,y0,x1,y1=box(a);r=im[y0:y1+1,x0:x1+1];q=np.dstack([r,a[y0:y1+1,x0:x1+1]]);t=min(420/q.shape[0],420/q.shape[1])
        Image.fromarray(q).resize((round(q.shape[1]*t),round(q.shape[0]*t)),Image.LANCZOS).save(f'{root}/img/hero/{i}.webp',quality=82,method=6)
        print(i,flush=True)
if __name__=='__main__':main(sys.argv[1],sys.argv[2],sys.argv[3:])
