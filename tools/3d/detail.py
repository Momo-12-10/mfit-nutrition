# Adds muscle definition and baked soft shadows to the body. usage: python detail.py IN.bin OUT.bin  (IN is the output of body.py, only once)
import numpy as np, json, struct, sys, subprocess, os, tempfile
import scipy.sparse as sp
b=open(sys.argv[1],'rb').read(); hl=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+hl]); o=4+hl; n,t=h['n'],h['t']
assert not h.get('detail'),'already done'
def take(d,c):
    global o
    a=np.frombuffer(b,d,c,o).copy(); o+=a.nbytes; o+=(4-o%4)%4 if d!='<u2' else 0; return a
X=take('<i2',n*3).reshape(n,3)/8192.; N=take('i1',n*3).reshape(n,3)/127.; si=take('u1',n*4).reshape(n,4); sw=take('u1',n*4).reshape(n,4); info=take('u1',n*4).reshape(n,4); T=take('<u2',t*3).reshape(t,3).astype(int)
names=h['names']; W=np.zeros((n,len(names))); np.add.at(W,(np.arange(n)[:,None],si),sw/255.)
g=lambda *k:sum(W[:,i] for i,q in enumerate(names) if q.split('.')[0] in k)
# fingers: closer together, like a relaxed hand (every finger is moved as a whole, so it keeps its thickness)
import scipy.sparse.csgraph as cg
def fingers(X,N,T):
    _,iv=np.unique(np.round(X*4096).astype(int),axis=0,return_inverse=True);iv=iv.ravel();R=np.array(h['R']);J=lambda k:R[names.index(k)]
    for sd in 'LR':
        w,a,b,th=J('hand.'+sd),J('fingA.'+sd),J('fingB.'+sd),J('thumb.'+sd);f=(a-w)/np.linalg.norm(a-w);lat=th-w;lat-=f*(lat@f);lat/=np.linalg.norm(lat)
        fw=W0[:,[names.index('fingA.'+sd),names.index('fingB.'+sd)]].sum(1);rel=X-a;l=rel@f;q=rel@lat;pick=(fw>.55)&(l>.018)
        vs=np.unique(iv[pick]);mp=-np.ones(iv.max()+1,int);mp[vs]=np.arange(len(vs));E=np.vstack([T[:,[0,1]],T[:,[1,2]]]);E=mp[iv[E]];E=E[(E>=0).all(1)]
        c,lb=cg.connected_components(sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(vs),len(vs))),directed=False);sizes=np.bincount(lb);big=np.argsort(-sizes)[:4];print(sd,'fingers',sizes[big])
        assert c>=4 and sizes[big].min()>60
        cen=[]
        for k in big:
            m=np.zeros(len(X),bool);m[pick]=lb[mp[iv[pick]]]==k;p=np.polyfit(l[m],q[m],1);cen.append((m,p))
        cen.sort(key=lambda z:np.polyval(z[1],.03));mid=np.mean([np.polyval(p,.0) for _,p in cen]);slope=np.mean([p[0] for _,p in cen])
        for i,(m,p) in enumerate(cen):
            d=(p[0]-slope)*.88;X[m]-=np.outer(d*np.maximum(0,l[m]-.004),lat)
        # the web between the fingers follows softly
        rest=(fw>.3)&(l>.004)&~pick
        for i in np.where(rest)[0]:
            k=np.argmin([abs(q[i]-np.polyval(p,l[i])) for _,p in cen]);X[i]-=(cen[k][1][0]-slope)*.88*max(0,l[i]-.004)*lat
    return X
W0=np.zeros((n,len(names)));np.add.at(W0,(np.arange(n)[:,None],si),sw/255.);X=fingers(X,N,T)
# rounder skull and shoulders: long edges are split and the new points lie on the curved surface
def refine(X,N,si,sw,info,T,pick,ln):
    W=np.zeros((len(X),len(names)));np.add.at(W,(np.arange(len(X))[:,None],si),sw/255.);ok=pick(X,W)&(info[:,0]==0);E={};nx=[];nn=[];nw=[];ni=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:
            m=(X[a]+X[b])/2;pr=lambda i:m-N[i]*np.dot(m-X[i],N[i]);p=m*.35+.65*(pr(a)+pr(b))/2;q=N[a]+N[b];E[k]=len(X)+len(nx);nx.append(p);nn.append(q/np.linalg.norm(q));nw.append((W[a]+W[b])/2);v=info[a].copy();v[2]=(int(info[a][2])+int(info[b][2]))//2;v[1]=info[a][1] if info[a][2]>=info[b][2] else info[b][1];ni.append(v)
        return E[k]
    pos={};
    for i,p in enumerate(np.round(X*4096).astype(int)):pos.setdefault(tuple(p),[]).append(i)
    cut=lambda a,b:ok[a] and ok[b] and len(pos[tuple(np.round(X[a]*4096).astype(int))])==1 and len(pos[tuple(np.round(X[b]*4096).astype(int))])==1 and np.linalg.norm(X[a]-X[b])>ln
    out=[]
    for a,b,c in T:
        m=[mid(p,q) if cut(p,q) else None for p,q in((a,b),(b,c),(c,a))];k=sum(x is not None for x in m)
        if k==0:out.append((a,b,c))
        elif k==3:ab,bc,ca=m;out+=[(a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca)]
        else:
            v=[a,b,c]
            while (m[0] is None) if k==1 else (m[2] is not None):v=v[1:]+v[:1];m=m[1:]+m[:1]
            a2,b2,c2=v
            if k==1:out+=[(a2,m[0],c2),(m[0],b2,c2)]
            else:ab,bc=m[0],m[1];out+=[(ab,b2,bc),(a2,ab,bc),(a2,bc,c2)]
    W=np.vstack([W,nw]);o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1)[:,None];q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1)
    return np.vstack([X,nx]),np.vstack([N,nn]),o.astype('u1'),q.astype('u1'),np.vstack([info,ni]).astype('u1'),np.array(out)
