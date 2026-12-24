// MFit 3D: posable training figure. Body mesh: MakeHuman base mesh (CC0). Rendering: three.js (MIT).
import * as T from 'three';
import {MOVES,findMove,musclesFor} from './moves.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=Math.PI/180,Q=()=>new T.Quaternion();
const lerp=(a,b,t)=>{if(typeof a==='number')return a+((b??a)-a)*t;if(Array.isArray(a))return a.map((x,i)=>lerp(x,b?.[i],t));if(a&&typeof a==='object'){const o={};for(const k in a)o[k]=lerp(a[k],b?.[k],t);return o;}return a;};
export const merge=(a,b)=>{if(b===undefined)return a;if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){const o={...a};for(const k in b)o[k]=merge(a[k],b[k]);return o;}return b;};
const basis=(x,n)=>{const X=x.clone().normalize(),Z=n.clone().addScaledVector(X,-n.dot(X)).normalize(),Y=Z.clone().cross(X);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));};
const map=(x0,n0,x1,n1)=>basis(x1,n1).multiply(basis(x0,n0).invert());
const axis=(v,d)=>new T.Quaternion().setFromAxisAngle(v,d*D);
const X_=V(1,0,0),Y_=V(0,1,0),Z_=V(0,0,1);

/* clothes: {shorts,top,sleeves,shoes,hat,hatColor}; the top is only worn when dressed is on, so muscles stay visible in the exercises */
let OUTFIT={};export const setOutfit=o=>{OUTFIT=o||{};};
export class Figure{
 constructor(buf){
  const dv=new DataView(buf),hl=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let o=4+hl;const n=h.n,al=()=>{o+=(4-o%4)%4};
  const ps=new Int16Array(buf,o,n*3);o+=n*6;al();const ns=new Int8Array(buf,o,n*3);o+=n*3;al();const si=new Uint8Array(buf,o,n*4);o+=n*4;const sw=new Uint8Array(buf,o,n*4);o+=n*4;this.info=new Uint8Array(buf,o,n*4);o+=n*4;const ix=new Uint16Array(buf,o,h.t*3);
  const g=this.geo=new T.BufferGeometry(),pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=ps[i]/8192;
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(ns),3,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(si),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(sw),4,true));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));g.setIndex(new T.BufferAttribute(new Uint16Array(ix),1));
  this.names=h.names;this.R={};this.bones={};const list=[],inv=[];
  h.names.forEach((k,i)=>{const r=this.R[k]=V(...h.R[i]),b=new T.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;this.bones[k]=b;list.push(b);inv.push(new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z));});
  this.mesh=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}));this.mesh.bind(new T.Skeleton(list,inv),new T.Matrix4());this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;
  const R=this.R;this.L={};
  for(const s of 'LR'){const m=s==='L'?1:-1,a=R['arm.'+s],f=R['fore.'+s],w=R['hand.'+s],fa=R['fingA.'+s],th=R['thigh.'+s],sh=R['shin.'+s],ft=R['foot.'+s],to=R['toe.'+s];
   const ua=f.clone().sub(a),fo=w.clone().sub(f),hd=fa.clone().sub(w),thD=sh.clone().sub(th),shD=ft.clone().sub(sh);
   const thumb=R['thumb.'+s].clone().sub(w);let palm=hd.clone().cross(thumb).normalize();if(palm.y>0)palm.negate();if(palm.x*m>0&&Math.abs(palm.x)>Math.abs(palm.y))palm.negate();
   this.L[s]={ua,fo,hd,palm,hinge:ua.clone().cross(fo).normalize(),l1:ua.length(),l2:fo.length(),thD,shD,k:V(1,0,0),t1:thD.length(),t2:shD.length(),foot:ft.clone().sub(to)};}
 }
 /* clothes are cut per pixel: neckline, sleeve end, armhole and sock line as smooth fields in the rest position */
 dress(on){
  const o=OUTFIT,g=this.geo;
  if(!this.U){
   const n=this.names,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,ps=g.attributes.position.array,N=ps.length/3,A=new Float32Array(N*4),R=this.R,a=R['arm.L'],L=R['fore.L'].clone().sub(a),C=V(0,R.neck.y+.008,.022);
   for(let i=0;i<N;i++){let w=0;for(let j=0;j<4;j++)if(/^(arm|fore|hand|fing|thumb)/.test(n[si[i*4+j]]))w+=sw[i*4+j]/255;const p=V(Math.abs(ps[i*3]),ps[i*3+1],ps[i*3+2]),u=p.clone().sub(a).dot(L)/L.lengthSq();
    A[i*4]=Math.min(p.distanceTo(C)-.094,(R.neck.y-.032-p.y)*1.5);A[i*4+1]=w>.5?.52-u:.3;A[i*4+2]=w>.6?-.06:p.distanceTo(a)-.088;A[i*4+3]=this.info[i*4]===2||p.y<R.pelvis.y-.1?-1:1;}
   g.setAttribute('aw',new T.BufferAttribute(A,4));const U=this.U={cT:{value:new T.Color()},cS:{value:new T.Color()},cF:{value:new T.Color()},on:{value:new T.Vector3()},fy:{value:R['foot.L'].y+.045}},mt=this.mesh.material;
   mt.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader='attribute vec4 aw;varying vec4 vW;varying float vY;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aw;vY=position.y;');
    q.fragmentShader='varying vec4 vW;varying float vY;uniform vec3 cT;uniform vec3 cS;uniform vec3 cF;uniform vec3 on;uniform float fy;float ed(float v){float w=max(fwidth(v),1e-5);return smoothstep(-w,w,v);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(on.x>.5){float b=ed(vW.x)*ed(vW.w);float hole=ed(vW.z);if(on.y>.5){float sl=b*ed(vW.y);diffuseColor.rgb=mix(diffuseColor.rgb,cS,sl);diffuseColor.rgb=mix(diffuseColor.rgb,cT,b*hole);}else diffuseColor.rgb=mix(diffuseColor.rgb,cT,b*hole);}\nif(on.z>.5)diffuseColor.rgb=mix(diffuseColor.rgb,cF,ed(fy-vY));');};mt.needsUpdate=true;
  }
  const U=this.U;U.on.value.set(on&&o.top?1:0,o.sleeves?1:0,o.shoes?1:0);U.cT.value.set(o.top||'#fff');U.cS.value.set(o.sleeve||o.top||'#fff');U.cF.value.set(o.shoes||'#fff');
 }
 paint(primary=[],secondary=[],theme={}){
  const c=this.geo.attributes.color,base=new T.Color(theme.skin||'#c3c8cb'),sh=new T.Color(theme.shorts||OUTFIT.shorts||'#23282b'),eye=new T.Color('#9aa0a3'),p=new T.Color(theme.primary||'#ff5a3c'),s=new T.Color(theme.secondary||'#ffb45c'),t=new T.Color();
  for(let i=0;i<c.count;i++){const m=this.info[i*4],r=this.info[i*4+1],v=this.info[i*4+2]/255;t.copy(m===2?sh:m===1?eye:base);if(m!==1){if(primary.includes(r))t.lerp(p,v*(m===2?.85:.95));else if(secondary.includes(r))t.lerp(s,v*.75);}c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;
 }
 /* heat: region -> 0..1, blends from skin to the given colour */
 heat(map,theme={}){
  const c=this.geo.attributes.color,base=new T.Color('#c3c8cb'),sh=new T.Color(OUTFIT.shorts||'#23282b'),lo=new T.Color(theme.lo||'#ffd27a'),hi=new T.Color(theme.hi||'#ff5a3c'),t=new T.Color(),q=new T.Color();
  for(let i=0;i<c.count;i++){const m=this.info[i*4],r=this.info[i*4+1],v=this.info[i*4+2]/255,h=map[r]||0;t.copy(m===2?sh:base);if(h>0&&m!==1){q.copy(lo).lerp(hi,h);t.lerp(q,v*(.45+.5*Math.min(1,h*1.6)));}c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;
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
  const hd=p.head||0;this.set('neck',g.clone().multiply(axis(X_,hd*.5)),this.child('chest','neck'));this.set('head',this.G.neck.clone().multiply(axis(X_,hd*.5)),this.child('neck','head'));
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
  const A=axis(ca,62*cu).multiply(hg);this.set('fingA.'+s,A,this.child('hand.'+s,'fingA.'+s));this.set('fingB.'+s,axis(ca,95*cu).multiply(A),this.child('fingA.'+s,'fingB.'+s));
  const w=T.MathUtils.smoothstep(cu,.5,.8),mix=(a,b)=>a+(b-a)*w; // closed grip: the thumb wraps around the bar
  this.set('thumb.'+s,axis(E.f,mix(-34,66)*cu*m).multiply(axis(ca,mix(18,8)*cu)).multiply(axis(E.pn,mix(0,-15)*cu*m)).multiply(hg),this.child('hand.'+s,'thumb.'+s));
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
const STEEL=()=>mat('#aeb6bb',.32,.75),IRON=()=>mat('#33393d',.55,.2),PAD=()=>mat('#3a4247',.75),LIME=()=>mat('#a8ee3c',.6),WOOD=()=>mat('#8d6f4f',.8);
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o;};
const cyl=(r,h,m,seg=28)=>mesh(new T.CylinderGeometry(r,r,h,seg),m);
const rbox=(w,h,d,m)=>{const r=Math.min(.02,w/3,h/3,d/3),s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r*.6,bevelThickness:r,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-2*r)/2);return mesh(g,m);};
const rod=(o,a,b)=>{const d=b.clone().sub(a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.scale.set(1,Math.max(l,.001),1);o.quaternion.setFromUnitVectors(Y_,d.normalize());};
const group=(...c)=>{const g=new T.Group();c.forEach(x=>g.add(x));return g;};
function makeProp(p){
 const at=(o,v,r)=>{if(v)o.position.set(...v);if(r)o.rotation.set(...r.map(x=>x*D));return o;};
 switch(p.t){
  case 'barbell':{const g=group();const b=cyl(.014,p.len||2.0,STEEL());b.rotation.z=Math.PI/2;g.add(b);for(const s of[-1,1]){[[.225,.045,.80],[.17,.035,.85]].forEach(([r,w,x])=>{const c=cyl(p.r||r,w,IRON(),44);c.rotation.z=Math.PI/2;c.position.x=s*x*(p.len||2)/2;g.add(c);});const k=cyl(.03,.05,LIME());k.rotation.z=Math.PI/2;k.position.x=s*.90*(p.len||2)/2;g.add(k);}
   g.userData.up=f=>{const a=f.grip.L.p,b=f.grip.R.p;g.position.copy(a).add(b).multiplyScalar(.5).add(V(...(p.off||[0,0,0])));g.quaternion.setFromUnitVectors(X_,a.clone().sub(b).normalize());};return g;}
  case 'dumbbell':{const one=()=>{const g=group(cyl(.015,.13,STEEL()));for(const s of[-1,1]){const h=mesh(new T.CylinderGeometry(.052,.052,.075,6),IRON());h.position.y=s*.10;g.add(h);}return g;};const L=one(),R=one(),g=p.one?group(L):group(L,R);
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
let THEME={wall:'#c3cbcf',floor:'#d3dadd',mat:'#c9d0d4'};
export class Viewer{
 constructor(canvas,buf,opts={}){
  THEME={...THEME,...opts.theme};this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!opts.shot});this.r.setPixelRatio(opts.dpr||Math.min(window.devicePixelRatio||1,2));this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFShadowMap;this.r.toneMapping=T.ACESFilmicToneMapping;this.r.toneMappingExposure=1.12;
  const s=this.s=new T.Scene();s.add(new T.HemisphereLight('#ffffff','#8b969c',1.7));const k=this.key=new T.DirectionalLight('#fff6ea',2.7);k.position.set(1.8,3.6,2.4);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-1.8,right:1.8,top:2.2,bottom:-1.8,near:.5,far:9});k.shadow.radius=5;k.shadow.bias=-.0006;k.shadow.normalBias=.015;s.add(k,k.target);const rim=new T.DirectionalLight('#cfe4ff',1.6);rim.position.set(-2.4,2.2,-2.4);s.add(rim);
  const fl=mesh(new T.CircleGeometry(1.5,72),new T.MeshStandardMaterial({color:THEME.floor,roughness:1}));fl.rotation.x=-Math.PI/2;fl.position.y=-.002;fl.castShadow=false;s.add(fl);this.floor=fl;
  this.fig=new Figure(buf);s.add(this.fig.mesh);this.cam=new T.PerspectiveCamera(26,1,.1,30);this.az=0;this.el=0;
 }
 load(id,pri,sec){
  const m=typeof id==='string'?MOVES[id]:id;this.m=m;this.A=m.a;const bb0=m.b||{};if(bb0.legR&&!m.a.legR)this.A={...this.A,legR:m.a.leg};if(bb0.armR&&!m.a.armR)this.A={...this.A,armR:m.a.arm};this.B=merge(this.A,bb0);(this.props||[]).forEach(p=>this.s.remove(p));this.props=(m.props||[]).map(makeProp);this.props.forEach(p=>this.s.add(p));this.fig.paint(pri||m.pri||[],sec||m.sec||[],THEME);this.fig.dress(this.dressed);if(this.hat){this.s.remove(this.hat);this.hat=null;}if(OUTFIT.hat){this.hat=makeHat(this.fig,OUTFIT);this.s.add(this.hat);}this.az=m.cam?.[0]??38;this.el=m.cam?.[1]??10;
  // frame both end positions
  const bb=new T.Box3();[0,.5,1].forEach(t=>{this.at(t);for(const k in this.fig.P)bb.expandByPoint(this.fig.P[k]);for(const g of Object.values(this.fig.grip))bb.expandByPoint(g.p);});bb.expandByScalar(.10);if(this.hat)bb.max.y+=.09;bb.min.y=Math.min(bb.min.y,0);this.box=bb;this.c=bb.getCenter(V());this.rad=bb.getSize(V());
 }
 at(t){const q=lerp(this.A,this.B,t),k=this.m.arc;if(k){const u=Math.sin(Math.PI*t),f=a=>a&&({...a,at:a.at.map((v,i)=>v+k[i]*u)});q.arm=f(q.arm);q.armR=f(q.armR);}for(const [k,w] of [['armR',this.m.arcR],['arm',this.m.arcL]])if(w&&q[k]){const u=Math.sin(Math.PI*t);q[k]={...q[k],at:q[k].at.map((v,i)=>v+w[i]*u)};}const kh=this.m.arcHip;if(kh){const u=Math.sin(Math.PI*t);q.hip=q.hip.map((v,i)=>v+kh[i]*u);}this.fig.pose(q);this.hat?.userData.up(this.fig);(this.props||[]).forEach(p=>{p.userData.up?.(this.fig);});}
 size(w,h){this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();}
 draw(){
  const a=this.az*D,e=this.el*D,v=V(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),z=this.rad,wd=Math.abs(Math.cos(a))*z.x+Math.abs(Math.sin(a))*z.z,hg=z.y*Math.cos(e)+Math.sin(e)*Math.max(z.x,z.z)*.6,f=Math.tan(13*D),dist=Math.max(hg/2/f,wd/2/f/this.cam.aspect)*1.06*(this.m.zoom||(z.y<1?1-.14*Math.abs(Math.sin(a)):1))+(Math.abs(Math.sin(a))*z.x+Math.abs(Math.cos(a))*z.z)*.35;
  this.cam.position.copy(this.c).addScaledVector(v,dist);this.cam.lookAt(this.c);this.key.position.set(this.c.x+Math.sin(a+.6)*2.6,this.c.y+3.2,this.c.z+Math.cos(a+.6)*2.6);this.key.target.position.copy(this.c);this.floor.position.set(this.c.x,-.002,this.c.z);this.props?.forEach((o,i)=>{const p=this.m.props[i];if(p.t==='wall')o.visible=!o.userData.hide&&((this.cam.position.z-p.z)*(0-p.z)>-.05);}); // never look at the back of a wall
  this.r.render(this.s,this.cam);
 }
 dispose(){this.r.dispose();this.r.forceContextLoss?.();}
}
export {MOVES,findMove,musclesFor};
