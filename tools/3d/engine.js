// MFit 3D: posable training figure. Body mesh: MakeHuman base mesh (CC0). Rendering: three.js (MIT).
import * as T from 'three';
import {MOVES,findMove,musclesFor} from './moves.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=Math.PI/180,Q=()=>new T.Quaternion();
const lerp=(a,b,t)=>{if(typeof a==='number')return a+((b??a)-a)*t;if(Array.isArray(a))return a.map((x,i)=>lerp(x,b?.[i],t));if(a&&typeof a==='object'){const o={};for(const k in a)o[k]=lerp(a[k],b?.[k],t);return o;}return a;};
export const merge=(a,b)=>{if(b===undefined)return a;if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){const o={...a};for(const k in b)o[k]=merge(a[k],b[k]);return o;}return b;};
const basis=(x,n)=>{const X=x.clone().normalize(),Z=n.clone().addScaledVector(X,-n.dot(X)).normalize(),Y=Z.clone().cross(X);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));};
const map=(x0,n0,x1,n1)=>basis(x1,n1).multiply(basis(x0,n0).invert());
const axis=(v,d)=>new T.Quaternion().setFromAxisAngle(v,d*D);
const WHITE=new T.Color(1,1,1),X_=V(1,0,0),Y_=V(0,1,0),Z_=V(0,0,1);

