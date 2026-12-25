import numpy as np, json, struct, gzip, os
FEM=os.environ.get('SEX')=='female' # SEX=female builds the woman
D='mh/makehuman/data/'
V=[];G={};cur=None
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): cur=l.split()[1]
    elif l.startswith('f '): G.setdefault(cur,[]).append([int(x.split('/')[0])-1 for x in l.split()[1:]])
V=np.array(V)
def tgt(n,w):
    for l in open(D+'targets/macrodetails/'+n+'.target'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
for e in ['caucasian','african','asian']: tgt(e+('-female-young' if FEM else '-male-young'),1/3)
# an athletic man: strong shoulders and back, narrow waist, little fat (all shapes are CC0 from MakeHuman)
def shape(n,w):
    import os
    f=D+'targets/'+n+'.target'
    if not os.path.exists(f): raise SystemExit('missing '+f)
    for l in open(f):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
import json as _j,os as _o
SH=_j.loads(_o.environ.get('SHAPE','null')) or {'macrodetails/universal-male-young-maxmuscle-averageweight':.75,'macrodetails/universal-male-young-maxmuscle-minweight':.25,
 'torso/torso-muscle-pectoral-incr':.75,'torso/torso-muscle-dorsi-incr':.75,'torso/torso-vshape-incr':.75,'neck/neck-scale-horiz-incr':.25,'neck/neck-scale-depth-incr':.2,'stomach/stomach-tone-incr':.5,
 **{'armslegs/%s-%s-incr'%(s,k):v for s in 'lr' for k,v in {'upperarm-muscle':.6,'upperarm-shoulder-muscle':.65,'lowerarm-muscle':.5,'upperleg-muscle':.55,'lowerleg-muscle':.6}.items()}}
if FEM: SH=_j.loads(_o.environ.get('SHAPE','null')) or {'macrodetails/universal-female-young-maxmuscle-averageweight':.42,'macrodetails/universal-female-young-averagemuscle-averageweight':.33,'macrodetails/universal-female-young-averagemuscle-minweight':.25,
 'torso/torso-muscle-dorsi-incr':.08,'stomach/stomach-tone-incr':.45,'buttocks/buttocks-volume-incr':.3,
 **{'armslegs/%s-%s-incr'%(q,k):v for q in 'lr' for k,v in {'upperarm-muscle':.1,'upperarm-shoulder-muscle':.1,'lowerarm-muscle':.05,'upperleg-muscle':.4,'lowerleg-muscle':.25}.items()}}
for k,v in SH.items(): shape(k,v)
sk=json.load(open(D+'rigs/default.mhskel')); W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
J={k:V[v].mean(0) for k,v in sk['joints'].items()}
B=sk['bones']; head=lambda b:J[B[b]['head']]; tail=lambda b:J[B[b]['tail']]
# reduced skeleton
names=['pelvis','spine1','spine2','chest','neck','head']
for s in 'LR': names+=[f'{n}.{s}' for n in ['clav','arm','fore','foreT','hand','fingA','fingB','thumb','thigh','shin','foot','toe']]
idx={n:i for i,n in enumerate(names)}
def red(b):
    s=b[-1] if b.endswith(('.L','.R')) else ''
    n=b[:-2] if s else b
    if n in('root','pelvis','spine05'): return 'pelvis'
    if n=='spine04': return 'spine1'
    if n=='spine03': return 'spine2'
    if n in('spine02','spine01','breast'): return 'chest'
    if n.startswith('neck'): return 'neck'
    if n in('clavicle','shoulder01'): return 'clav.'+s
    if n.startswith('upperarm'): return 'arm.'+s
    if n=='lowerarm01': return 'fore.'+s
    if n=='lowerarm02': return 'foreT.'+s
    if n=='wrist' or n.startswith('metacarpal'): return 'hand.'+s
    if n.startswith('finger1'): return 'thumb.'+s
    if n.startswith('finger'): return ('fingA.' if n.endswith('-1') else 'fingB.')+s
    if n.startswith('upperleg'): return 'thigh.'+s
    if n.startswith('lowerleg'): return 'shin.'+s
    if n=='foot': return 'foot.'+s
    if n.startswith('toe'): return 'toe.'+s
    return 'head'
heads={}
P={'pelvis':'root','spine1':'spine04','spine2':'spine03','chest':'spine02','neck':'neck01','head':'head'}
for n in names:
    if n in P: heads[n]=head(P[n])
for s in 'LR':
    heads.update({f'clav.{s}':head(f'clavicle.{s}'),f'arm.{s}':head(f'upperarm01.{s}'),f'fore.{s}':head(f'lowerarm01.{s}'),f'foreT.{s}':head(f'lowerarm01.{s}'),f'hand.{s}':head(f'wrist.{s}'),
     f'fingA.{s}':np.mean([head(f'finger{i}-1.{s}') for i in(2,3,4,5)],0),f'fingB.{s}':np.mean([head(f'finger{i}-2.{s}') for i in(2,3,4,5)],0),f'thumb.{s}':head(f'finger1-1.{s}'),
     f'thigh.{s}':head(f'upperleg01.{s}'),f'shin.{s}':head(f'lowerleg01.{s}'),f'foot.{s}':head(f'foot.{s}'),f'toe.{s}':np.mean([head(f'toe{i}-1.{s}') for i in(1,2,3,4,5)],0)})
nw=np.zeros((len(V),len(names)))
for b,ws in W.items():
    r=idx[red(b)]
    for i,w in ws: nw[int(i),r]+=w
# geometry
body=G['body']; tights=G['helper-tights']; eyes=G['helper-l-eye']+G['helper-r-eye']
ymin=V[np.unique(np.array(body))][:,1].min(); H=np.ptp(V[np.unique(np.array(body))][:,1]); scale=1.8/H
hipY=heads['thigh.L'][1]; kneeY=heads['shin.L'][1]
top=hipY+(heads['spine2'][1]-hipY)*.42; bot=hipY+(kneeY-hipY)*.46
arm=set(np.where(nw[:,[idx['hand.L'],idx['hand.R'],idx['fore.L'],idx['fore.R'],idx['foreT.L'],idx['foreT.R'],idx['arm.L'],idx['arm.R'],idx['fingA.L'],idx['fingA.R'],idx['fingB.L'],idx['fingB.R']]].sum(1)>.4)[0])
faces=[(f,0) for f in body]+[(f,1) for f in eyes]
used=sorted({i for f,_ in faces for i in f}); mp={o:n for n,o in enumerate(used)}
X=(V[used]-[0,ymin,0])*scale; w=nw[used].copy(); armv=np.array([i in arm for i in used])
tri=[];mat=np.zeros(len(used),int)
for f,m in faces:
    g=[mp[i] for i in f]; mat[g]=m; tri.append(g[:3])
    if len(g)==4: tri.append([g[0],g[2],g[3]])
tri=np.array(tri)
N=np.zeros_like(X); fn=np.cross(X[tri[:,1]]-X[tri[:,0]],X[tri[:,2]]-X[tri[:,0]])
for k in range(3): np.add.at(N,tri[:,k],fn)
N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
# shorts are cut out of the body itself, so nothing can tear or poke through when the hips bend
def cut(c):
    global X,N,w,mat,armv,tri
    XL,NL,WL=list(X),list(N),list(w);ML,AL=list(mat),list(armv);E={};T=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:
            a,b=k;t=(c-XL[a][1])/(XL[b][1]-XL[a][1]);n=NL[a]*(1-t)+NL[b]*t
            E[k]=len(XL);XL.append(XL[a]*(1-t)+XL[b]*t);NL.append(n/np.linalg.norm(n));WL.append(WL[a]*(1-t)+WL[b]*t);ML.append(0);AL.append(False)
        return E[k]
    for t in tri:
        if mat[t[0]]==1 or armv[t].any() or not (X[t,1].min()<c-1e-6 and X[t,1].max()>c+1e-6): T.append(list(t));continue
        up=[X[q,1]>c for q in t]; k=next(k for k in range(3) if up[k]!=up[(k+1)%3] and up[k]!=up[(k+2)%3]); a,b,d=t[k],t[(k+1)%3],t[(k+2)%3]
        p,q=mid(a,b),mid(a,d); T+=[[a,p,q],[p,b,d],[p,d,q]]
    X,N,w,mat,armv,tri=np.array(XL),np.array(NL),np.array(WL),np.array(ML),np.array(AL),np.array(T)
lo,hi=[(v-ymin)*scale for v in(bot,top)]; cut(lo); cut(hi)
cy=X[tri][:,:,1].mean(1); inS=(cy>lo)&(cy<hi)&(mat[tri[:,0]]==0)&~armv[tri].any(1)
sv=np.unique(tri[inS]); re=np.full(len(X),-1); re[sv]=np.arange(len(sv))+len(X)
h=np.clip(np.minimum(X[sv,1]-lo,hi-X[sv,1])/.03,0,1); h=h*h*(3-2*h)
XS=X[sv]+N[sv]*(.007*h)[:,None]
X=np.vstack([X,XS]);N=np.vstack([N,N[sv]]);w=np.vstack([w,w[sv]]);mat=np.r_[mat,np.full(len(sv),2)];tri[inS]=re[tri[inS]]
keep=np.unique(tri); r2=np.full(len(X),-1); r2[keep]=np.arange(len(keep)); X,N,w,mat,tri=X[keep],N[keep],w[keep],mat[keep],r2[tri]
# plain, smooth cloth between the legs and over the seat
from collections import defaultdict
nb=defaultdict(set)
for t in tri:
    if mat[t[0]]==2:
        for k in range(3): nb[t[k]]|={t[(k+1)%3],t[(k+2)%3]}
ids=np.array([q for q in nb if lo+.012<X[q,1]<hi-.012]); st=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
k0=(1-st(np.abs(X[ids,0]),.055,.115))*(1-st(X[ids,1],hi-.075,hi-.02))
L=[np.array(sorted(nb[q])) for q in ids]
for it in range(60):
    D=np.array([X[l].mean(0) for l in L])-X[ids]; W2=np.array([w[l].mean(0) for l in L])-w[ids]
    if it<13: X[ids]+=D*(k0*.6)[:,None]
    w[ids]+=W2*(k0*.6)[:,None]
fn=np.cross(X[tri[:,1]]-X[tri[:,0]],X[tri[:,2]]-X[tri[:,0]]); N2=np.zeros_like(X)
for k in range(3): np.add.at(N2,tri[:,k],fn)
N2/=np.linalg.norm(N2,axis=1)[:,None]+1e-9; N[ids]=N2[ids]
print('verts',len(X))
if FEM: # she always wears a sports top: the front is plain cloth, smoothed like a firm bra
    ed=defaultdict(set)
    key=np.unique(np.round(X*4096).astype(int),axis=0,return_inverse=True)[1].ravel()
    for t in tri:
        for k in range(3): ed[key[t[k]]]|={key[t[(k+1)%3]],key[t[(k+2)%3]]}
    m=key.max()+1; P=np.stack([np.bincount(key,X[:,k])/np.bincount(key) for k in range(3)],1); a=np.abs(P[:,0])
    armk=np.bincount(key,w[:,[i for i,q in enumerate(names) if q.split('.')[0] in('arm','fore','foreT','hand')]].sum(1))/np.bincount(key)
    sm=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
    # the tips are replaced by a smooth round surface (both sides alike), then everything is relaxed a little
    import scipy.sparse as sp, scipy.sparse.linalg as sl
    c=(P[:,1]>1.15)&(P[:,1]<1.38)&(a>.04)&(a<.15)&(armk<.3); tip=P[np.where(c)[0][np.argmax(P[c][:,2])]].copy(); tip[0]=abs(tip[0]); print('tip',np.round(tip,3))
    dd=np.linalg.norm((np.c_[a,P[:,1:]]-tip)*[1,1,.6],axis=1); hole=(dd<.056)&(P[:,2]>.04)
    rw,cl,vl=[],[],[]
    for i in range(m):
        l=sorted(ed[i]-{i}); rw+=[i]*(len(l)+1); cl+=l+[i]; vl+=[-1/len(l)]*len(l)+[1] if l else [0]
    Lp=sp.csr_matrix((vl,(rw,cl)),(m,m)); L2=(Lp@Lp).tocsr(); q=np.where(hole)[0]; o_=np.where(~hole)[0]
    for k in range(3): P[q,k]=.72*sl.spsolve(Lp[q][:,q].tocsc(),-Lp[q][:,o_]@P[o_,k])+.28*sl.spsolve(L2[q][:,q].tocsc(),-L2[q][:,o_]@P[o_,k])
    k1=sm(P[:,1],1.12,1.17)*(1-sm(P[:,1],1.36,1.42))*(P[:,2]>.03)*(1-sm(a,.15,.18))*(armk<.3)
    q=np.where(k1>0)[0]; Lk=[np.array(sorted(ed[i])) for i in q]
    for it in range(30):
        d=np.array([P[l].mean(0) for l in Lk])-P[q]; P[q]+=d*(k1[q]*.5)[:,None]
    X=P[key]; fn=np.cross(X[tri[:,1]]-X[tri[:,0]],X[tri[:,2]]-X[tri[:,0]]); Nn=np.zeros((m,3))
    for k in range(3): np.add.at(Nn,key[tri[:,k]],fn)
    Nn/=np.linalg.norm(Nn,axis=1)[:,None]+1e-9; z=k1[key]>0; N[z]=Nn[key[z]]
w[w.sum(1)==0,idx['pelvis']]=1; w/=w.sum(1)[:,None]
o=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,o,1); ww/=ww.sum(1)[:,None]
R={n:((h-[0,ymin,0])*scale) for n,h in heads.items()}
np.savez('body.npz',X=X,N=N,tri=tri,mat=mat,w=w,o=o,ww=ww,names=names,R=np.array([R[n] for n in names]))
for n in names[:18]+['thumb.L','shin.L','foot.L','toe.L']: print(n,np.round(R[n],3))
print(len(X),len(tri),np.round(scale,4),'shorts',int(inS.sum())); print('fingertip',np.round((tail('finger3-3.L')-[0,ymin,0])*scale,3))
# ---- muscle masks -------------------------------------------------------
S=lambda a,b,x: np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
Rr=lambda n:R[n]
x,y,z=np.abs(X[:,0]),X[:,1],X[:,2]; n=N; wi=lambda *a: sum(w[:,idx[k+s]] for k in a for s in('.L','.R'))
band=lambda v,a,b,c,d:S(a,b,v)*(1-S(c,d,v))
M=np.zeros((len(X),16))
sx=np.sign(X[:,0]); Xm=X*np.c_[sx,np.ones_like(sx),np.ones_like(sx)]; Nm=n*np.c_[sx,np.ones_like(sx),np.ones_like(sx)]
a0,a1=Rr('arm.L'),Rr('fore.L'); ax=(a1-a0); La=np.linalg.norm(ax); ax/=La; fd=Rr('hand.L')-a1; b=fd-ax*(fd@ax); b/=np.linalg.norm(b)
t=((Xm-a0)@ax)/La; side=Nm@b; armw=np.clip(wi('arm')*1.4,0,1)
M[:,3]=armw*band(t,.34,.5,.86,1.0)*S(.05,.45,side)
M[:,4]=armw*band(t,.26,.42,.88,1.02)*S(.0,.4,-side)
out=np.clip(wi('arm')+wi('clav')*.9,0,1)*(1-S(.36,.55,t))*S(.150,.195,x)*S(1.27,1.33,y)
M[:,2]=out*S(-.55,-.2,n[:,2]); M[:,15]=out*S(.15,.5,-n[:,2])
M[:,5]=np.clip(wi('fore','foreT'),0,1)*S(.0,.2,(((Xm-a1)@(fd/np.linalg.norm(fd)))/np.linalg.norm(fd)))*(1-.0)
tor=np.clip(1-wi('arm','fore','foreT','hand','fingA','fingB','thumb')*1.5,0,1)
M[:,1]=tor*band(y,1.265,1.295,1.42,1.46)*S(.05,.35,n[:,2])*S(.006,.02,x)*(1-S(.17,.205,x))
M[:,6]=tor*band(y,.97,1.0,1.235,1.27)*S(.25,.6,n[:,2])*(1-S(.085,.115,x))
M[:,7]=tor*band(y,.99,1.03,1.21,1.26)*S(.085,.115,x)*S(-.35,.0,n[:,2])
M[:,8]=tor*band(y,1.10,1.16,1.36,1.41)*S(.0,.3,-n[:,2]+.35*(x>.1))*S(.02,.06,x)
M[:,9]=tor*band(y,1.33,1.39,1.53,1.58)*S(.05,.35,-n[:,2])*(1-S(.15,.19,x))
M[:,10]=tor*band(y,.99,1.02,1.12,1.17)*S(.2,.5,-n[:,2])*(1-S(.07,.11,x))
leg=1
M[:,11]=band(y,.80,.86,1.0,1.04)*S(.05,.4,-n[:,2])*tor
M[:,12]=np.clip(wi('thigh')*1.6,0,1)*band(y,.555,.60,.86,.92)*S(-.15,.25,n[:,2])
M[:,13]=np.clip(wi('thigh')*1.6,0,1)*band(y,.55,.60,.79,.84)*S(.05,.4,-n[:,2])
M[:,14]=np.clip(wi('shin')*1.4,0,1)*band(y,.20,.28,.44,.5)*S(-.1,.3,-n[:,2])
reg=M.argmax(1); mv=M.max(1)
out={**({'fem':1} if FEM else {}),'n':len(X),'t':len(tri),'names':names,'R':[[round(float(q),4) for q in R[k]] for k in names]}
hd=json.dumps(out,separators=(',',':')).encode(); hd+=b' '*((4-len(hd)%4)%4)
buf=struct.pack('<I',len(hd))+hd
buf+=np.round(X*8192).astype('<i2').tobytes(); buf+=b'\0'*((4-len(buf)%4)%4)
buf+=np.round(N*127).astype('i1').tobytes(); buf+=b'\0'*((4-len(buf)%4)%4)
q=np.round(ww*255).astype(int); q[:,0]+=255-q.sum(1)
buf+=o.astype('u1').tobytes()+q.astype('u1').tobytes()
buf+=np.c_[mat,reg,np.round(mv*255),np.zeros(len(X))].astype('u1').tobytes()
buf+=tri.astype('<u2').tobytes()
open('body.bin','wb').write(buf); print('bin',len(buf),'gz',len(gzip.compress(buf)))