ih=names.index('head');ty=X[:,1].max()
for _ in range(2):X,N,si,sw,info,T=refine(X,N,si,sw,info,T,lambda X,W:(W[:,ih]>.55)&((X[:,1]>ty-.085)|(X[:,2]<X[W[:,ih]>.9][:,2].mean()+.01)&(X[:,1]>ty-.2)),.0105)
soft=[names.index(k) for k in names if k.split('.')[0] in('clav','arm','fore','foreT','shin','thigh')]
X,N,si,sw,info,T=refine(X,N,si,sw,info,T,lambda X,W:W[:,soft].sum(1)>.6,.017)
n,t=len(X),len(T);h['n'],h['t']=n,t;assert n<65535;print('refined',n,t);W=np.zeros((n,len(names)));np.add.at(W,(np.arange(n)[:,None],si),sw/255.)
# weld doubles so that seams stay closed
_,inv=np.unique(np.round(X*4096).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); m=inv.max()+1; cnt=np.bincount(inv)
P=np.stack([np.bincount(inv,X[:,k])/cnt for k in range(3)],1); F=inv[T]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)).tocsr(); A=((A+A.T)>0).astype(float); L=sp.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
def smooth(v,k,a=.6):
    for _ in range(k): v=v+a*(L@v-v)
    return v
def normals(p):
    f=np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]); q=np.zeros_like(p)
    for k in range(3): np.add.at(q,F[:,k],f)
    return q/(np.linalg.norm(q,axis=1)[:,None]+1e-12)