/* clothes: {shorts,top,sleeves,shoes,hat,hatColor}; the top is only worn when dressed is on, so muscles stay visible in the exercises */
const SKIN='#d3a183';let TH=null;export const thumb=x=>{TH=x};let OUTFIT={};export const setOutfit=o=>{OUTFIT=o||{};};
export class Figure{
 constructor(buf){
  const dv=new DataView(buf),hl=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let o=4+hl;const n=h.n,al=()=>{o+=(4-o%4)%4};
  const ps=new Int16Array(buf,o,n*3);o+=n*6;al();const ns=new Int8Array(buf,o,n*3);o+=n*3;al();const si=new Uint8Array(buf,o,n*4);o+=n*4;const sw=new Uint8Array(buf,o,n*4);o+=n*4;this.info=new Uint8Array(buf,o,n*4);o+=n*4;const ix=new Uint16Array(buf,o,h.t*3);
  const g=this.geo=new T.BufferGeometry(),pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=ps[i]/8192;
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(ns),3,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(si),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(sw),4,true));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('ao',new T.BufferAttribute(Float32Array.from({length:n},(_,i)=>h.detail?Math.min(1.05,this.info[i*4+3]/235):1),1));g.setIndex(new T.BufferAttribute(new Uint16Array(ix),1));
  this.fem=!!h.fem;this.names=h.names;this.R={};this.bones={};const list=[],inv=[];
  h.names.forEach((k,i)=>{const r=this.R[k]=V(...h.R[i]),b=new T.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;this.bones[k]=b;list.push(b);inv.push(new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z));});
  /* muscles the body model has no region for, laid over it by position: 16 inner thigh, 17 shin, 18 side of the hip */
  {const Z=this.zone=[16,17,18].map(()=>new Float32Array(n)),R=this.R,b=(a,c,v)=>{v=Math.max(0,Math.min(1,(v-a)/(c-a)));return v*v*(3-2*v)},on=(p,q,y)=>{const t=(p.y-y)/(p.y-q.y);return [p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t]};
   for(let i=0;i<n;i++){const x=Math.abs(pos[i*3]),y=pos[i*3+1],z=pos[i*3+2];if(x>.32||y<.14||y>1.08)continue;
    if(y>.58&&y<.93){const [cx,cz]=on(R['thigh.L'],R['shin.L'],y),d=Math.hypot(x-cx,z-cz)||1;Z[0][i]=b(.45,.8,(cx-x)/d)*b(.60,.70,y)*(1-b(.88,.93,y));}
    if(y<.50){const [cx,cz]=on(R['shin.L'],R['foot.L'],y),d=Math.hypot(x-cx,z-cz)||1;Z[1][i]=b(.30,.65,((x-cx)*.5+(z-cz)*.87)/d)*b(.14,.20,y)*(1-b(.44,.50,y));}
    if(y>.86)Z[2][i]=b(.115,.145,x)*b(.86,.91,y)*(1-b(1.01,1.06,y))*(1-b(.05,.09,z))*b(-.10,-.06,z);}}
  this.mesh=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:0,envMapIntensity:.9}));this.mesh.bind(new T.Skeleton(list,inv),new T.Matrix4());this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;
  const R=this.R;this.L={};this.style();
  for(const s of 'LR'){const m=s==='L'?1:-1,a=R['arm.'+s],f=R['fore.'+s],w=R['hand.'+s],fa=R['fingA.'+s],th=R['thigh.'+s],sh=R['shin.'+s],ft=R['foot.'+s],to=R['toe.'+s];
   const ua=f.clone().sub(a),fo=w.clone().sub(f),hd=fa.clone().sub(w),thD=sh.clone().sub(th),shD=ft.clone().sub(sh);
   const thumb=R['thumb.'+s].clone().sub(w);let palm=hd.clone().cross(thumb).normalize();if(palm.y>0)palm.negate();if(palm.x*m>0&&Math.abs(palm.x)>Math.abs(palm.y))palm.negate();
   this.L[s]={ua,fo,hd,palm,hinge:ua.clone().cross(fo).normalize(),l1:ua.length(),l2:fo.length(),thD,shD,k:V(1,0,0),t1:thD.length(),t2:shD.length(),foot:ft.clone().sub(to)};}
 }
 /* v273: hair, eyes and brows are fields in the rest position, so their edges stay sharp; the shoes are own meshes on the same skeleton */
 style(){
  const g=this.geo,p=g.attributes.position.array,nn=g.attributes.normal.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,N=p.length/3,ih=this.names.indexOf('head'),W=(i,k)=>{let w=0;for(let j=0;j<4;j++)if(si[i*4+j]===k)w+=sw[i*4+j]/255;return w;};
  let top=-9,z0=9,z1=-9;const E=V(),fr=[];let ec=0,ez=-9;for(let i=0;i<N;i++){if(this.info[i*4]===1){if(p[i*3]>0){E.x+=p[i*3];E.y+=p[i*3+1];ec++;ez=Math.max(ez,p[i*3+2]);}continue;}if(W(i,ih)>.6){fr.push(i);top=Math.max(top,p[i*3+1]);}}
  E.multiplyScalar(1/Math.max(1,ec));E.z=ez;for(const i of fr)if(p[i*3+1]>top-.09){z0=Math.min(z0,p[i*3+2]);z1=Math.max(z1,p[i*3+2]);}const cz=(z0+z1)/2;
  const K=[[0,.043],[.5,.047],[.8,.052],[1.02,.064],[1.18,.092],[1.34,.096],[1.5,.088],[1.75,.090],[2.0,.118],[2.4,.143],[3.15,.150]],line=a=>{for(let i=1;i<K.length;i++)if(a<=K[i][0]){const t=(a-K[i-1][0])/(K[i][0]-K[i-1][0]);return K[i-1][1]+(K[i][1]-K[i-1][1])*t*t*(3-2*t);}return .150;};
  if(this.fem)[[0,.041],[.5,.049],[.8,.062],[1.02,.080],[1.18,.097],[1.34,.111],[1.5,.112],[1.75,.107],[2.0,.124],[2.4,.146],[3.15,.158]].forEach((q,i)=>K[i][1]=q[1]);
  const H=new Float32Array(N).fill(-1);
  for(const i of fr){const x=Math.abs(p[i*3]),y=p[i*3+1],z=p[i*3+2];let f=y-(top-line(Math.atan2(x,z-cz)));f=Math.min(f,Math.max(.079-x,y-(top-.101)));H[i]=f;}
  for(const i of fr){const f=H[i];if(f<=0)continue;const t=Math.min(1,f/.045),u=t*t*(3-2*t),fy=Math.max(0,(p[i*3+1]-(top-.075))/.075),ft=Math.max(0,Math.min(1,(p[i*3+2]-cz)/.07));let k=.0018*Math.min(1,f/.006)+u*(.0030+.0165*fy*fy*(3-2*fy)+.0075*fy*ft);k*=this.fem?.62:1;p[i*3]+=nn[i*3]/127*k;p[i*3+1]+=nn[i*3+1]/127*k*1.05;p[i*3+2]+=nn[i*3+2]/127*k;}
  {const M=new Float32Array(N);let lo=9,hi=-9,z=0,c=0;for(let i=0;i<N;i++)if(this.info[i*4]===2){M[i]=1;lo=Math.min(lo,p[i*3+1]);hi=Math.max(hi,p[i*3+1]);if(Math.abs(p[i*3])>.14){z+=p[i*3+2];c++;}}g.setAttribute('ms',new T.BufferAttribute(M,1));this.sy=V(lo,hi,z/Math.max(1,c));}
  {const B=new Float32Array(N);for(let i=0;i<N;i++){const x=Math.abs(p[i*3]),y=p[i*3+1],nz=nn[i*3+2]/127,b=(a,c,v)=>{v=Math.max(0,Math.min(1,(v-a)/(c-a)));return v*v*(3-2*v)};if(this.info[i*4])continue;B[i]=b(1.02,1.16,y)*(1-b(1.36,1.46,y))*(1-b(.15,.20,x))*(.25+.75*b(-.2,.6,nz));}g.setAttribute('br',new T.BufferAttribute(B,1));g.setAttribute('fx',new T.BufferAttribute(new Float32Array(N),1));}
  g.setAttribute('hf',new T.BufferAttribute(H,1));this.eye=E;this.hl={k:K.map(q=>new T.Vector2(...q)),o:new T.Vector2(top,cz)};this.shoes=[];for(const s of 'LR')this.shoes.push(...this.shoe(s));
 }
 shoe(s){
  const R=this.R,p=this.geo.attributes.position.array,si=this.geo.attributes.skinIndex.array,sw=this.geo.attributes.skinWeight.array,a=this.names.indexOf('foot.'+s),b=this.names.indexOf('toe.'+s),F=R['foot.'+s],d=R['toe.'+s].clone().sub(F);d.y=0;d.normalize();const sd=V(d.z,0,-d.x),pts=[];
  for(let i=0;i<p.length/3;i++){let w=0;for(let j=0;j<4;j++)if(si[i*4+j]===a||si[i*4+j]===b)w+=sw[i*4+j]/255;if(w>.45){const q=V(p[i*3],0,p[i*3+2]).sub(V(F.x,0,F.z));pts.push([q.dot(d),q.dot(sd),p[i*3+1]]);}}
  let lo=9,hi=-9;for(const q of pts)if(q[2]<.07){lo=Math.min(lo,q[0]);hi=Math.max(hi,q[0]);}const n=30,m=26,col=F.y+.012,S=[];this.collar=col;
  for(let i=0;i<=n;i++){const u=lo+(hi-lo)*(1-Math.cos(Math.PI*i/n))/2;let x0=9,x1=-9,t=0;for(const q of pts)if(Math.abs(q[0]-u)<.012){if(q[2]<.075){x0=Math.min(x0,q[1]);x1=Math.max(x1,q[1]);}t=Math.max(t,Math.min(col,q[2]));}S.push([u,(x0+x1)/2,(x1-x0)/2,t]);}
  for(let k=0;k<5;k++)for(let i=1;i<n;i++)for(const c of [1,2,3])S[i][c]=(S[i-1][c]+2*S[i][c]+S[i+1][c])/4;
  const j0=R['toe.'+s].clone().sub(F).dot(d),ease=x=>Math.sqrt(Math.max(0,1-(1-Math.min(1,x))**2));
  const loft=(grow,y0,yt,flat)=>{const P=[],si=[],sw=[],ix=[],uv=[];for(let i=0;i<=n;i++){const [u0,c,h0,t]=S[i],q=(1-Math.cos(Math.PI*i/n))/2,e=Math.min(ease(q/.17),ease((1-q)/.27)),u=u0+(q-.5)*2*(grow+.006),h=(Math.max(h0,.026)+grow)*(.02+.98*e),H=yt==null?(t+.007)*(.45+.55*Math.pow(e,.8)):yt;
    for(let j=0;j<=m;j++){const an=Math.PI*j/m,cs=Math.cos(an),sn=Math.sin(an),x=c+h*Math.sign(cs)*Math.abs(cs)**(flat?.22:.62),y=y0+(H-y0)*Math.abs(sn)**(flat?.18:.78),w=F.clone().addScaledVector(d,u).addScaledVector(sd,x);P.push(w.x,y,w.z);uv.push(q,j/m);const k=Math.min(1,Math.max(0,(u-j0+.02)/.04));si.push(a,b,0,0);sw.push(1-k,k,0,0);}}
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){const v=i*(m+1)+j,w=v+m+1;ix.push(v,w,v+1,w,w+1,v+1);}for(const i of [0,n]){const v=i*(m+1);for(let j=1;j<m;j++)i?ix.push(v,v+j,v+j+1):ix.push(v,v+j+1,v+j);}for(let i=0;i<n;i++){const v=i*(m+1),w=v+m+1;ix.push(v,v+m,w,w,v+m,w+m);}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));G.setIndex(ix);G.computeVertexNormals();return G;};
  const up=new T.MeshStandardMaterial({color:'#e9edef',roughness:.7,side:T.DoubleSide}),out=s==='L'?1:-1;this.shoeMat=this.shoeMat||up;this.U2=this.U2||{ac:{value:new T.Color('#7fc41f')}};const U2=this.U2;
  up.onBeforeCompile=q=>{q.uniforms.ac=U2.ac;q.vertexShader='varying vec2 vS;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');
   q.fragmentShader='varying vec2 vS;uniform vec3 ac;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float c=abs(vS.y-.5);float l=smoothstep(.43,.45,vS.x)*(1.-smoothstep(.70,.72,vS.x));float st=smoothstep(.55,.72,sin(vS.x*140.))*l*(1.-smoothstep(.085,.10,c));diffuseColor.rgb*=1.-.35*smoothstep(.10,.115,c)*(1.-smoothstep(.115,.135,c))*l;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12),st*.0+0.);diffuseColor.rgb*=1.-.28*st;float w=smoothstep(.30,.31,c)*(1.-smoothstep(.43,.44,c));float x=vS.x-.30-(c-.30)*1.1;float b=smoothstep(.0,.008,x)*(1.-smoothstep(.055,.063,x));diffuseColor.rgb=mix(diffuseColor.rgb,ac,w*b);float hl=1.-smoothstep(.075,.085,vS.x);diffuseColor.rgb=mix(diffuseColor.rgb,ac,hl*.9);}');};
  const so=new T.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:T.DoubleSide}),mk=(G,M)=>{const o=new T.SkinnedMesh(G,M);o.bind(this.mesh.skeleton,new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true;this.mesh.add(o);o.matrixAutoUpdate=false;return o;};
  (this.ups=this.ups||[]).push(up);return [mk(loft(.0045,.004,null,false),up),mk(loft(.0085,-.0015,.021,true),so)];
 }
 /* clothes are cut per pixel: neckline, sleeve end, armhole and sock line as smooth fields in the rest position */
 dress(on){
  const o=OUTFIT,g=this.geo;
  if(!this.U){
   const n=this.names,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,ps=g.attributes.position.array,N=ps.length/3,A=new Float32Array(N*4),R=this.R,a=R['arm.L'],L=R['fore.L'].clone().sub(a),C=V(0,R.neck.y+.008,.022);
   for(let i=0;i<N;i++){let w=0;for(let j=0;j<4;j++)if(/^(arm|fore|hand|fing|thumb)/.test(n[si[i*4+j]]))w+=sw[i*4+j]/255;const p=V(Math.abs(ps[i*3]),ps[i*3+1],ps[i*3+2]),u=p.clone().sub(a).dot(L)/L.lengthSq();
    A[i*4]=Math.min(p.distanceTo(C)-.094,(R.neck.y-.032-p.y)*1.5);A[i*4+1]=w>.5?.52-u:.3;A[i*4+2]=w>.6?-.06:p.distanceTo(a)-.088;A[i*4+3]=this.info[i*4]===2||p.y<R.pelvis.y-.1?-1:1;}
   g.setAttribute('aw',new T.BufferAttribute(A,4));const U=this.U={cT:{value:new T.Color()},cS:{value:new T.Color()},on:{value:new T.Vector3()},fy:{value:this.collar-.004},hc:{value:new T.Color('#2b211b')},ey:{value:this.eye},hk:{value:this.hl.k},ho:{value:this.hl.o},sy:{value:this.sy},sc:{value:new T.Color('#8fd62b')},life:{value:this.life=new T.Vector4(0,.4,0,0)},hon:{value:1},wo:{value:this.fem?1:0},cr:{value:-9},sb:{value:new T.Color(THEME.skin||SKIN)}},mt=this.mesh.material;
   mt.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader='attribute vec4 aw;attribute float ao;attribute float hf;attribute vec3 sn;attribute float ms;attribute float br;attribute float fx;uniform vec4 life;uniform float cr;float bra(vec3 p){float x=abs(p.x),y=p.y,z=p.z;float fr=smoothstep(-.02,.04,z);float w=mix(.050,.066,fr),h=mix(.135,.108,fr);float nk=(length(vec2(x/w,min(y-1.462,0.)/h))-1.)*w;nk=min(nk,1.52-y);float s=clamp((y-1.235)/.19,0.,1.);float ar=mix(.182,mix(.092,.104,fr),pow(s,.55));return min(nk,ar-x);}\nvarying float vF;varying float vM;uniform vec3 on;float wr(vec4 w){if(cr>0.)return smoothstep(0.,.02,bra(position))*smoothstep(cr-.002,cr+.035,position.y)*.5;return on.x<.5?0.:smoothstep(0.,.02,w.x)*step(0.,w.w)*step(cr,position.y)*(on.y>.5?smoothstep(0.,.06,w.y):smoothstep(0.,.02,w.z));}\nvarying vec4 vW;varying float vY;varying float vA;varying float vH;varying vec3 vP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aw;vY=position.y;vA=ao;vH=hf;vM=ms;vF=fx;transformed+=objectNormal*(br*life.x*.0055+fx*(life.y-.4)*.0075);vP=position;transformed+=sn*.0075*wr(aw);').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mix(objectNormal,sn+vec3(1e-6),wr(aw)*.8));');
    q.fragmentShader=`varying vec4 vW;varying float vY;varying float vA;varying float vH;varying vec3 vP;uniform vec3 cT;uniform vec3 cS;uniform vec3 on;uniform float fy;uniform vec3 hc;uniform vec3 ey;uniform float hon;uniform float wo;uniform float cr;uniform vec3 sb;uniform vec2 hk[11];uniform vec2 ho;uniform vec4 life;varying float vF;uniform vec3 sy;uniform vec3 sc;varying float vM;float hl(vec3 p){float a=atan(abs(p.x),p.z-ho.y);float v=hk[0].y;for(int i=1;i<11;i++){float t=clamp((a-hk[i-1].x)/(hk[i].x-hk[i-1].x),0.,1.);v+=(hk[i].y-hk[i-1].y)*t*t*(3.-2.*t);}return min(p.y-(ho.x-v),max(.079-abs(p.x),p.y-(ho.x-.101)));}
float bra(vec3 p){float x=abs(p.x),y=p.y,z=p.z;float fr=smoothstep(-.02,.04,z);float w=mix(.050,.066,fr),h=mix(.135,.108,fr);float nk=(length(vec2(x/w,min(y-1.462,0.)/h))-1.)*w;nk=min(nk,1.52-y);float s=clamp((y-1.235)/.19,0.,1.);float ar=mix(.182,mix(.092,.104,fr),pow(s,.55));return min(nk,ar-x);}
#define VW (cr>0.?vec4(bra(vP),.3,bra(vP),(vP.y-cr)*30.):vW)
float gHair=0.;float gEye=0.;
float ed(float v){float w=max(fwidth(v),1e-5);return smoothstep(-w,w,v);}
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(vY<fy)discard;
if(on.x>.5){float b=ed(VW.x)*ed(VW.w);float hole=ed(VW.z);if(on.y>.5){float sl=b*ed(VW.y);diffuseColor.rgb=mix(diffuseColor.rgb,cS,sl);diffuseColor.rgb=mix(diffuseColor.rgb,cT,b*hole);}else{vec3 tc=cT;if(cr>0.){tc=mix(cT,cS,smoothstep(cr+.0215,cr+.0225,vP.y)<.5?1.:0.);
#ifdef USE_COLOR
tc=mix(tc,vColor.rgb,smoothstep(.04,.30,distance(vColor.rgb,sb))*.72);
#endif
tc*=1.-.35*(smoothstep(cr+.020,cr+.0215,vP.y)-smoothstep(cr+.0225,cr+.024,vP.y));}diffuseColor.rgb=mix(diffuseColor.rgb,tc,b*hole);}}
float skin=on.x>.5&&VW.x>0.&&VW.w>0.?0.:1.-step(.5,vM);
if(skin>.5){float n1=ns(vP*23.),n2=ns(vP*95.);diffuseColor.rgb*=mix(vec3(.955,.93,.92),vec3(1.035,1.02,1.01),n1);diffuseColor.rgb*=.975+.05*n2;
 float warm=smoothstep(.30,.22,abs(vP.y-.50)*3.)*.5;vec3 fc=vec3(abs(vP.x)-ey.x,vP.y-ey.y,vP.z-ey.z);
 warm+=exp(-dot(fc-vec3(.012,-.040,-.012),fc-vec3(.012,-.040,-.012))/.00055)*.75;/* cheeks */
 warm+=exp(-(vP.x*vP.x/.00022+(fc.y+.040)*(fc.y+.040)/.00016))*step(-.01,fc.z)*.6;/* nose */
 warm+=smoothstep(.068,.076,abs(vP.x))*step(abs(fc.y+.02),.036)*step(ey.y-.08,vP.y)*.7;/* ears */
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.86,.82),clamp(warm,0.,1.)*.55);
 /* light beard shadow */
 float jb=smoothstep(-.050,-.072,fc.y)*smoothstep(-.135,-.112,fc.y)*smoothstep(-.105,-.07,fc.z)*step(.5,hon);jb*=1.-exp(-(vP.x*vP.x/.00050+(fc.y+.0725)*(fc.y+.0725)/.00009));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.70,.72),(1.-wo)*jb*(.38+.35*ns(vP*1500.)));
 /* working muscles glow with the effort */
 diffuseColor.rgb*=1.+vF*life.z*vec3(.22,.05,.03);}
diffuseColor.rgb*=mix(vec3(.46,.33,.30),vec3(1.),clamp(on.x>.5&&VW.x>0.&&VW.w>0.?mix(vA,1.,.45):vA,0.,1.06));
if(vP.z>.045&&abs(vP.x)<.13&&vP.y>.95&&vP.y<1.42){float ax=abs(vP.x),y=vP.y;
#define GS(v,c,w) exp(-((v)-(c))*((v)-(c))/((w)*(w)))
 float re=smoothstep(.98,1.03,y)*(1.-smoothstep(1.245,1.275,y)),sd=1.-smoothstep(.050,.070,ax);
 float g=GS(vP.x,0.,.0075)*smoothstep(.98,1.04,y)*(1.-smoothstep(1.34,1.40,y))*.7;
 g+=(GS(y+ax*.12,1.222,.0088)+GS(y+ax*.10,1.168,.0088)+GS(y+ax*.08,1.112,.0088)*.75)*sd*re*.62;
 g+=GS(ax,.070+.09*max(y-1.10,0.),.0125)*smoothstep(1.,1.06,y)*(1.-smoothstep(1.21,1.26,y))*.65;
 float hi=(GS(y+ax*.1,1.195,.016)+GS(y+ax*.1,1.14,.016))*GS(ax,.034,.022)*re;
 diffuseColor.rgb*=1.-(1.-wo)*min(g,1.)*vec3(.29,.36,.39)*(1.-step(.5,on.x))+(1.-wo)*hi*.05;}
if(vM>.5){float up=smoothstep(sy.y-.030,sy.y-.0285,vP.y);diffuseColor.rgb*=1.-.35*(smoothstep(sy.y-.0325,sy.y-.031,vP.y)-smoothstep(sy.y-.0305,sy.y-.029,vP.y));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.012,up*.6);
 float hm=smoothstep(sy.x+.0125,sy.x+.0135,vP.y)-smoothstep(sy.x+.0145,sy.x+.0155,vP.y);diffuseColor.rgb*=1.-.4*hm;
 float sx=vP.z-sy.z,stp=(1.-smoothstep(.0085,.0095,abs(sx)))*step(.085,abs(vP.x))*(1.-up)*smoothstep(sy.x+.014,sy.x+.0155,vP.y);diffuseColor.rgb=mix(diffuseColor.rgb,sc,stp*.95);}
if(hon>.5&&vP.y>ho.x-.24){vec3 e=vec3(abs(vP.x)-ey.x,vP.y-ey.y,vP.z-ey.z);
 float st=ns(vP*vec3(420.,90.,160.));float hv=hl(vP),h=vH<-.03?0.:smoothstep(-.0022,.0022,hv+(st-.5)*.0028);float sd=smoothstep(ho.x-.045,ho.x-.105,vP.y);h*=1.-(1.-wo)*sd*(1.-smoothstep(.0,.045,hv))*(.42+.30*ns(vP*1100.));gHair=h;float sk=ns(vec3(vP.x*230.,vP.y*60.,vP.z*70.));diffuseColor.rgb=mix(diffuseColor.rgb,hc*(.55+.5*st+.55*sk*sk),h);
 if(e.z>-.035&&vH<0.){float bx=(e.x-.003)/.021;float by=(e.y-.0205+.0038*bx*bx-.0012*bx)/(mix(.0038,.0027,wo)*(1.-.35*bx));float br=(1.-smoothstep(.55,1.05,bx*bx))*(1.-smoothstep(.45,1.15,abs(by)));diffuseColor.rgb=mix(diffuseColor.rgb,hc*1.15,br*.8*(.88+.24*st));}
 if(e.z>-.03&&vH<0.){float lx=vP.x/.0245,ly=(vP.y-(ey.y-.0752)-.0016*cos(lx*5.))/(.0098*(1.-.5*lx*lx));float lp=(1.-smoothstep(.72,1.02,lx*lx))*(1.-smoothstep(.55,1.15,abs(ly)));diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.90,.66,.64),vec3(.93,.50,.50),wo),lp*.85);diffuseColor.rgb*=1.-.22*(1.-smoothstep(.0,.16,abs(ly-.32)))*(1.-smoothstep(.75,1.,lx*lx));
  float ll=(e.y-.0052+30.*e.x*e.x)/mix(.0016,.0020,wo);diffuseColor.rgb*=1.-mix(.55,.8,wo)*exp(-ll*ll)*(1.-smoothstep(.0125,.0165,abs(e.x)))*step(-.02,e.z);}
 #ifdef USE_COLOR
 if(vColor.r>.93&&vColor.g>.93&&vColor.b>.93){float d=length(e.xy);gEye=1.;diffuseColor.rgb=mix(vec3(.80,.78,.76)*(1.-.45*smoothstep(.0015,.0065,e.y)),mix(mix(vec3(.30,.19,.11),vec3(.10,.06,.04),smoothstep(.0038,.0058,d)),vec3(.02),1.-smoothstep(.0021,.0027,d)),1.-smoothstep(.0055,.0063,d));{float lid=smoothstep(-.0004,.0004,e.y-mix(.0052,-.0062,life.w));vec3 sk=vec3(.52,.315,.21)*(.8+.2*smoothstep(-.006,.006,e.y));float lash=exp(-pow((e.y-mix(.0052,-.0062,life.w))/.0007,2.));diffuseColor.rgb=mix(mix(diffuseColor.rgb,sk,lid),vec3(.06,.04,.03),lash*.85);gEye*=1.-lid;}}
 #endif
}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.72,gHair);roughnessFactor=mix(roughnessFactor,.12,gEye);{float t=1.-step(.5,vM);roughnessFactor=mix(.84,roughnessFactor+(ns(vP*140.)-.5)*.16,t);}').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float px=length(fwidth(vP));float cl=max(step(.5,vM),on.x>.5&&VW.x>0.&&VW.w>0.?1.:0.);float H=0.;
 if(cl>.5){H=(ns(vP*vec3(34.,15.,34.)+vec3(0.,ns(vP*9.)*2.,0.))-.5)*.0026+sin(vP.y*2600.)*.00004*smoothstep(.0012,.0004,px);}
 else{float a=(ns(vP*620.)-.5)*.00016*smoothstep(.0016,.0004,px)+(ns(vP*70.)-.5)*.0004,b=vH>-.01?(ns(vec3(vP.x*520.,vP.y*130.,vP.z*210.))-.5)*.0014*smoothstep(.0035,.0008,px):0.;H=mix(a,b,smoothstep(.55,1.,gHair))*(1.-gEye);}
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 R1=cross(dy,normal),R2=cross(normal,dx);float dt=dot(dx,R1);vec3 gr=sign(dt)*(dFdx(H)*R1+dFdy(H)*R2);if(abs(dt)>1e-12)normal=normalize(abs(dt)*normal-gr);}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{float sk=(1.-step(.5,vM))*(1.-gHair)*(1.-gEye)*(on.x>.5&&VW.x>0.&&VW.w>0.?0.:1.);float nl=dot(normal,directionalLights[0].direction);float s=smoothstep(-.42,.05,nl)*(1.-smoothstep(.05,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.055,.015,.009)*s*sk;}
#endif`);};mt.needsUpdate=true;
  }
  const crop=this.fem&&!(on&&o.top);if((on&&o.top||crop)&&!this.soft)this.cloth();
  const U=this.U;U.on.value.set(on&&o.top||crop?1:0,o.sleeves&&!crop?1:0,0);U.cr.value=crop?1.17:-9;U.sc.value.set(o.accent||(o.shorts?o.top||'#ffffff':'#8fd62b'));U.hc.value.set(o.hair||(this.fem?'#3b281c':'#2b211b'));for(const u of this.ups){u.color.set(o.shoes||'#e9edef');}this.U2.ac.value.set(o.accent||(o.shoes?o.shorts||'#7fc41f':'#7fc41f'));U.cT.value.set(crop?o.shorts||'#23282b':o.top||'#fff');U.cS.value.set(crop?o.accent||'#8fd62b':o.sleeve||o.top||'#fff');
 }
 /* a shirt does not follow every muscle: smoothed normals, a little away from the skin */
 cloth(){
  this.soft=1;const g=this.geo,p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array,N=p.length/3,id=new Int32Array(N),k=new Map();for(let i=0;i<N;i++){const q=p[i*3].toFixed(4)+p[i*3+1].toFixed(4)+p[i*3+2].toFixed(4);if(!k.has(q))k.set(q,k.size);id[i]=k.get(q);}
  const M=k.size;let a=new Float32Array(M*3);for(let i=0;i<N;i++)for(let c=0;c<3;c++)a[id[i]*3+c]+=n[i*3+c]/127;
  for(let t=0;t<14;t++){const b=a.slice();for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){const u=id[ix[i+e]]*3,v=id[ix[i+(e+1)%3]]*3;for(let c=0;c<3;c++){b[u+c]+=a[v+c];b[v+c]+=a[u+c];}}for(let i=0;i<M;i++){const l=Math.hypot(b[i*3],b[i*3+1],b[i*3+2])||1;for(let c=0;c<3;c++)b[i*3+c]/=l;}a=b;}
  const o=new Float32Array(N*3);for(let i=0;i<N;i++)for(let c=0;c<3;c++)o[i*3+c]=a[id[i]*3+c];g.setAttribute('sn',new T.BufferAttribute(o,3));
 }
 paint(primary=[],secondary=[],theme={}){
  const c=this.geo.attributes.color,base=new T.Color(theme.skin||SKIN),sh=new T.Color(theme.shorts||OUTFIT.shorts||'#23282b'),eye=new T.Color(1,1,1),p=new T.Color(theme.primary||'#f0301c'),s=new T.Color(theme.secondary||'#ff9d2e'),t=new T.Color();
  const A=new Float32Array(c.count),B=new Float32Array(c.count);for(let i=0;i<c.count;i++){const r=this.info[i*4+1],v=this.info[i*4+2]/255;if(this.info[i*4]===1)continue;if(primary.includes(r))A[i]=v;else if(secondary.includes(r))B[i]=v;for(let k=0;k<3;k++){const z=this.zone[k][i];if(z>0){if(primary.includes(16+k))A[i]=Math.max(A[i],z);else if(secondary.includes(16+k))B[i]=Math.max(B[i],z);}}}this.spread(A);this.spread(B);{const F=this.geo.attributes.fx;F.array.set(A);F.needsUpdate=true;}
  for(let i=0;i<c.count;i++){const m=this.info[i*4];t.copy(m===2?sh:m===1?eye:base);if(m!==1){const a=A[i],b=B[i]*(1-a);t.lerp(s,b*.82).lerp(p,a*.95);}c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;
 }
 spread(A,k=5){
  if(!this.nb){const g=this.geo,p=g.attributes.position.array,ix=g.index.array,N=p.length/3,id=new Int32Array(N),K=new Map();for(let i=0;i<N;i++){const q=Math.round(p[i*3]*2000)+'_'+Math.round(p[i*3+1]*2000)+'_'+Math.round(p[i*3+2]*2000);if(!K.has(q))K.set(q,K.size);id[i]=K.get(q);}this.nb={id,n:K.size};}
  const {id,n}=this.nb,ix=this.geo.index.array;let a=new Float32Array(n),w=new Float32Array(n);for(let i=0;i<A.length;i++)a[id[i]]=Math.max(a[id[i]],A[i]);if(!a.some(x=>x))return;
  for(let t=0;t<k;t++){const b=a.slice();w.fill(1);for(let i=0;i<ix.length;i+=3){const x=id[ix[i]],y=id[ix[i+1]],z=id[ix[i+2]];b[x]+=a[y]+a[z];b[y]+=a[x]+a[z];b[z]+=a[x]+a[y];w[x]+=2;w[y]+=2;w[z]+=2;}for(let i=0;i<n;i++)b[i]/=w[i];a=b;}
  for(let i=0;i<A.length;i++){const v=a[id[i]];A[i]=v*v*(3-2*v);}
 }
 /* heat: region -> 0..1, blends from skin to the given colour */
 heat(map,theme={}){
  const c=this.geo.attributes.color,base=new T.Color(SKIN),sh=new T.Color(OUTFIT.shorts||'#23282b'),lo=new T.Color(theme.lo||'#ffd27a'),hi=new T.Color(theme.hi||'#ff5a3c'),t=new T.Color(),q=new T.Color();
  for(let i=0;i<c.count;i++){const m=this.info[i*4],r=this.info[i*4+1],v=this.info[i*4+2]/255,h=map[r]||0;t.copy(m===2?sh:m===1?WHITE:base);if(h>0&&m!==1){q.copy(lo).lerp(hi,h);t.lerp(q,v*(.45+.5*Math.min(1,h*1.6)));}c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;
 }
 set(k,q,pos){this.G[k]=q;this.P[k]=pos;this.bones[k].matrixWorld.compose(pos,q,V(1,1,1));}
 child(par,k){return this.R[k].clone().sub(this.R[par]).applyQuaternion(this.G[par]).add(this.P[par]);}
 pose(p){
  this.G={};this.P={};this.grip={};const R=this.R;
  const pel=axis(Y_,p.yaw||0).multiply(axis(X_,p.pitch||0)).multiply(axis(Z_,p.roll||0));
  const hipMid=R['thigh.L'].clone();hipMid.x=0;const off=R.pelvis.clone().sub(hipMid).applyQuaternion(pel);
  this.set('pelvis',pel,V(...p.hip).add(off));
  const [fx=0,tw=0,sd=0]=p.spine||[];let par='pelvis',g=pel;
  [['spine1',.3],['spine2',.3],['chest',.4]].forEach(([k,w])=>{g=g.clone().multiply(axis(Y_,tw*w)).multiply(axis(X_,fx*w)).multiply(axis(Z_,sd*w));this.set(k,g,this.child(par,k));par=k;});
  const hd=p.head||0;this.set('neck',g.clone().multiply(axis(X_,hd*.5)),this.child('chest','neck'));this.set('head',this.G.neck.clone().multiply(axis(Y_,p.look||0)).multiply(axis(X_,hd*.5)),this.child('neck','head'));
  for(const s of 'LR'){const m=s==='L'?1:-1;this.arm(s,m,(s==='R'&&p.armR)||p.arm);this.leg(s,m,(s==='R'&&p.legR)||p.leg);}
  this.mesh.skeleton.update();
 }
 arm(s,m,a){
  const L=this.L[s],ch=this.G.chest,mir=v=>V(v[0]*m,v[1],v[2]);
  // target of the grip (or wrist), in world or chest space
  const space=a.space===1,toW=v=>space?v.applyQuaternion(ch).add(this.P.chest):v,dir=v=>space?v.applyQuaternion(ch):v;
  const abs=a.abs===1,tv=v=>abs?V(...v):mir(v);
  const tgt=toW(tv(a.at)),pole=(a.pw===1?tv(a.pole):dir(tv(a.pole))).normalize();
  const shRest=this.child('chest','arm.'+s),reach=tgt.clone().sub(shRest);const up=reach.clone().normalize().dot(V(0,1,0).applyQuaternion(ch)),fw=reach.clone().normalize().dot(V(0,0,1).applyQuaternion(ch));
  const shrug=(a.shrug||0)+Math.max(0,up+.15)*24,pro=(a.pro||0)+fw*7;
  const cl=ch.clone().multiply(axis(Z_,shrug*m)).multiply(axis(Y_,-pro*m));this.set('clav.'+s,cl,this.child('chest','clav.'+s));
  const S0=this.child('clav.'+s,'arm.'+s);let fdir=reach.clone().normalize(),palm=a.palm?(a.pw2===1?tv(a.palm):dir(tv(a.palm))).normalize():null,wr,el,E;const fing=a.fing?dir(tv(a.fing)).normalize():null;
  const grip=a.grip??1;
  for(let i=0;i<5;i++){
   const pn=palm||pole.clone().negate(),f=fing?fing.clone():fdir.clone().addScaledVector(pn,-fdir.dot(pn)).normalize();
   wr=grip?tgt.clone().addScaledVector(f,-.088).addScaledVector(pn,-.026):tgt.clone();
   const d=wr.clone().sub(S0);let l=d.length(),mx=(L.l1+L.l2)*.9985;if(l>mx){d.multiplyScalar(mx/l);l=mx;wr=S0.clone().add(d);}l=Math.max(l,Math.abs(L.l1-L.l2)+.02);
   const u=d.clone().normalize(),pp=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),c=(L.l1*L.l1+l*l-L.l2*L.l2)/(2*L.l1*l),an=Math.acos(T.MathUtils.clamp(c,-1,1));
   el=S0.clone().addScaledVector(u,Math.cos(an)*L.l1).addScaledVector(pp,Math.sin(an)*L.l1);fdir=wr.clone().sub(el).normalize();E={f,pn,pp,u};
  }
  const ud=el.clone().sub(S0),hin=E.pp.clone().cross(E.u).normalize(); // upper × fore
  this.set('arm.'+s,map(L.ua,L.hinge,ud,hin),S0);
  const fg=map(L.fo,L.hinge,fdir,hin);
  const hg=map(L.hd,L.palm,E.f,E.pn);
  // forearm twist follows the hand
  const want=L.palm.clone().applyQuaternion(hg),have=L.palm.clone().applyQuaternion(fg);[want,have].forEach(v=>v.addScaledVector(fdir,-v.dot(fdir)).normalize());
  const ang=Math.atan2(have.clone().cross(want).dot(fdir),have.dot(want))/D;
  this.set('fore.'+s,axis(fdir,ang*.22).multiply(fg),el);this.set('foreT.'+s,axis(fdir,ang*.68).multiply(fg),el);
  this.set('hand.'+s,hg,wr);const ca=E.pn.clone().cross(E.f).normalize().negate(),cu=a.curl??(grip?1:.12);
  const open=1-T.MathUtils.smoothstep(cu,.5,.8),A=axis(ca,(62+open*6)*cu).multiply(hg);this.set('fingA.'+s,A,this.child('hand.'+s,'fingA.'+s));this.set('fingB.'+s,axis(ca,(95-open*38)*cu).multiply(A),this.child('fingA.'+s,'fingB.'+s));
  const w=T.MathUtils.smoothstep(cu,.5,.8),mix=(a,b)=>a+(b-a)*w; // closed grip: the thumb wraps around the bar
  this.set('thumb.'+s,axis(E.f,mix(-34,66)*cu*m).multiply(axis(ca,mix(18,8)*cu)).multiply(axis(E.pn,((cu>.2?1-w:0)*(TH??-32)+w*-15*cu)*m)).multiply(hg),this.child('hand.'+s,'thumb.'+s));
  this.grip[s]={p:wr.clone().addScaledVector(E.f,.088).addScaledVector(E.pn,.026),ax:ca,f:E.f,pn:E.pn,el};
 }
 leg(s,m,l){
  const L=this.L[s],pg=this.G.pelvis,H0=this.child('pelvis','thigh.'+s);let kd,sd,x;
  if(l.fk){ // hip flexion, knee flexion, abduction relative to the pelvis
   const [hf,kf,ab=0]=l.fk;const rest=V(0,-1,0),a=pg.clone().multiply(axis(Z_,ab*m)).multiply(axis(X_,-hf));kd=rest.clone().applyQuaternion(a);const b=a.clone().multiply(axis(X_,kf));sd=rest.clone().applyQuaternion(b);x=V(1,0,0).applyQuaternion(a);
  }else{
   const yaw=(l.yaw??10)*m,fq=axis(Y_,(l.wyaw||0)+yaw).multiply(axis(X_,l.heel||0)),ball=l.ball?V(l.ball[0]*m,l.ball[1],l.ball[2]):null;
   const an=l.ank?V(l.ank[0]*m,l.ank[1],l.ank[2]):ball.clone().add(L.foot.clone().applyQuaternion(fq)),d=an.sub(H0);let n=d.length();const mx=(L.t1+L.t2)*.9992;if(n>mx){d.multiplyScalar(mx/n);n=mx;}
   const u=d.clone().normalize(),kp=l.knee?V(l.knee[0]*m,l.knee[1],l.knee[2]):V(Math.sin(yaw*D),0,Math.cos(yaw*D)),pp=kp.addScaledVector(u,-kp.dot(u)).normalize(),c=Math.acos(T.MathUtils.clamp((L.t1*L.t1+n*n-L.t2*L.t2)/(2*L.t1*n),-1,1));
   kd=u.clone().multiplyScalar(Math.cos(c)).addScaledVector(pp,Math.sin(c));const k=H0.clone().addScaledVector(kd,L.t1);sd=H0.clone().add(d).sub(k).normalize();x=u.clone().cross(pp).negate();this.fq=fq;
  }
  const tg=map(L.thD,L.k,kd,x),K=H0.clone().addScaledVector(kd.clone().normalize(),L.t1),sg=map(L.shD,L.k,sd,x);
  this.set('thigh.'+s,tg,H0);this.set('shin.'+s,sg,K);const A=K.clone().addScaledVector(sd.clone().normalize(),L.t2);
  const fg=l.fk?sg.clone().multiply(axis(X_,l.foot||0)):this.fq.clone();this.set('foot.'+s,fg,A);
  this.set('toe.'+s,l.fk?fg.clone():axis(V(1,0,0).applyQuaternion(fg),-(l.toe??l.heel??0)).multiply(fg),this.child('foot.'+s,'toe.'+s));
 }
}

