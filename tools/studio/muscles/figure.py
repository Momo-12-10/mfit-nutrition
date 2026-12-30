"""python3 figure.py <front.png> <front alpha> <back.png> <back alpha> <repo>
Muscle map with the figure of the exercises (Open Exercise Illustrations, CC0: arm-circles/mid from the front, shoulder-blade-squeezes/start from behind).
Draws img/ex/muscle-base.webp (front | back) and img/ex/muscle-masks.webp (18 muscles, 6 x 3 cells of front | back, alpha). Outlines in pixels of the pictures."""
import cv2,numpy as np,sys
from PIL import Image
AX=381.5
F={1:'380,247 340,242 312,251 299,274 301,299 317,321 345,329 369,325 380,314',2:'301,236 273,243 256,263 252,298 262,313 280,301 297,287 306,260',3:'263,314 291,302 297,322 290,356 278,386 263,382 256,350',
4:'251,308 260,318 254,350 252,384 236,388 241,345',5:'238,392 273,400 273,427 262,470 250,508 226,508 221,470 223,420',6:'346,334 381,342 381,458 352,452 338,420 338,368',
7:'302,328 330,344 335,380 335,420 346,451 308,447 312,408 306,368',12:'316,486 298,510 288,565 284,625 290,650 304,672 326,684 346,664 356,636 366,590 368,540 352,496',16:'364,508 381,516 381,560 374,600 364,634 356,612 362,560',
17:'300,722 319,732 326,770 318,822 306,862 297,830 292,776',14:'330,742 340,770 337,797 325,818 326,780|281,742 290,740 288,800 280,800 276,770',18:'306,476 320,486 304,528 293,580 284,580 292,520'}
B={9:'394,160 372,170 344,188 350,216 362,250 378,285 390,304 389,200|399,160 446,168 472,186 456,216 436,250 411,285 394,304 394,200',8:'312,252 326,302 342,340 360,378 384,388 391,350 378,296 352,250|464,262 432,258 406,300 402,350 410,388 450,384 480,350 470,310',
10:'396,322 380,362 366,396 368,404 397,404|400,322 426,368 442,404 401,404',15:'340,194 315,206 302,230 299,252 315,257 335,240 350,215|470,190 500,194 515,218 516,248 498,264 478,250 461,232 454,212',2:'508,200 520,232 517,264 506,262 510,228|303,222 298,240 297,258 303,256 306,232',
4:'302,262 317,274 325,310 323,347 305,357 287,338 290,300|468,254 500,270 516,284 521,315 506,346 486,348 470,322 461,286',5:'285,354 321,354 322,400 318,450 314,478 290,478 279,420|488,354 524,332 541,370 547,430 551,468 526,472 508,430 492,390',
11:'391,426 358,424 341,460 334,500 345,524 376,524 397,503 398,460|402,426 470,424 490,460 497,500 482,526 430,524 404,503',13:'337,530 332,580 332,620 340,652 374,657 392,622 402,580 402,540|410,535 419,580 428,642 455,658 485,642 500,590 497,532',
14:'325,672 356,668 367,700 369,736 356,772 331,787 310,772 302,725|439,680 480,678 495,720 493,756 480,787 456,787 435,767 426,738',18:'484,428 498,460 503,512 490,506 480,462|347,436 334,482 331,512 341,500 352,456',
7:'472,352 484,356 484,403 456,404 456,384|356,372 370,390 366,404 356,404',16:'396,540 403,560 400,606 390,612 388,566|407,540 424,606 431,626 420,618 407,572'}
def smooth(p,n=16):  # closed Catmull-Rom curve
    p=np.float32([[float(v) for v in q.split(',')] for q in p.split()]);o=[]
    for i in range(len(p)):
        a,b,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.float32(o)
W,H=500,1400;FH=1262  # one view, height of the figure
fp,fa,bp,ba,root=sys.argv[1:6];base=[];mask={i:[] for i in range(1,19)}
for s,(pic,al,mus) in enumerate(((fp,fa,F),(bp,ba,B))):
    im=np.array(Image.open(pic).convert('RGB')).astype('f4');a=np.array(Image.open(al).convert('L')).astype('f4')/255
    ys,xs=np.where(a>.5);k=FH/(ys.max()-ys.min());cx=(xs.min()+xs.max())/2;M=np.float32([[k,0,W/2-cx*k],[0,k,(H-FH)/2-ys.min()*k]])
    T=lambda i:cv2.warpAffine(i,M,(W,H),flags=cv2.INTER_CUBIC)
    A=np.clip(T(a),0,1);A=np.clip((A-.12)/.8,0,1);base.append(np.dstack([np.clip(T(im),0,255),A*255]).astype('u1'))
    for i in mask:
        m=np.zeros((H*2,W*2),'u1')
        for p in filter(None,mus.get(i,'').split('|')):
            for flip in ((0,1) if s==0 else (0,)):
                q=smooth(p)
                if flip:q=q*[-1,1]+[2*AX,0]
                q=(q@M[:,:2].T+M[:,2])*2;cv2.fillPoly(m,[np.round(q).astype('i4')],255)
        m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype('f4')/255;m=cv2.GaussianBlur(m,(0,0),4.2);mask[i].append(np.clip(m*1.06,0,1)*A)
Image.fromarray(np.hstack(base)).resize((720,1008),1).save(root+'/img/ex/muscle-base.webp',quality=88,method=6)
cw,ch=360,504;S=np.zeros((ch*3,cw*6),'u1')
for i,r in mask.items():
    m=cv2.resize(np.hstack(r),(cw,ch),interpolation=cv2.INTER_AREA);k=i-1;S[k//6*ch:k//6*ch+ch,k%6*cw:k%6*cw+cw]=np.clip(m*255,0,255)
Image.fromarray(np.dstack([np.full_like(S,255)]*3+[S])).save(root+'/img/ex/muscle-masks.webp',quality=70,alpha_quality=80,method=6)