amt=np.clip(1-1.6*g('hand','fingA','fingB','thumb','foot','toe','head')-g('neck')*.5,0,1)*(info[:,0]==0); amt=smooth(np.bincount(inv,amt)/cnt,6); seam=np.bincount(inv,(info[:,0]!=0).astype(float))>0; fall=seam.astype(float)
for _ in range(4): fall=np.maximum(fall,(L@fall)*.9)
amt=amt*(1-np.clip(fall*1.3,0,1)); amt[seam]=0; FEM=h.get('fem')
if FEM: amt=amt*.62
# armpits: hidden while the arm hangs, visible when it is lifted: no strong relief and no baked shadow there
jl=np.array(h['R'])[names.index('arm.L')]; dp=np.linalg.norm((np.abs(P)*[1,0,0]+P*[0,1,1]-(jl+[-.022,-.085,-.005]))*[1,.75,1],axis=1); pit=1-np.clip((dp-.055)/.075,0,1); pit=smooth(pit*pit*(3-2*pit),3); amt=amt*(1-pit*.95)
P=P+(smooth(P,14)-P)*(pit*.8)[:,None]; nr=normals(P)
nr=normals(P); d=smooth(P,1)-smooth(P,30); dn=(d*nr).sum(1); lim=lambda v,c:np.tanh(v/c)*c
# stomach and chest lines, drawn into the front of the body
ax,y,front=np.abs(P[:,0]),P[:,1],np.clip((nr[:,2]-.25)/.4,0,1); S=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1)); gs=lambda v,c,w:np.exp(-((v-c)/w)**2)
rect=S(.955,1.0,y)*(1-S(1.255,1.285,y)); ab=-gs(P[:,0],0,.009)*S(.97,1.02,y)*(1-S(1.36,1.40,y))*1.0
for q,k in((1.215,1.),(1.160,1.),(1.105,.75)): ab-=gs(y+ax*.10,q,.0085)*(1-S(.058,.075,ax))*k*rect
ab-=gs(ax,.074+.10*np.clip(y-1.10,0,.2),.010)*S(.99,1.05,y)*(1-S(1.22,1.27,y))*.9
if FEM: ab=(-gs(P[:,0],0,.010)*S(1.0,1.05,y)*(1-S(1.17,1.21,y))-gs(ax,.066+.10*np.clip(y-1.10,0,.2),.012)*S(1.02,1.07,y)*(1-S(1.15,1.19,y))*.8)*.8
ab=smooth(ab*front*amt,1)
G=P+nr*(amt*lim(dn*.6,.005)+ab*.0022)[:,None]          # shape
Gn=normals(P+nr*(amt*lim(dn*1.8,.013)+ab*.0058)[:,None])# light: stronger than the shape, like a normal map
Y=G[inv]; M=Gn[inv]; keep=(info[:,0]!=0); Y[keep]=X[keep]; M[keep]=N[keep]
# creases
c=((smooth(G,3)-G)*Gn).sum(1); c=smooth(c,2);c=np.clip(c/.0016,-1,1)[inv]
# soft shadows
src=r'''
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
int main(){int n,t;fread(&n,4,1,stdin);fread(&t,4,1,stdin);float*X=malloc(n*12),*N=malloc(n*12);int*T=malloc(t*12);fread(X,12,n,stdin);fread(N,12,n,stdin);fread(T,12,t,stdin);
float*O=malloc(n*4);const float R=.22f;
#pragma omp parallel for schedule(dynamic,64)
for(int i=0;i<n;i++){float*p=X+3*i,*q=N+3*i;int*C=malloc(t*4),c=0;for(int k=0;k<t;k++){float*a=X+3*T[3*k];float x=a[0]-p[0],y=a[1]-p[1],z=a[2]-p[2];if(x*x+y*y+z*z<R*R*1.2f&&T[3*k]!=i&&T[3*k+1]!=i&&T[3*k+2]!=i)C[c++]=k;}
float hit=0,al=0;for(int s=0;s<96;s++){float u=(s+.5f)/96,ph=s*2.39996f,r=sqrtf(u),lz=sqrtf(1-u);float ax=fabsf(q[0])>.7f?0:1,ay=1-ax;float tx=ay*q[2],ty=-ax*q[2],tz=ax*q[1]-ay*q[0];float l=1/sqrtf(tx*tx+ty*ty+tz*tz);tx*=l;ty*=l;tz*=l;float bx=q[1]*tz-q[2]*ty,by=q[2]*tx-q[0]*tz,bz=q[0]*ty-q[1]*tx;
float d[3]={r*cosf(ph)*tx+r*sinf(ph)*bx+lz*q[0],r*cosf(ph)*ty+r*sinf(ph)*by+lz*q[1],r*cosf(ph)*tz+r*sinf(ph)*bz+lz*q[2]};float o[3]={p[0]+q[0]*.002f,p[1]+q[1]*.002f,p[2]+q[2]*.002f};float best=R;
for(int j=0;j<c;j++){float*A=X+3*T[3*C[j]],*B=X+3*T[3*C[j]+1],*D=X+3*T[3*C[j]+2];float e1[3]={B[0]-A[0],B[1]-A[1],B[2]-A[2]},e2[3]={D[0]-A[0],D[1]-A[1],D[2]-A[2]},h[3]={d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]};float a=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(fabsf(a)<1e-9f)continue;float f=1/a,S[3]={o[0]-A[0],o[1]-A[1],o[2]-A[2]},U=f*(S[0]*h[0]+S[1]*h[1]+S[2]*h[2]);if(U<0||U>1)continue;float Q[3]={S[1]*e1[2]-S[2]*e1[1],S[2]*e1[0]-S[0]*e1[2],S[0]*e1[1]-S[1]*e1[0]},V=f*(d[0]*Q[0]+d[1]*Q[1]+d[2]*Q[2]);if(V<0||U+V>1)continue;float k=f*(e2[0]*Q[0]+e2[1]*Q[1]+e2[2]*Q[2]);if(k>1e-4f&&k<best)best=k;}
hit+=1-best/R;al+=1;}O[i]=1-hit/al;free(C);}
fwrite(O,4,n,stdout);}'''
with tempfile.TemporaryDirectory() as D:
    open(D+'/a.c','w').write(src); subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp',D+'/a.c','-o',D+'/a','-lm'])
    out=subprocess.run([D+'/a'],input=struct.pack('<II',n,t)+Y.astype('<f4').tobytes()+M.astype('<f4').tobytes()+T.astype('<i4').tobytes(),stdout=subprocess.PIPE,check=True).stdout
ao=np.frombuffer(out,'<f4'); ao=smooth(np.bincount(inv,ao)/cnt,2)[inv]
# arms hang close to the body only in the rest pose: keep that shadow light
v=np.clip(ao,.25,1)**.9; v=1-(1-v)*.8*(1-pit[inv]*.92); v=v*(1-.2*np.clip(c,0,1)*(1-pit[inv]))*(1-.13*np.clip(-ab[inv],0,1))+.05*np.clip(-c,0,1); info[:,3]=np.clip(v*235,30,255)
h['detail']=1; j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*((4-(4+len(j))%4)%4); r=struct.pack('<I',len(j))+j
def put(a):
    global r
    r+=a.tobytes(); r+=b'\0'*((4-len(r)%4)%4)
put(np.round(Y*8192).astype('<i2'));put(np.clip(np.round(M*127),-127,127).astype('i1'));put(si);put(sw);put(info);r+=T.astype('<u2').tobytes(); open(sys.argv[2],'wb').write(r); print(n,t,'ao',ao.min(),ao.mean(),len(r))