/* ---------- equipment ---------- */
const mats={};const mat=(c,r=.5,m=.1)=>mats[c+r]||(mats[c+r]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
const DARK=()=>{const m=mat('#24282b',.5,.08);m.flatShading=true;return m;},STEEL=()=>mat('#c4cbd0',.24,.92),IRON=()=>mat('#2b3034',.42,.35),PAD=()=>mat('#3a4247',.75),LIME=()=>mat('#a8ee3c',.6),WOOD=()=>mat('#8d6f4f',.8);
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o;};
const cyl=(r,h,m,seg=28)=>mesh(new T.CylinderGeometry(r,r,h,seg),m);
const rbox=(w,h,d,m)=>{const r=Math.min(.02,w/3,h/3,d/3),s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r*.6,bevelThickness:r,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-2*r)/2);return mesh(g,m);};
const rod=(o,a,b)=>{const d=b.clone().sub(a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.scale.set(1,Math.max(l,.001),1);o.quaternion.setFromUnitVectors(Y_,d.normalize());};
const group=(...c)=>{const g=new T.Group();c.forEach(x=>g.add(x));return g;};
/* weight plate as a turned part: rim, recess, hub and a coloured ring */
const PG={};function plateMesh(r,w,ring){const h=w/2,q=[[.026,-h],[.052,-h],[.056,-h*.55],[r*.40,-h*.55],[r*.44,-h*.8],[r*.76,-h*.8],[r*.80,-h],[r*.965,-h],[r,-h*.72],[r,h*.72],[r*.965,h],[r*.80,h],[r*.76,h*.8],[r*.44,h*.8],[r*.40,h*.55],[.056,h*.55],[.052,h],[.026,h]].map(([x,y])=>new T.Vector2(x,y)),key=r+'|'+w,made=PG[key],G=PG[key]=made||new T.LatheGeometry(q,48).toNonIndexed();if(!made)G.computeVertexNormals();
 /* smooth around, crisp along the profile */if(!made){const P=G.attributes.position,N=G.attributes.normal;for(let i=0;i<P.count;i+=3){const n=V(N.getX(i),N.getY(i),N.getZ(i)),rad=Math.hypot(n.x,n.z);for(let j=i;j<i+3;j++){const l=Math.hypot(P.getX(j),P.getZ(j))||1,sg=Math.sign(n.x*P.getX(j)+n.z*P.getZ(j))||1;N.setXYZ(j,P.getX(j)/l*rad*sg,n.y,P.getZ(j)/l*rad*sg);}}}
 const o=group(mesh(G,mat('#23272a',.48,.05)));if(ring)for(const s of[-1,1]){const t=mesh(new T.RingGeometry(r*.845,r*.885,64),LIME());t.castShadow=false;t.rotation.x=s<0?Math.PI/2:-Math.PI/2;t.position.y=s*(h+.0006);o.add(t);}return o;}
function makeProp(p){
 const at=(o,v,r)=>{if(v)o.position.set(...v);if(r)o.rotation.set(...r.map(x=>x*D));return o;};
 switch(p.t){
  case 'barbell':{const g=group();const b=cyl(.014,p.len||2.0,STEEL());b.rotation.z=Math.PI/2;g.add(b);for(const s of[-1,1]){[[.225,.045,.80],[.17,.035,.85]].forEach(([r,w,x])=>{const c=plateMesh(p.r?p.r*r/.225:r,w,r>.2);c.rotation.z=Math.PI/2;c.position.x=s*x*(p.len||2)/2;g.add(c);});const k=cyl(.03,.05,LIME());k.rotation.z=Math.PI/2;k.position.x=s*.90*(p.len||2)/2;g.add(k);}
   g.userData.up=f=>{const a=f.grip.L.p,b=f.grip.R.p;g.position.copy(a).add(b).multiplyScalar(.5).add(V(...(p.off||[0,0,0])));g.quaternion.setFromUnitVectors(X_,a.clone().sub(b).normalize());};return g;}
  case 'dumbbell':{const one=()=>{const g=group(cyl(.015,.13,STEEL()));for(const s of[-1,1]){const h=mesh(new T.LatheGeometry([[0,-.0375],[.042,-.0375],[.054,-.027],[.054,.027],[.042,.0375],[0,.0375]].map(([x,y])=>new T.Vector2(x,y)),6),DARK());h.position.y=s*.10;g.add(h);const e=cyl(.022,.077,STEEL());e.position.y=s*.10;g.add(e);}return g;};const L=one(),R=one(),g=p.one?group(L):group(L,R);
   g.userData.up=f=>{if(p.one==='mid'){L.position.copy(f.grip.L.p).add(f.grip.R.p).multiplyScalar(.5);L.quaternion.identity();return;}L.position.copy(f.grip.L.p);L.quaternion.setFromUnitVectors(Y_,f.grip.L.ax);R.position.copy(f.grip.R.p);R.quaternion.setFromUnitVectors(Y_,f.grip.R.ax);};return g;}
  case 'ball':{const b=mesh(new T.SphereGeometry(p.r||.13,36,24),PAD());b.userData.up=f=>b.position.copy(f.grip.L.p).add(f.grip.R.p).multiplyScalar(.5).add(V(...(p.off||[0,0,0])));return b;}
  case 'pullbar':{const g=group();const b=cyl(.016,1.7,STEEL());b.rotation.z=Math.PI/2;b.position.set(0,p.y,p.z||0);g.add(b);for(const s of[-1,1]){const c=cyl(.03,p.y+.05,IRON());c.position.set(s*.86,(p.y+.05)/2,p.z||0);g.add(c);}return g;}
  case 'pbars':{const g=group();for(const s of[-1,1]){const b=cyl(.019,1.0,STEEL());b.rotation.x=Math.PI/2;b.position.set(s*p.x,p.y,0);g.add(b);for(const z of[-.42,.42]){const c=cyl(.022,p.y,IRON());c.position.set(s*p.x,p.y/2,z);g.add(c);}}return g;}
  case 'rings':{const g=group(),L=mesh(new T.TorusGeometry(.10,.014,14,40),WOOD()),R=L.clone(),a=cyl(.007,1,PAD()),b=a.clone();g.add(L,R,a,b);g.userData.up=f=>{[[L,a,f.grip.L.p,1],[R,b,f.grip.R.p,-1]].forEach(([r,c,q,m])=>{const top=V(m*.24,p.y,p.z),u=top.clone().sub(q).normalize();r.position.copy(q).addScaledVector(u,.10);r.rotation.set(0,Math.PI/2,0);rod(c,r.position.clone().addScaledVector(u,.10),top);});};return g;}
  case 'bench':{const g=group(),w=p.w||.32;g.add(at(rbox(w,.08,p.len||1.2,PAD()),[0,-.04,0]));const o=at(group(g),[0,p.y,p.z||0],[p.a||0,0,0]);if(p.legs!==0)for(const z of[-.42,.42]){const c=cyl(.025,Math.max(.05,p.y-.08),IRON());c.position.set(0,(p.y-.08)/2,(p.z||0)+z*(p.len||1.2)/1.2);o.userData.x=o.userData.x||[];o.userData.x.push(c);}return o.userData.x?group(o,...o.userData.x):o;}
  case 'box':return at(rbox(p.s[0],p.s[1],p.s[2],p.c==='pad'?PAD():p.c==='iron'?IRON():WOOD()),p.at,p.r);
  case 'post':{const c=cyl(p.r||.03,p.h,IRON());c.position.set(p.at[0],p.at[1]+p.h/2,p.at[2]);return c;}
  case 'wall':{const w=mesh(new T.BoxGeometry(2.2,2.3,.06),mat(THEME.wall,.95));w.position.set(0,1.15,p.z);w.castShadow=false;return w;}
  case 'cable':{const g=group(),L=cyl(.005,1,STEEL()),R=cyl(.005,1,STEEL());g.add(L,R);if(p.handle){const h=cyl(.014,p.handle,STEEL());g.add(h);g.userData.h=h;}
   g.userData.up=f=>{const a=f.grip.L.p,b=f.grip.R.p,m=a.clone().add(b).multiplyScalar(.5);if(p.two){rod(L,a,V(...p.to));rod(R,b,V(-p.to[0],p.to[1],p.to[2]));}else{rod(L,m,V(...p.to));R.visible=false;}const h=g.userData.h;if(h){h.position.copy(m);h.quaternion.setFromUnitVectors(Y_,a.clone().sub(b).normalize());}};return g;}
  case 'handles':{const g=group(),L=cyl(.016,.13,STEEL()),R=cyl(.016,.13,STEEL()),a=cyl(.02,1,IRON()),b=cyl(.02,1,IRON());g.add(L,R,a,b);g.userData.up=f=>{[[L,a,f.grip.L,1],[R,b,f.grip.R,-1]].forEach(([h,c,q,m])=>{h.position.copy(q.p);h.quaternion.setFromUnitVectors(Y_,q.ax);rod(c,q.p.clone().addScaledVector(V(m,0,0),.05),V(m*p.to[0],p.to[1],p.to[2]));});};return g;}
  case 'shinpad':{const c=cyl(.055,.5,PAD());c.rotation.z=Math.PI/2;const g=group(c);g.userData.up=f=>{const a=f.P['foot.L'].clone().add(f.P['foot.R']).multiplyScalar(.5),k=f.P['shin.L'].clone().add(f.P['shin.R']).multiplyScalar(.5),u=k.sub(a).normalize(),fr=V(1,0,0).cross(u).normalize();c.position.copy(a).addScaledVector(u,.07).addScaledVector(fr,p.front?.10:-.10);};return g;}
  case 'sled':{const b=rbox(.52,.26,.05,IRON());b.userData.up=f=>{/* foot plate stays in its own angle, only the ankles move */const q=f.P['toe.L'].clone().add(f.P['toe.R']).multiplyScalar(.5),n=V(0,.62,.78).normalize();b.position.copy(q).addScaledVector(n,.055).add(V(0,.06,-.048));b.quaternion.setFromUnitVectors(Z_,n);};return b;}
  case 'smith':{const g=group(),r=makeProp({t:'barbell'});g.add(r);for(const s of[-1,1]){const c=cyl(.022,2.15,STEEL());g.add(c);g.userData['c'+s]=c;const f=rbox(.10,.05,.9,IRON());g.add(f);g.userData['f'+s]=f;}let z=null;g.userData.up=f=>{r.userData.up(f);if(z===null)z=r.position.z;for(const s of[-1,1]){g.userData['c'+s].position.set(s*.64,1.075,z);g.userData['f'+s].position.set(s*.64,.025,z);}};return g;}
  case 'swissball':{const b=mesh(new T.SphereGeometry(p.r,48,32),mat('#3f8efc',.45,.05));b.userData.up=f=>{const a=f.P['foot.L'].clone().add(f.P['foot.R']).multiplyScalar(.5);b.position.set(0,p.r,a.z);b.rotation.x=a.z/p.r;};return b;}
  case 'loop':{const L=cyl(.009,1,LIME()),R=cyl(.009,1,LIME()),g=group(L,R);g.userData.up=f=>{const k=f.P['shin.L'].clone().add(f.P['shin.R']).multiplyScalar(.5),q=k.clone().add(V(0,-.06,.0));rod(L,q.clone().add(V(.15,0,0)),V(.03,p.y,0));rod(R,q.clone().add(V(-.15,0,0)),V(-.03,p.y,0));};return g;}
  case 'kneepads':{const L=rbox(.045,.14,.18,PAD()),R=L.clone(),g=group(L,R);g.userData.up=f=>{for(const [o,k,m] of [[L,'L',1],[R,'R',-1]]){const h=f.P['thigh.'+k],q=f.P['shin.'+k],u=q.clone().sub(h).normalize(),w=V(m*(p.out?1:-1),0,0);w.addScaledVector(u,-w.dot(u)).normalize();o.position.copy(q).addScaledVector(u,-.09).addScaledVector(w,p.out?.10:.085);o.quaternion.copy(basis(u,w)).multiply(axis(Y_,90));}};return g;}
  case 'legcable':{const c=()=>cyl(p.band?.008:.005,1,p.band?LIME():STEEL()),k=()=>mesh(new T.TorusGeometry(p.toe?.055:.052,p.toe?.007:.014,10,36),p.band?LIME():PAD()),S=p.two?['L','R']:['L'],q=S.map(()=>[c(),k()]),g=group(...q.flat());g.userData.up=f=>S.forEach((s,i)=>{const m=s==='L'?1:-1,foot=f.P['foot.'+s],a=p.toe?f.P['toe.'+s].clone():foot.clone().lerp(f.P['shin.'+s],.10),n=p.toe?a.clone().sub(foot).normalize():f.P['shin.'+s].clone().sub(foot).normalize(),to=V(p.to[0]*(p.two?m:1),p.to[1],p.to[2]);q[i][1].position.copy(a);q[i][1].quaternion.setFromUnitVectors(Z_,n);rod(q[i][0],a.clone().addScaledVector(to.clone().sub(a).normalize(),.05),to);});return g;}
  case 'plate':{const b=rbox(.62,.5,.05,IRON());b.userData.up=f=>{const q=f.P['toe.L'].clone().add(f.P['toe.R']).multiplyScalar(.5),h=f.P['foot.L'].clone().add(f.P['foot.R']).multiplyScalar(.5);const n=V(0,-1,0).applyQuaternion(f.G['foot.L']);b.position.copy(q).add(h).multiplyScalar(.5).addScaledVector(n,.085);b.quaternion.setFromUnitVectors(Z_,n);};return b;}
  case 'band':{const one=()=>mesh(new T.TorusGeometry(.05,.004,8,40),LIME()),L=one(),R=one(),g=group(L,R);g.userData.up=f=>{for(const [o,s] of [[L,'L'],[R,'R']]){o.position.copy(f.P['fingB.'+s]);o.quaternion.setFromUnitVectors(Z_,f.grip[s].f);}};return g;}
 }
 return group();
}
/* head wear, built in the rest position and moved with the head */
function makeHat(fig,o){
 const R=fig.R.head,p=fig.geo.attributes.position.array,si=fig.geo.attributes.skinIndex.array,sw=fig.geo.attributes.skinWeight.array,h=fig.names.indexOf('head');let top=-9,lo=9,hi=-9,wx=0;
 for(let i=0;i<p.length/3;i++)if(si[i*4]===h&&sw[i*4]>200)top=Math.max(top,p[i*3+1]);
 const at=top-.075;for(let i=0;i<p.length/3;i++)if(Math.abs(p[i*3+1]-at)<.02&&p[i*3+1]>R.y){lo=Math.min(lo,p[i*3+2]);hi=Math.max(hi,p[i*3+2]);wx=Math.max(wx,Math.abs(p[i*3]));}
 const cz=(lo+hi)/2,dz=(hi-lo)/2,g=new T.Group(),in_=new T.Group(),c=mat(o.hatColor||'#c8202f',.85,0),W=mat('#ffffff',1,0),add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);in_.add(m);return m;},rx=wx+.008,rz=dz+.008;in_.position.set(0,at,cz);
 const oval=(geo,m)=>{const q=mesh(geo,m);q.scale.set(rx,rx,rz);return q;};
 const dome=(k=1)=>oval(new T.SphereGeometry(1.0,36,18,0,7,0,Math.PI/2).scale(1,k,1),c);
 if(o.hat==='santa'){const b=mesh(new T.TorusGeometry(1,.17,14,48),W);b.rotation.x=Math.PI/2;b.scale.set(rx,rz,.115);add(b,0,.005);
  const n=9,pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push([t*t*.115,.005+Math.sin(t*2.05)*.175,-t*.05,(1-t)*1+.12*t]);}
  const vs=[],ix=[],sg=30;pts.forEach(([x,y,z,r])=>{for(let j=0;j<=sg;j++){const a=j/sg*Math.PI*2;vs.push(x+Math.cos(a)*rx*r,y,z+Math.sin(a)*rz*r);}});for(let i=0;i<n;i++)for(let j=0;j<sg;j++){const a=i*(sg+1)+j,b2=a+sg+1;ix.push(a,b2,a+1,b2,b2+1,a+1);}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(vs,3));ge.setIndex(ix);ge.computeVertexNormals();add(mesh(ge,c));const e=pts[n];add(mesh(new T.SphereGeometry(.032,20,14),W),e[0]+.012,e[1]-.004,e[2]);}
 else if(o.hat==='beanie'){add(dome(1.12),0,.0);const b=mesh(new T.TorusGeometry(1,.1,12,48),mat(o.hatColor2||'#ffffff',.9,0));b.rotation.x=Math.PI/2;b.scale.set(rx,rz,.13);add(b,0,.008);add(mesh(new T.SphereGeometry(.03,18,12),mat(o.hatColor2||'#ffffff',1,0)),0,rx*1.12+.015);}
 else if(o.hat==='cap'){add(dome(1.02),0,-.004);const v=mesh(new T.CylinderGeometry(1,1,.008,36,1,false,-Math.PI/2,Math.PI),mat(o.hatColor2||o.hatColor||'#222',.7,0));v.scale.set(rx*.96,1,.105);v.rotation.x=.16;add(v,0,.004,rz*.62);}
 else if(o.hat==='headband'){const b=mesh(new T.CylinderGeometry(1,1,.032,44,1,true),new T.MeshStandardMaterial({color:o.hatColor||'#c8202f',roughness:.8,side:T.DoubleSide}));b.scale.set(rx+.002,1,rz+.002);add(b,0,-.012);}
 else if(o.hat==='crown'){const G=new T.MeshStandardMaterial({color:'#f5c542',roughness:.28,metalness:.75,side:T.DoubleSide}),k=mesh(new T.CylinderGeometry(1.03,1,.036,44,1,true),G);k.scale.set(rx,1,rz);add(k,0,.02);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,s=mesh(new T.ConeGeometry(.018,.05,4),G);add(s,Math.cos(a)*rx,.06,Math.sin(a)*rz);add(mesh(new T.SphereGeometry(.007,10,8),mat(i%2?'#e0334b':'#3aa0ff',.3,0)),Math.cos(a)*rx,.088,Math.sin(a)*rz);}}
 g.add(in_);g.matrixAutoUpdate=false;g.userData.up=f=>{g.matrix.copy(f.bones.head.matrixWorld).multiply(new T.Matrix4().makeTranslation(-R.x,-R.y,-R.z));g.matrixWorldNeedsUpdate=true;g.visible=V(0,1,0).applyQuaternion(f.G.head).y>.25;};return g;
}
/* the woman's pony tail: hangs down, swings a little behind the head and never goes through the floor */
function makeTail(fig,o){
 const R=fig.R.head,p=fig.geo.attributes.position.array,si=fig.geo.attributes.skinIndex.array,sw=fig.geo.attributes.skinWeight.array,h=fig.names.indexOf('head');let top=-9,bk=9;for(let i=0;i<p.length/3;i++)if(si[i*4]===h&&sw[i*4]>200)top=Math.max(top,p[i*3+1]);
 const y0=top-.062;for(let i=0;i<p.length/3;i++)if(si[i*4]===h&&Math.abs(p[i*3+1]-y0)<.012&&Math.abs(p[i*3])<.02)bk=Math.min(bk,p[i*3+2]);
 const root=V(0,y0,bk+.004),n=22,m=40,G=new T.BufferGeometry(),P=new Float32Array((n+1)*(m+1)*3),ix=[],C=new Float32Array(P.length);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,b,a+1,b+1);}
 G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(ix);
 const hc=new T.Color(o.hair||'#3b281c');for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const k=(i*(m+1)+j)*3,s=.62+.75*Math.abs(Math.sin(j*2.399+Math.floor(j/3)))*(.7+.3*Math.sin(i*.35+j));C[k]=hc.r*s;C[k+1]=hc.g*s;C[k+2]=hc.b*s;}
 const g=new T.Group(),hair=mesh(G,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide})),tie=mesh(new T.TorusGeometry(.0165,.0065,12,28),mat(o.accent||'#8fd62b',.8,0));hair.frustumCulled=false;g.add(hair,tie);
 const LEN=.27,rad=u=>(.0150+.0150*Math.sin(Math.PI*Math.min(1,u*1.25))**.8)*(u<.72?1:Math.max(.06,1-((u-.72)/.28)**1.7*.95));let cur=null,last=null;const I=new T.Matrix4();
 g.userData.up=f=>{const M=f.bones.head.matrixWorld.clone().multiply(I.makeTranslation(-R.x,-R.y,-R.z)),b=root.clone().applyMatrix4(M),q=f.G.head,out=V(0,.12,-1).normalize().applyQuaternion(q),crown=V(0,1,0).applyQuaternion(q),want=V(0,-1,0);
  /* lying on the back: the hair lies beyond the head, not in the bench */
  const lie=Math.max(0,Math.min(1,(-out.y-.35)/.35))*Math.max(0,Math.min(1,(.85-b.y)/.15));want.lerp(crown.clone().setY(-.06).normalize(),lie).normalize();
  if(last&&last.distanceTo(b)<.35){const v=b.clone().sub(last);want.addScaledVector(v,-7).normalize();}last=b.clone();if(!cur||cur.angleTo(want)>1.6)cur=want.clone();else cur.lerp(want,.22).normalize();
  /* the neck and back are in the way of hair that wants to go through them */
  const low=.03,dy=(b.y-low)/LEN;let d=cur.clone();if(-d.y>dy){const hz=V(d.x+out.x*.4,0,d.z+out.z*.4);if(hz.lengthSq()<1e-4)hz.set(0,0,-1);hz.normalize();const yy=-Math.max(-.2,Math.min(1,dy));d=hz.multiplyScalar(Math.sqrt(Math.max(0,1-yy*yy)));d.y=yy;}
  const kick=.075*(1-lie*.6),p1=b.clone().addScaledVector(out,kick*1.15),p2=b.clone().addScaledVector(out,kick*1.05).addScaledVector(d,LEN*.55),p3=b.clone().addScaledVector(out,kick*.62).addScaledVector(d,LEN),cv=new T.CubicBezierCurve3(b,p1,p2,p3);const sd0=V(1,0,0).applyQuaternion(q);
  for(let i=0;i<=n;i++){const u=i/n,c=cv.getPoint(u),t=cv.getTangent(u),sd=sd0.clone().addScaledVector(t,-sd0.dot(t)).normalize(),up=t.clone().cross(sd),r=rad(u);for(let j=0;j<=m;j++){const a=j/m*Math.PI*2,rr=r*(1+.07*Math.sin(a*9+u*3)+.04*Math.sin(a*17-u*5)),k=(i*(m+1)+j)*3,ca=Math.cos(a)*rr*1.15,sa=Math.sin(a)*rr;P[k]=c.x+sd.x*ca+up.x*sa;P[k+1]=Math.max(.003+.0004*(j%5),c.y+sd.y*ca+up.y*sa);P[k+2]=c.z+sd.z*ca+up.z*sa;}}
  G.attributes.position.needsUpdate=true;G.computeVertexNormals();const t0=cv.getTangent(.03);tie.position.copy(cv.getPoint(.05));tie.quaternion.setFromUnitVectors(Z_,t0);};
 g.userData.reset=()=>{cur=last=null;};return g;
}
/* soft boxes around the figure: nicer light on skin and steel, made once and without a picture file */
function studio(r){const s=new T.Scene(),box=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};s.background=new T.Color('#6f777c');box('#ffffff',7,5,3,0,6,1.5);box('#fff0dd',5,2.5,5,5,2,3.5);box('#edf3ff',5,1.6,5,-6,2,-2);box('#edf3ff',4,1.4,5,3.5,2,-6);box('#4b4640',1,14,14,0,-4,0);const p=new T.PMREMGenerator(r),t=p.fromScene(s,.03,.1,100,{size:64}).texture;p.dispose();return t;}
function fade(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,40,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.55,'#ddd');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c);}
/* v287: soft dark spots where the body is close to the floor, so the figure stands and does not float */
function contact(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#9a9a9a');g.addColorStop(.7,'#2a2a2a');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c),G=new T.Group(),geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
 const spots=[['pelvis',.62,.34,.20],['chest',.62,.34,.20],['head',.34,.26,.16]];for(const k of 'LR')spots.push(['foot.'+k,.30,.20,.13],['toe.'+k,.32,.13,.09],['fingA.'+k,.23,.16,.09],['shin.'+k,.26,.20,.12],['fore.'+k,.24,.16,.10]);
 for(const [k,w,h,q] of spots){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:'#10161b',alphaMap:t,transparent:true,depthWrite:false,opacity:0}));m.scale.set(w,1,w);m.renderOrder=1;m.userData={k,h,q};G.add(m);}
 G.userData.up=f=>{G.children.forEach((m,i)=>{const {k,h,q}=m.userData,p=f.P[k],a=p?Math.max(0,Math.min(1,1-(p.y-q)/h)):0;m.visible=a>.02;if(!m.visible)return;m.position.set(p.x,.0015+i*.00012,p.z);m.material.opacity=a*a*.62;});};return G;}
let THEME={wall:'#c3cbcf',floor:'#a4aeb4',mat:'#c9d0d4'};
export class Viewer{
 constructor(canvas,buf,opts={}){
  THEME={...THEME,...opts.theme};this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!opts.shot});this.r.setPixelRatio(opts.dpr||Math.min(window.devicePixelRatio||1,2));this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFShadowMap;this.r.toneMapping=T.ACESFilmicToneMapping;this.r.toneMappingExposure=1.02;
  const s=this.s=new T.Scene();s.add(new T.HemisphereLight('#f4f8ff','#8d8378',.55));s.environment=studio(this.r);s.environmentIntensity=.62;const k=this.key=new T.DirectionalLight('#fff1e0',2.9);k.position.set(1.8,3.6,2.4);k.castShadow=true;k.shadow.mapSize.set(opts.shot?2048:1024,opts.shot?2048:1024);Object.assign(k.shadow.camera,{left:-1.8,right:1.8,top:2.2,bottom:-1.8,near:.5,far:9});k.shadow.radius=5;k.shadow.bias=-.0006;k.shadow.normalBias=.015;s.add(k,k.target);const rim=new T.DirectionalLight('#eaf2ff',1.9);rim.position.set(-2.4,2.2,-2.4);s.add(rim);this.rim=rim;
  const fl=mesh(new T.CircleGeometry(2.1,72),new T.MeshLambertMaterial({color:THEME.floor,emissive:'#4a5054',transparent:true,alphaMap:fade(),depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.y=-.002;fl.castShadow=false;s.add(fl);this.floor=fl;this.spots=contact();s.add(this.spots);
  this.fig=new Figure(buf);s.add(this.fig.mesh);this.cam=new T.PerspectiveCamera(26,1,.1,30);this.az=0;this.el=0;this.shot=!!opts.shot;
 }
 /* other body in the same picture; load() has to follow */
 body(buf){const f=this.fig;this.s.remove(f.mesh);f.geo.dispose();f.mesh.material.dispose();f.shoes.forEach(o=>{o.geometry.dispose();o.material.dispose();});this.fig=new Figure(buf);this.s.add(this.fig.mesh);if(this.tail){this.s.remove(this.tail);this.tail=null;}}
 load(id,pri,sec){
  const m=typeof id==='string'?MOVES[id]:id;this.m=m;this.A=m.a;const bb0=m.b||{};if(bb0.legR&&!m.a.legR)this.A={...this.A,legR:m.a.leg};if(bb0.armR&&!m.a.armR)this.A={...this.A,armR:m.a.arm};this.B=merge(this.A,bb0);(this.props||[]).forEach(p=>this.s.remove(p));this.props=(m.props||[]).map(makeProp);this.props.forEach(p=>this.s.add(p));this.fig.paint(pri||m.pri||[],sec||m.sec||[],THEME);this.fig.dress(this.dressed);if(this.hat){this.s.remove(this.hat);this.hat=null;}if(OUTFIT.hat){this.hat=makeHat(this.fig,OUTFIT);this.s.add(this.hat);}if(this.tail){this.s.remove(this.tail);this.tail=null;}if(this.fig.fem){this.tail=makeTail(this.fig,OUTFIT);this.s.add(this.tail);}this.az=m.cam?.[0]??38;this.el=m.cam?.[1]??10;this.pl=null;this.bf=undefined;this.fig.life.set(0,.4,0,0);
  // frame both end positions
  const bb=new T.Box3();[0,.5,1].forEach(t=>{this.at(t);for(const k in this.fig.P)bb.expandByPoint(this.fig.P[k]);for(const g of Object.values(this.fig.grip))bb.expandByPoint(g.p);});bb.expandByScalar(.10);if(this.hat)bb.max.y+=.09;bb.min.y=Math.min(bb.min.y,0);this.box=bb;this.c=bb.getCenter(V());this.rad=bb.getSize(V());
 }
 /* what kind of movement is it: lifting is brisk, lowering takes its time, walking never stops */
 plan(){
  const m=this.m,P=m.props||[],h=t=>{this.at(t);const f=this.fig,w=P.some(p=>/barbell|dumbbell|cable|handles|ball/.test(p.t));return w&&f.grip.L?(f.grip.L.p.y+f.grip.R.p.y)/2:f.P.chest.y+f.P.pelvis.y*.5;},a=h(0),b=h(1),cab=P.find(p=>p.t==='cable');let up=b-a;if(cab&&cab.to&&cab.to[1]>Math.max(a,b))up=-up;if(P.some(p=>p.t==='handles'))up=1;
  let far=0;this.at(0);const p0={};for(const k in this.fig.P)p0[k]=this.fig.P[k].clone();this.at(1);for(const k in this.fig.P)far=Math.max(far,p0[k].distanceTo(this.fig.P[k]));
  const gait=!!(m.a.legR&&m.b?.legR&&m.a.leg.ball&&m.a.legR.ball&&m.b.leg?.ball&&Math.abs(m.a.leg.ball[2]-m.b.leg.ball[2])>.3);
  const y=l=>l?.ball?.[1]??0,air=!P.length&&y(this.B.leg)-y(this.A.leg)>.05&&!m.b?.legR,run=!!m.run,still=far<.05;
  this.pl={up:Math.abs(up)<.02?0:Math.sign(up),far,gait,still,air,per:gait?1.2:run?.78:air?(y(this.B.leg)<.2?.62:2.5):still?4.4:3.2};
 }
 /* s = seconds since the start. per = seconds for one repetition */
 move(s,per,o={}){
  const L=this.fig.life,pl=this.pl||(this.plan(),this.pl);per=per||pl.per;const J=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(10+x*(6*x-15))};let t,dir,eff,con;
  if(pl.gait){const u=s/per%1;t=(1-Math.cos(u*2*Math.PI))/2;dir=u<.5?1:-1;eff=.5;con=.5;}
  else if(pl.still||o.hold){const u=s/4.4*2*Math.PI;t=(1-Math.cos(u*(pl.still?1:.8)))/2;dir=Math.sin(u)>0?1:-1;eff=.6+.25*Math.sin(s*1.7);con=.7+.05*Math.sin(s*7.3);}
  else if(pl.air){/* a jump: push off, fly, land softly, wait */const u=s/per%1,q=per<1,f=q?.36:.17,x=u<f?u/f:u<2*f?1-(u-f)/f:-1;t=x<0?0:1-Math.pow(1-Math.pow(x,1.35),2);dir=u<f?1:u<2*f?-1:0;this.dip=x<0?Math.sin(Math.PI*Math.min(1,(u-2*f)/(q?.28:.26)))*(q?.018:.045):0;con=t;eff=x<0?.5:1-t*.5;}
  else{const quick=per<1.4,rep=Math.floor(s/per),R=k=>{const x=Math.sin((rep+1)*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);},
    /* no two repetitions are the same: a little faster, slower, deeper */
    v0=(R(1)-.5)*.07,w=quick?[.46,.03,.48]:pl.up>0?[.35+v0*.5,.07+R(2)*.05,.47+v0*.6]:pl.up<0?[.47+v0,.025+R(2)*.05,.36-v0*.5]:[.41+v0*.6,.05+R(2)*.05,.42-v0*.5],u=s/per%1,[a,b,c]=w,top=1-(quick?0:R(3)*.045),
    /* the hard point: after the start the weight slows down for a moment before it goes on */
    heavy=(this.m.props||[]).some(p=>/barbell|dumbbell|pullbar|pbars/.test(p.t))?.030:.014,H=x=>{x=Math.max(0,Math.min(1,x));const q=J(x);return q+heavy*Math.sin(Math.PI*2*q)*Math.sin(Math.PI*x);};
   const E1=pl.up>=0?H:J,E2=pl.up>=0?J:H;if(u<a){t=E1(u/a)*top;dir=1;}else if(u<a+b){t=top;dir=0;}else if(u<a+b+c){t=(1-E2((u-a-b)/c))*top;dir=-1;}else{t=0;dir=0;}
   const lift=pl.up>=0?dir>0:dir<0;con=pl.up>=0?t:1-t;eff=lift?.35+.65*Math.sin(Math.PI*t):.25+.35*Math.sin(Math.PI*t);}
  /* breath: out while lifting, in while lowering */
  const bf=pl.still||o.hold||pl.gait?Math.sin(s*2*Math.PI/(pl.gait?2.4:4.4)):-(pl.up>=0?1:-1)*(2*t-1)*.75;this.bf=(this.bf??bf)+(bf-(this.bf??bf))*.12;
  const k=Math.floor(s/3.7),bt=s-k*3.7-(.6+2.4*((k*.618)%1)),bl=o.calm?0:Math.max(0,1-Math.abs(bt-.08)/.08);
  this.eff=eff;L.set(this.bf,con,eff,Math.min(1,bl*1.4));this.at(t,dir,s);return t;
 }
 at(t,dir,s){const D=dir||0,mv=s!==undefined,q=lerp(this.A,this.B,t),k=this.m.arc;
  if(mv){const w=Math.sin(Math.PI*t),c=x=>Math.max(0,Math.min(1,x)),l=(a,b,u)=>lerp(a,b,u);
   /* the body leads, the head follows: nobody moves every joint at the same moment */
   if(!this.pl.gait&&!this.pl.still){const A=this.A,B=this.B;if(A.spine)q.spine=l(A.spine,B.spine,c(t+D*.05*w));if(A.head!==undefined)q.head=l(A.head,B.head,c(t-D*.09*w));}
   q.spine=(q.spine||[0,0,0]).slice();q.spine[0]-=this.bf*.9;q.spine[2]+=Math.sin(s*.83)*.35;q.look=Math.sin(s*.47)*2.2+Math.sin(s*1.13)*.9;q.head=(q.head||0)+Math.sin(s*.71)*.8;
   if(q.hip&&!this.pl.still){q.hip=q.hip.slice();q.hip[0]+=Math.sin(s*.9)*.0025;}
   if(this.m===MOVES.stand&&q.hip){const x=Math.sin(s*.55)*.75+Math.sin(s*.23)*.25;q.hip=[x*.022,q.hip[1]-.004*x*x,q.hip[2]];q.roll=(q.roll||0)+x*1.5;q.spine[2]-=x*2.1;}
   /* left and right are never exactly together, and under load the body works and trembles a little */
   if(!this.pl.gait&&!this.pl.air){const e=this.eff||0,P=this.m.props||[],free=!P.length||P.some(p=>p.t==='dumbbell'&&p.one!=='mid'),n=(a,b)=>Math.sin(s*a+b)*.6+Math.sin(s*a*1.71+b*2.3)*.4;
    if(!this.m.b?.armR&&q.arm?.at&&!this.pl.still&&P.some(p=>p.t==='dumbbell'&&!p.one)){const u=c(t-D*.035*w+.008*n(1.3,1)),A=lerp(this.A,this.B,u).arm;if(A){const kk=this.m.arc,h=Math.sin(Math.PI*u);q.armR=kk?{...A,at:A.at.map((v,i)=>v+kk[i]*h)}:A;}}
    if(free&&q.arm?.at&&(P.length||this.pl.far>.5)&&!/box|wall/.test(P.map(p=>p.t).join())){const j=a=>({...a,at:[a.at[0]+n(2.1,.4)*.003,a.at[1]+n(1.7,2)*.003+Math.sin(s*57)*.0009*e,a.at[2]+n(1.9,4)*.004]});if(this.A.arm&&this.A.arm.at[1]>.3||P.length)q.arm=j(q.arm);}
    if(this.B.hip&&this.A.hip&&Math.abs(this.B.hip[1]-this.A.hip[1])>.15&&q.hip){q.hip=[q.hip[0]+.007*w*n(1.1,3),q.hip[1]+Math.sin(s*51)*.0007*e,q.hip[2]+.004*n(.8,1)];q.roll=(q.roll||0)+.7*w*n(.9,2);
     /* the hips start first when standing up, the chest follows */if(this.pl.up<0&&D<0)q.pitch=(q.pitch||0)+3.2*w;}}
   if(this.pl.air&&this.dip){q.hip=q.hip.slice();q.hip[1]-=this.dip;}
   if(this.m.swing&&q.legR?.fk){q.legR={...q.legR,fk:[q.legR.fk[0],q.legR.fk[1]+this.m.swing*w,q.legR.fk[2]]};}
   if(this.pl.gait){/* the foot that comes forward is lifted, hips rise over the standing leg and turn, arms swing against the legs */
    const sw=D>0?'legR':'leg',f=q[sw],run=this.m.run,up=(run?.20:.085)*Math.sin(Math.PI*(D>0?t:1-t));if(f?.ball)q[sw]={...f,ball:[f.ball[0],f.ball[1]+up,f.ball[2]],heel:(f.heel||0)+(run?46:24)*w*(1-.4*(D>0?t:1-t))};
    q.hip=q.hip.slice();q.hip[1]+=.024*w+.012;q.hip[0]+=(D>0?1:-1)*.016*w;q.yaw=(q.yaw||0)+(1-2*t)*-5;q.spine[1]+=(1-2*t)*9;
    if(!this.m.props?.length&&q.arm?.at&&!run){const z=(1-2*t)*.20,A2=q.arm,mk=v=>({...A2,at:[A2.at[0]-.01,A2.at[1]-.085+v*v*1.1+Math.max(0,v)*.12,A2.at[2]-.05+v],palm:[-1,0,.05],curl:.33});q.arm=mk(-z);q.armR=mk(z);}}}
  if(k){const u=Math.sin(Math.PI*t),f=a=>a&&({...a,at:a.at.map((v,i)=>v+k[i]*u)});q.arm=f(q.arm);q.armR=f(q.armR);}for(const [k,w] of [['armR',this.m.arcR],['arm',this.m.arcL]])if(w&&q[k]){const u=Math.sin(Math.PI*t);q[k]={...q[k],at:q[k].at.map((v,i)=>v+w[i]*u)};}const kh=this.m.arcHip;if(kh){const u=Math.sin(Math.PI*t);q.hip=q.hip.map((v,i)=>v+kh[i]*u);}this.fig.pose(q);this.hat?.userData.up(this.fig);if(this.tail){if(s===undefined)this.tail.userData.reset();this.tail.userData.up(this.fig);}(this.props||[]).forEach(p=>{p.userData.up?.(this.fig);});this.spots.visible=this.floor.visible;this.spots.userData.up(this.fig);}
 size(w,h){this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();}
 draw(){
  const a=this.az*D,e=this.el*D,v=V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),z=this.rad,wd=Math.abs(Math.cos(a))*z.x+Math.abs(Math.sin(a))*z.z,hg=z.y*Math.cos(e)+Math.sin(e)*Math.max(z.x,z.z)*.6,f=Math.tan(13*D);let dist=Math.max(hg/2/f,wd/2/f/this.cam.aspect)*1.06*(this.m.zoom||(z.y<1?1-.14*Math.abs(Math.sin(a)):1))+(Math.abs(Math.sin(a))*z.x+Math.abs(Math.cos(a))*z.z)*.35;dist/=this.zoom||1;
  this.cam.position.copy(this.c).addScaledVector(v,dist);this.cam.lookAt(this.c);this.key.position.set(this.c.x+Math.sin(a+.6)*2.6,this.c.y+3.2,this.c.z+Math.cos(a+.6)*2.6);this.key.target.position.copy(this.c);this.rim.position.set(this.c.x+Math.sin(a+3.7)*2.6,this.c.y+2.2,this.c.z+Math.cos(a+3.7)*2.6);this.floor.position.set(this.c.x,-.002,this.c.z);this.props?.forEach((o,i)=>{const p=this.m.props[i];if(p.t==='wall')o.visible=!o.userData.hide&&((this.cam.position.z-p.z)*(0-p.z)>-.05);}); // never look at the back of a wall
  this.r.render(this.s,this.cam);if(!this.shot)this.pace();
 }
 /* slow phones: fewer pixels first, then smaller shadows, so the movement stays smooth */
 pace(){const n=performance.now(),d=n-(this.pt||n);this.pt=n;if(d<=0||d>400)return;const q=this.pq=this.pq||{n:0,s:0,l:0};if(q.l>1)return;q.n++;if(q.n>8)q.s+=d;if(q.n<48)return;if(q.s/(q.n-8)>30){q.l++;const z=this.r.getSize(new T.Vector2());if(q.l===1)this.r.setPixelRatio(Math.min(this.r.getPixelRatio(),1.25));else{this.r.setPixelRatio(1);const k=this.key.shadow;k.mapSize.set(512,512);k.map?.dispose();k.map=null;}this.r.setSize(z.x,z.y,false);}q.n=q.s=0;}
 dispose(){this.r.dispose();this.r.forceContextLoss?.();}
}
export {MOVES,findMove,musclesFor};
