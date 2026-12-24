# Recipe pictures for MFit, modelled and rendered with Blender (Cycles). usage: python food.py OUT [names] [res] [samples]
import bpy, sys, math, random
from mathutils import Vector, noise
R=random.Random(7)
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
M={}
def mat(name,c1,c2=None,rough=.5,scale=6,sss=.12,bump=.0,bscale=30,coat=0,kind='noise',lo=.4,hi=.6):
    if name in M:return M[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value=rough;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.08,.05,.03);b.inputs['Subsurface Scale'].default_value=.6;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if c2:
        tc=n.new('ShaderNodeTexCoord');oi=n.new('ShaderNodeObjectInfo');ad=n.new('ShaderNodeVectorMath');ad.operation='ADD';l.new(tc.outputs['Object'],ad.inputs[0]);mu=n.new('ShaderNodeVectorMath');mu.operation='SCALE';mu.inputs[3].default_value=9;co=n.new('ShaderNodeCombineXYZ');l.new(oi.outputs['Random'],co.inputs[0]);l.new(co.outputs[0],mu.inputs[0]);l.new(mu.outputs[0],ad.inputs[1])
        if kind=='wave':t=n.new('ShaderNodeTexWave');t.inputs['Scale'].default_value=scale;t.inputs['Distortion'].default_value=2.2;t.inputs['Detail'].default_value=2;l.new(tc.outputs['Object'],t.inputs['Vector']);f=t.outputs['Fac']
        else:t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=6;l.new(ad.outputs[0],t.inputs['Vector']);f=t.outputs[0]
        r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=lo;r.color_ramp.elements[1].position=hi;r.color_ramp.elements[0].color=lin(c1);r.color_ramp.elements[1].color=lin(c2);l.new(f,r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=lin(c1)
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bscale;t.inputs['Detail'].default_value=5;bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;tc2=n.new('ShaderNodeTexCoord');l.new(tc2.outputs['Object'],t.inputs['Vector']);l.new(t.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    M[name]=m;return m
def obj(name,verts,faces,m,smooth=True,sub=0,solid=0):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    for x in (m if isinstance(m,list) else [m]):me.materials.append(x)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if solid:s=o.modifiers.new('s','SOLIDIFY');s.thickness=solid;s.offset=0
    if sub:s=o.modifiers.new('u','SUBSURF');s.levels=s.render_levels=sub
    return o
def ball(seg=20,ring=12,f=None):
    v=[(0,0,1)];fa=[]
    for i in range(1,ring):
        a=math.pi*i/ring
        for j in range(seg):b=2*math.pi*j/seg;v.append((math.sin(a)*math.cos(b),math.sin(a)*math.sin(b),math.cos(a)))
    v.append((0,0,-1));L=len(v)-1
    for j in range(seg):fa.append((0,1+j,1+(j+1)%seg));fa.append((L,L-seg+(j+1)%seg,L-seg+j))
    for i in range(ring-2):
        for j in range(seg):a=1+i*seg+j;b=1+i*seg+(j+1)%seg;fa.append((a,a+seg,b+seg,b))
    if f:v=[tuple(f(Vector(p))) for p in v]
    return v,fa
def put(o,p,rot=(0,0,0),s=1):o.location=p;o.rotation_euler=rot;o.scale=(s,s,s) if isinstance(s,(int,float)) else s;return o
def copy(o,p,rot=(0,0,0),s=1):c=o.copy();bpy.context.collection.objects.link(c);return put(c,p,rot,s)
def hide(o):o.hide_render=True;o.location=(0,0,-50);return o
P={}
def proto(k,f):
    if k not in P:P[k]=hide(f())
    return P[k]
def inst(k,f,p,rot=(0,0,0),s=1):o=copy(proto(k,f),p,rot,s);o.hide_render=False;return o
def lathe(prof,m,seg=96,name='l'):
    v=[];fa=[];n=len(prof)
    for j in range(seg):
        a=2*math.pi*j/seg
        for r,z in prof:v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(seg):
        for i in range(n-1):a=j*n+i;b=((j+1)%seg)*n+i;fa.append((a,b,b+1,a+1))
    return obj(name,v,fa,m)
# ---------- dishes ----------
def bowl(c='#2b3438'):
    lathe([(0,.0),(.45,.0),(.5,.02),(.52,.06),(.8,.2),(1.02,.42),(1.12,.66),(1.135,.69),(1.12,.71),(1.09,.69),(1.0,.46),(.78,.26),(.5,.12),(0,.1)],mat('ceramic'+c,c,rough=.28,sss=0,coat=.5));return .62
def plate(c='#f3f1ec'):
    lathe([(0,0),(.7,0),(.75,.03),(1.1,.09),(1.32,.17),(1.335,.185),(1.32,.2),(1.08,.13),(.95,.085),(0,.075)],mat('plate'+c,c,rough=.25,sss=0,coat=.6));return .08
def dome(z0,h,R0,m,amp=.02,f=5,seg=72,ring=22):
    v=[(0,0,z0+h)];fa=[]
    for i in range(1,ring+1):
        r=R0*i/ring
        for j in range(seg):
            a=2*math.pi*j/seg;x,y=r*math.cos(a),r*math.sin(a);v.append((x,y,z0+h*(1-(r/R0)**2)+amp*noise.noise(Vector((x*f,y*f,3)))))
    for j in range(seg):fa.append((0,1+j,1+(j+1)%seg))
    for i in range(ring-1):
        for j in range(seg):a=1+i*seg+j;b=1+i*seg+(j+1)%seg;fa.append((a,a+seg,b+seg,b))
    return obj('dome',v,fa,m)
class Top:  # surface to place food on
    def __init__(s,z0,h,R0):s.z0,s.h,s.R=z0,h,R0
    def z(s,x,y):return s.z0+s.h*max(-.3,1-(x*x+y*y)/s.R**2)
    def pt(s,a0,a1,r0,r1):a=math.radians(R.uniform(a0,a1));r=math.sqrt(R.uniform(r0*r0,r1*r1));return r*math.cos(a),r*math.sin(a)
    def many(s,k,f,n,a0,a1,r0,r1,sc=1,up=.02,layers=1,flat=0,var=.15):
        for i in range(n):
            x,y=s.pt(a0,a1,r0,r1);q=R.random()*(layers-1)*up*1.6;rt=(R.uniform(-flat,flat),R.uniform(-flat,flat),R.uniform(0,6.3)) if flat else (R.uniform(0,6.3),R.uniform(0,6.3),R.uniform(0,6.3));inst(k,f,(x,y,s.z(x,y)+up+q),rt,sc*R.uniform(1-var,1+var))
def ell(m,a,b,c,seg=12,ring=8,fn=None):
    def f():v,fa=ball(seg,ring,(lambda p:fn(p) if fn else p));return obj('e',[(x*a,y*b,z*c) for x,y,z in v],fa,m)
    return f
rice=lambda:ell(mat('rice','#fbf0d6','#fffaea',.45,sss=.35),.034,.012,.011,10,6)()
def rbox(m,a,b,c,amp=.02,fr=4,sub=2,seg=14):
    def f():
        def g(p):
            q=Vector([math.copysign(abs(t)**.42,t) for t in p]);k=max(abs(q.x),abs(q.y),abs(q.z));q=q*(.82+.18/k)
            d=noise.noise(q*fr)*amp;return (q.x*a*(1+d*2),q.y*b*(1+d*2),q.z*c+d*c*3)
        v,fa=ball(28,16,g);return obj('b',v,fa,m)
    return f
def chickenmat():
    if 'chick' in M:return M['chick']
    m=mat('chick','#c9803a','#f0cf98',.42,scale=5,sss=.2,bump=.35,bscale=26,coat=.25,lo=.36,hi=.62);n=m.node_tree.nodes;l=m.node_tree.links;b=next(x for x in n if x.type=='BSDF_PRINCIPLED');src=b.inputs['Base Color'].links[0].from_socket
    w=n.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=2.1;w.inputs['Distortion'].default_value=.8;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],w.inputs['Vector']);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.78;r.color_ramp.elements[1].position=.93;ge=n.new('ShaderNodeNewGeometry');sp=n.new('ShaderNodeSeparateXYZ');l.new(ge.outputs['Normal'],sp.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.use_clamp=True;l.new(w.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],mu.inputs[0]);l.new(sp.outputs[2],mu.inputs[1])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[7].default_value=lin('#4a2410');l.new(mu.outputs[0],mx.inputs[0]);l.new(src,mx.inputs[6]);l.new(mx.outputs[2],b.inputs['Base Color']);return m
def chicken_row(T,ang,r=.45,n=6,s=1,spread=.155,cx=None,cy=None):
    a=math.radians(ang);cx=r*math.cos(a) if cx is None else cx;cy=r*math.sin(a) if cy is None else cy;t=a+math.pi/2
    for i in range(n):
        u=(i-(n-1)/2)*spread*s;x=cx+u*math.cos(t);y=cy+u*math.sin(t);inst('chi',rbox(chickenmat(),.30,.085,.12,.05,3),(x,y,T.z(x,y)+.10*s),(R.uniform(-.08,.08)+.5,R.uniform(-.06,.06),a+R.uniform(-.08,.08)),s*R.uniform(.93,1.04)*(1-.10*abs(i-(n-1)/2)/n*2))
def broccoli():
    v=[];fa=[];mi=[]
    def add(V,F,k):
        o=len(v);v.extend(V);fa.extend([tuple(i+o for i in f) for f in F]);mi.extend([k]*len(F))
    V,F=ball(14,8,lambda p:(p.x*.055*(1.3 if p.z>0 else 1),p.y*.055*(1.3 if p.z>0 else 1),p.z*.13));add(V,F,1)
    for i in range(26):
        t=i*2.399;h=1-i/26*.95;r=math.sqrt(1-h*h);c=Vector((r*math.cos(t)*.14,r*math.sin(t)*.14,.09+h*.085));q=R.uniform(.045,.06)
        V,F=ball(12,8,lambda p:Vector(p)*q*(1+.35*noise.noise(Vector(p)*4.5+c*40))+c);add(V,F,0)
    o=obj('br',v,fa,[mat('bro','#1f5a1c','#4f9a35',.6,scale=30,sss=.1,bump=.9,bscale=120),mat('brs','#a9c98a',rough=.5)]);o.data.polygons.foreach_set('material_index',mi);return o
def strip(m,w=.05,l=.26,cur=1.6,th=.018):
    def f():
        v=[];fa=[];n=16
        for i in range(n+1):
            a=cur*(i/n-.5);rr=l/cur
            for j in(-1,1):v.append((rr*math.sin(a),rr*(1-math.cos(a)),j*w/2*(1-.25*abs(i/n-.5)*2)))
        for i in range(n):fa.append((2*i,2*i+2,2*i+3,2*i+1))
        o=obj('st',v,fa,m,sub=2,solid=th);return o
    return f
pep=lambda c:strip(mat('pep'+c,c,rough=.25,sss=.2,coat=.6))
def blueberry():
    def g(p):
        if p.z>.8:p=Vector((p.x,p.y,p.z-.55*(p.z-.8)/.2*(1 if math.hypot(p.x,p.y)<.42 else .1)))
        return p*.075
    v,f=ball(22,18,g);return obj('bb',v,f,mat('blue','#1d2a5c','#5a6fae',.5,scale=9,sss=.05))
def raspberry():
    v=[];fa=[]
    for i in range(46):
        t=i*2.399;h=1-2*(i+.5)/58
        r=math.sqrt(max(0,1-h*h));c=Vector((r*math.cos(t)*.068,r*math.sin(t)*.068,h*.085));V,F=ball(10,7,lambda p:Vector(p)*.0205+c);o=len(v);v+=V;fa+=[tuple(a+o for a in x) for x in F]
    return obj('ra',v,fa,mat('rasp','#b3122f','#e2405a',.3,scale=5,sss=.35,coat=.3))
def strawberry():  # half, cut side up
    v=[];fa=[];n=28
    prof=lambda a:.115*(1-.22*math.cos(a))*(1+.12*math.cos(2*a))
    rings=8
    for i in range(rings+1):
        k=i/rings
        for j in range(n):a=2*math.pi*j/n;r=prof(a)*k;v.append((r*math.cos(a)*1.15,r*math.sin(a)*.9,.012*(1-k*k)))
    for i in range(rings):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;fa.append((a,a+n,b+n,b))
    nt=len(fa);o0=len(v)
    for i in range(1,rings+1):
        k=i/rings*math.pi/2
        for j in range(n):a=2*math.pi*j/n;r=prof(a)*math.cos(k);v.append((r*math.cos(a)*1.15,r*math.sin(a)*.9,-.09*math.sin(k)))
    base=rings*n
    for i in range(rings):
        for j in range(n):
            a=(base if i==0 else o0+(i-1)*n)+j;b=(base if i==0 else o0+(i-1)*n)+(j+1)%n;c=o0+i*n+j;d=o0+i*n+(j+1)%n;fa.append((a,c,d,b))
    m=bpy.data.materials.new('sbc');m.use_nodes=True;N=m.node_tree.nodes;l=m.node_tree.links;b=next(x for x in N if x.type=='BSDF_PRINCIPLED');tc=N.new('ShaderNodeTexCoord');g=N.new('ShaderNodeVectorMath');g.operation='LENGTH';l.new(tc.outputs['Object'],g.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=lin('#fbd9cf');e[1].position=.125;e[1].color=lin('#d3142a');x=e.new(.05);x.color=lin('#f5867c');l.new(g.outputs[1],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.3;b.inputs['Subsurface Weight'].default_value=.2;b.inputs['Subsurface Scale'].default_value=.05
    o=obj('sb',v,fa,[m,mat('sbs','#c8102a',rough=.3,coat=.4)]);o.data.polygons.foreach_set('material_index',[0]*nt+[1]*(len(fa)-nt));return o
def leaf(c1,c2,l=.2,w=.085,cur=.5,ruf=.0,name='lf',seg=16):
    def f():
        v=[];fa=[];n=seg;m=8
        for i in range(n+1):
            t=i/n;ww=w*math.sin(math.pi*min(1,t**.75*.98+.02))**.8
            for j in range(-m,m+1):
                s=j/m;x=(t-.5)*l*2;y=s*ww;z=-cur*(x*x)*1.6+abs(s)*ww*.35+ruf*math.sin(t*23+s*3)*abs(s)**2+ruf*.6*noise.noise(Vector((x*14,y*14,2)));v.append((x,y,z))
        k=2*m+1
        for i in range(n):
            for j in range(2*m):a=i*k+j;fa.append((a,a+k,a+k+1,a+1))
        return obj(name,v,fa,mat(name+'m',c1,c2,.38,scale=12,sss=.15,bump=.25,bscale=40,coat=.2),sub=1,solid=.004)
    return f
spinach=leaf('#1d5a1f','#3f8a35',.17,.1,.8,.01,'spin')
basil=leaf('#2c7a26','#55a63d',.10,.06,1.6,.0,'bas')
lettuce=leaf('#5fa336','#b6db74',.26,.2,.9,.05,'let',26)
def avocado():
    v=[];fa=[];n=24;m=12
    def sh(a):return .19*(1+.18*math.cos(a)),.13
    for s in(0,1):
        pass
    # crescent slice: outer egg minus stone
    for i in range(n+1):
        t=i/n;a=math.pi*(.02+.96*t)
        for j in range(m):
            b=2*math.pi*j/m;ro=.2*(1+.16*math.cos(a));ri=.105;mid=(ro+ri)/2;hw=(ro-ri)/2*(.55+.45*math.sin(a));rr=mid+hw*math.cos(b);v.append((rr*math.cos(a)*1.12,rr*math.sin(a),.03*math.sin(b)))
    for i in range(n):
        for j in range(m):a=i*m+j;b=i*m+(j+1)%m;fa.append((a,a+m,b+m,b))
    fa.append(tuple(range(m)));fa.append(tuple(n*m+j for j in range(m))[::-1])
    mt=bpy.data.materials.new('avo');mt.use_nodes=True;N=mt.node_tree.nodes;l=mt.node_tree.links;b=next(x for x in N if x.type=='BSDF_PRINCIPLED');tc=N.new('ShaderNodeTexCoord');g=N.new('ShaderNodeVectorMath');g.operation='LENGTH';l.new(tc.outputs['Object'],g.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.12;e[0].color=lin('#f0eb9c');e[1].position=.215;e[1].color=lin('#5f8f2a');x=e.new(.175);x.color=lin('#cfe07a');l.new(g.outputs[1],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.35;b.inputs['Coat Weight'].default_value=.3
    return obj('av',v,fa,mt)
def avo_fan(T,ang,r=.55,n=6,s=1):
    a=math.radians(ang)
    for i in range(n):
        t=a+math.radians((i-(n-1)/2)*9);x=(r)*math.cos(t);y=(r)*math.sin(t);inst('avo',avocado,(x,y,T.z(x,y)+.06+i*.006),(.55,0,t-math.pi/2+.2),s)
def tomato():  # half
    v,f=ball(28,18,lambda p:(p.x*.1,p.y*.1,(p.z if p.z<0 else p.z*.04)*.1));mt=bpy.data.materials.new('tomc');mt.use_nodes=True;N=mt.node_tree.nodes;l=mt.node_tree.links;b=next(x for x in N if x.type=='BSDF_PRINCIPLED');tc=N.new('ShaderNodeTexCoord');vo=N.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=17;l.new(tc.outputs['Object'],vo.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.18;e[0].color=lin('#f0a24a');e[1].position=.42;e[1].color=lin('#c4200f');l.new(vo.outputs[0],r.inputs[0]);g=N.new('ShaderNodeVectorMath');g.operation='LENGTH';l.new(tc.outputs['Object'],g.inputs[0]);q=N.new('ShaderNodeMath');q.operation='GREATER_THAN';q.inputs[1].default_value=.078;l.new(g.outputs[1],q.inputs[0]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';l.new(q.outputs[0],mx.inputs[0]);l.new(r.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=lin('#d3260f');l.new(mx.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.18;b.inputs['Coat Weight'].default_value=.7;b.inputs['Subsurface Weight'].default_value=.2;b.inputs['Subsurface Scale'].default_value=.05
    return obj('to',v,f,mt)
def cucumber():
    v=[];f=[];n=40
    for z in(-.012,.012):
        for k in(0,.55,.92,1):
            for j in range(n):a=2*math.pi*j/n;v.append((.115*k*math.cos(a),.115*k*math.sin(a),z))
    mt=bpy.data.materials.new('cu');mt.use_nodes=True;N=mt.node_tree.nodes;l=mt.node_tree.links;b=next(x for x in N if x.type=='BSDF_PRINCIPLED');tc=N.new('ShaderNodeTexCoord');g=N.new('ShaderNodeVectorMath');g.operation='LENGTH';l.new(tc.outputs['Object'],g.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.03;e[0].color=lin('#dcecb0');e[1].position=.112;e[1].color=lin('#2f6b22');x=e.new(.1);x.color=lin('#b9d98a');y=e.new(.06);y.color=lin('#c7e09a');l.new(g.outputs[1],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.22;b.inputs['Coat Weight'].default_value=.5
    for s in(0,4):
        for k in range(3):
            for j in range(n):a=(s+k)*n+j;c=(s+k)*n+(j+1)%n;f.append((a,a+n,c+n,c) if s else (a,c,c+n,a+n))
    for j in range(n):f.append((3*n+j,3*n+(j+1)%n,7*n+(j+1)%n,7*n+j))
    return obj('cu',v,f,mt)
salmonm=lambda:mat('salm','#ec6a35','#ffa877',.33,scale=3.6,sss=.3,bump=.25,bscale=18,coat=.45,kind='wave',lo=.72,hi=1)
def oat():v,f=ball(12,8,lambda p:(p.x*.045,p.y*.034,p.z*.008+.006*math.sin(p.x*3)));return obj('oa',v,f,mat('oat','#d9b077','#f4deb4',.7,scale=20,bump=.4,bscale=60))
def noodles(T,n=60,R0=.7,m=None,rad=.017,zs=.0,z2=.26):
    c=bpy.data.curves.new('n','CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=3;c.resolution_u=5
    for i in range(n):
        s=c.splines.new('NURBS');k=26;s.points.add(k-1);a=R.uniform(0,6.3);r=R.uniform(.1,R0*.8);cx,cy=R.uniform(-.14,.14),R.uniform(-.14,.14);h=R.random();w=R.choice((-1,1))
        for j in range(k):
            a+=w*.33;rr=r+.09*math.sin(j*.6+i)+.05*math.sin(j*1.7+i*2);x,y=cx+rr*math.cos(a),cy+rr*math.sin(a);d=math.hypot(x,y);s.points[j].co=(x,y,T.z0+zs+(z2*max(0,1-(d/R0)**2)+.03)*(.25+.75*h)+.018*math.sin(j*.9+i),1)
        s.use_endpoint_u=True;s.order_u=4
    o=bpy.data.objects.new('n',c);bpy.context.collection.objects.link(o);c.materials.append(m or mat('pasta','#eebf55','#f7d888',.35,scale=3,sss=.3,coat=.35));return o
def blob(m,x,y,z,r,h,amp=.25,f=3,sd=0):
    v,fa=ball(48,24,lambda p:(p.x*r*(1+amp*noise.noise(Vector((p.x*f*.6,p.y*f*.6,sd)))),p.y*r*(1+amp*noise.noise(Vector((p.x*f*.6,p.y*f*.6,sd+5)))),p.z*h*(1+amp*noise.noise(Vector((p.x*f*2,p.y*f*2,sd+9))))));return put(obj('bl',v,fa,m),(x,y,z))
def shrimp():
    v=[];fa=[];n=22;m=12
    for i in range(n+1):
        t=i/n;a=-.3+t*4.1;r=.062*(1-.62*t)*(1+.07*math.cos(t*38));c=Vector((.12*math.cos(a),.12*math.sin(a),0))
        for j in range(m):b=2*math.pi*j/m;d=Vector((math.cos(a),math.sin(a),0))*math.cos(b)*r+Vector((0,0,1))*math.sin(b)*r*.85;v.append(tuple(c+d))
    for i in range(n):
        for j in range(m):a=i*m+j;b=i*m+(j+1)%m;fa.append((a,a+m,b+m,b))
    fa.append(tuple(range(m))[::-1])
    for s in(-1,1):
        o=len(v);A=3.8;c=Vector((.12*math.cos(A),.12*math.sin(A),0));d=Vector((math.sin(-A)*-1,math.cos(A)*1,0));t=Vector((-math.sin(A),math.cos(A),0));p=Vector((math.cos(A),math.sin(A),0));v+=[tuple(c),tuple(c+t*.09+p*.05*s),tuple(c+t*.1+p*.012*s)];fa.append((o,o+1,o+2))
    return obj('sh',v,fa,mat('shr','#f0723f','#ffb592',.28,scale=9,sss=.35,coat=.6,kind='wave',lo=.45,hi=1),solid=.002)
def parm():v=[(-.1,-.03,0),(.1,-.035,.02),(.11,.03,0),(-.09,.035,.025),(0,-.034,.03),(0,.034,.025)];return obj('pa',v,[(0,4,5,3),(4,1,2,5)],mat('parm','#f7e6b0',rough=.5,sss=.3),sub=2,solid=.006)
corn=lambda:ell(mat('corn','#f2b51c','#ffd95a',.25,scale=8,sss=.3,coat=.5),.04,.032,.028,12,8)()
bean=lambda:ell(mat('bean','#1a1013',rough=.2,coat=.7,sss=0),.062,.036,.034,14,9,lambda p:Vector((p.x,p.y+.35*p.x*p.x,p.z)))()
eda=lambda:ell(mat('eda','#6fae3c','#a5d468',.3,scale=6,sss=.3,coat=.3),.05,.035,.03,14,9)()
sesame=lambda:ell(mat('ses','#f1dfb4',rough=.5),.013,.008,.004,8,6)()
chia=lambda:ell(mat('chi','#25211f',rough=.4),.009,.007,.006,8,6)()
herb=leaf('#2f7d28','#63b045',.022,.012,1,.0,'herb',6)
lentil=lambda:ell(mat('lent','#6f4a22','#a5702f',.4,scale=8,sss=.1),.036,.036,.016,12,7)()
def toast():
    v=[];f=[];n=48
    def out(a):x=math.cos(a);y=math.sin(a);e=.38;return .3*math.copysign(abs(x)**e,x),.27*math.copysign(abs(y)**e,y)+(.04 if y>0 else 0)
    rs=[(0,.05),(.55,.05),(.86,.05),(.97,.042),(1.0,.02),(1.0,-.02),(.97,-.042),(.5,-.05),(0,-.05)]
    for k,z in rs:
        for j in range(n):x,y=out(2*math.pi*j/n);v.append((x*k,y*k,z))
    for i in range(len(rs)-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;f.append((a,a+n,b+n,b))
    mi=[0 if i in(0,1) else 1 for i in range(len(rs)-1) for _ in range(n)];o=obj('toa',v,f,[mat('crumb','#c98a3c','#edc98a',.7,scale=4,bump=.8,bscale=45),mat('crust','#7a431a','#a5662c',.55,scale=6,bump=.3)]);o.data.polygons.foreach_set('material_index',mi);return o
def pancake():
    v=[];f=[];n=72;pr=[(0,.055),(.5,.055),(.8,.053),(.92,.045),(.985,.02),(1,0),(.985,-.02),(.92,-.045),(.8,-.053),(0,-.055)]
    for k,z in pr:
        for j in range(n):a=2*math.pi*j/n;q=1+.03*noise.noise(Vector((math.cos(a)*1.4,math.sin(a)*1.4,1)));v.append((.62*k*q*math.cos(a),.62*k*q*math.sin(a),z))
    for i in range(len(pr)-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;f.append((a,a+n,b+n,b))
    mi=[1 if i in(3,4,5,6) else 0 for i in range(len(pr)-1) for _ in range(n)];o=obj('pan',v,f,[mat('pantop','#a8591d','#d08a3c',.5,scale=2.4,bump=.2,bscale=40,lo=.3,hi=.7),mat('panside','#f0cf8c','#e3b465',.6,scale=8,bump=.4,bscale=40)]);o.data.polygons.foreach_set('material_index',mi);return o
cream=lambda:mat('cream','#fffdf8',rough=.35,sss=.4,coat=.25)
def swirl(z,R0=1.0,h=.05):
    v=[(0,0,z+h)];f=[];n=96;rg=40
    for i in range(1,rg+1):
        r=R0*i/rg
        for j in range(n):a=2*math.pi*j/n;v.append((r*math.cos(a),r*math.sin(a),z+h*(1-(r/R0)**4)+.022*math.sin(r*16-a*2)*(1-r/R0*.6)+.012*noise.noise(Vector((r*3*math.cos(a),r*3*math.sin(a),1)))))
    for j in range(n):f.append((0,1+j,1+(j+1)%n))
    for i in range(rg-1):
        for j in range(n):a=1+i*n+j;b=1+i*n+(j+1)%n;f.append((a,a+n,b+n,b))
    return obj('sw',v,f,cream())
def ricebase(z=.5,h=.24,R0=.98,n=2600):
    T=Top(z,h,R0);dome(z-.03,h,R0,mat('rice','#fbf0d6','#fffaea',.45,sss=.35),.03,8);T.many('rice',rice,n,0,360,0,.93,1.15,.012,2);return T
def ricepatch(x0,y0,r,h,z,n=1500):
    v,f=ball(40,20,lambda p:(p.x*r,p.y*r*.85,max(p.z,-.1)*h));put(obj('rp',v,f,mat('rice','#fbf0d6','#fffaea',.45,sss=.35)),(x0,y0,z))
    for i in range(n):
        a=R.uniform(0,6.3);q=math.sqrt(R.random())*.99;x=q*math.cos(a);y=q*math.sin(a);inst('rice',rice,(x0+x*r,y0+y*r*.85,z+h*math.sqrt(max(0,1-q*q))+.008),(R.uniform(0,6),R.uniform(0,6),R.uniform(0,6)),1.15)
def salad(T,a0,a1,r0,r1,n=12,s=1):T.many('let',lettuce,n,a0,a1,r0,r1,s,.05,3,.7)
# ---------- recipes ----------
def skyr(dark='#39464b'):
    z=bowl(dark);swirl(.56,1.04,.05);T=Top(.58,.04,1.04)
    T.many('oat',oat,150,150,235,.3,.92,1,.03,4);T.many('ras',raspberry,9,20,85,.35,.8,1.35,.07,1);T.many('bb',blueberry,24,-75,15,.3,.88,1.15,.06,2);T.many('sb',strawberry,7,90,150,.35,.82,1.25,.08,1,.5);T.many('chia',chia,170,235,290,.15,.85,1,.012);[inst('bas',basil,(.05+i*.1,.05-i*.03,.68),(0,-.2,i*2.1),1) for i in range(2)]
def reisbowl(extra=0,col='#e9e4da'):
    bowl(col);T=ricebase();chicken_row(T,200,.42,6,1.12)
    for i in range(9):x,y=T.pt(35,110,.3,.8);inst('bro',broccoli,(x,y,T.z(x,y)+.06),(R.uniform(-.4,.4),R.uniform(-.4,.4),R.uniform(0,6)),R.uniform(1.05,1.35))
    T.many('pr',pep('#d3210f'),13,-60,28,.3,.85,1,.07,3);T.many('py',pep('#f3b011'),9,-65,30,.3,.85,1,.07,3);T.many('ses',sesame,60,0,360,0,.85,1.2,.03)
def linsen():
    plate('#2d3639');T=Top(.12,.22,.95);dome(.08,.2,.95,mat('lent','#6f4a22','#a5702f',.4,scale=8,sss=.1),.04,7);T.many('lent',lentil,1500,0,360,0,.93,1,.015,2)
    tof=rbox(mat('tofu','#c98a3f','#f7e6bd',.5,scale=5,bump=.3,sss=.25,lo=.38,hi=.56),.095,.095,.095,.02,5)
    for i in range(15):x,y=T.pt(0,360,.08,.72);inst('tofu',tof,(x,y,T.z(x,y)+.11),(R.uniform(-.35,.35),R.uniform(-.35,.35),R.uniform(0,6)),1.05)
    T.many('spin',spinach,26,0,360,.1,.86,1.1,.06,2,.6);T.many('pr',pep('#d3210f'),11,0,360,.15,.8,.85,.09,2);T.many('car',cucslice('#ee7c1a','#f59a3a'),12,0,360,.2,.85,.62,.07,2,.5)
def cucslice(a,b):
    def f():v,fa=ball(24,10,lambda p:(p.x*.11,p.y*.11,max(-.18,min(.18,p.z))*.09));return obj('cs',v,fa,mat('cs'+a,a,b,.35,scale=10,sss=.25,coat=.3))
    return f
def wrap():
    b=rbox(mat('wood','#8a5a30','#b98550',.55,scale=2.2,sss=0,bump=.15,kind='wave',lo=.1,hi=.9),1.35,.8,.05,0,1)();put(b,(0,0,.05));T=Top(.1,0,9)
    tm=mat('tort','#e9cf9b','#c98f45',.65,scale=5,bump=.25,bscale=14,lo=.55,hi=.72)
    for k,(x,y,r) in enumerate(((-.5,-.30,.35),(.32,-.32,.72))):
        v=[];f=[];n=48;L=.52;H=[(0,.0),(.04,.0),(.10,.0),(.5,.0),(L-.06,.0),(L-.02,-.035),(L,-.12)]
        for h,d in H:
            for j in range(n):a=2*math.pi*j/n;q=(.27+d)*(1+.035*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,h*6+k))));v.append((h,q*math.cos(a)*1.05,q*math.sin(a)*.92))
        for i in range(len(H)-1):
            for j in range(n):a=i*n+j;c=i*n+(j+1)%n;f.append((a,c,c+n,a+n))
        o=obj('w',v,f,tm,sub=1,solid=.016);tilt=.62;M4=o;o.location=(x,y,.32);o.rotation_euler=(0,tilt,math.radians(62)+r*.6);bpy.context.view_layer.update();mw=o.matrix_world.copy()
        def fill(kk,ff,nn,s,rr=.2,dp=0):
            for i in range(nn):
                a=R.uniform(0,6.3);q=math.sqrt(R.random())*rr;p=mw@Vector((-.01-R.uniform(0,.05)+dp,q*math.cos(a),q*math.sin(a)*.88));inst(kk,ff,p,(R.uniform(0,6),R.uniform(0,6),R.uniform(0,6)),s)
        v2,f2=ball(20,12);q=obj('in',[(z*.02+.05,x_*.25,y_*.22) for x_,y_,z in v2],f2,mat('infill','#d9e6a5'));q.matrix_world=mw
        fill('let',lettuce,16,.42,.17);fill('chi',rbox(chickenmat(),.30,.085,.12,.05,3),13,.46,.16);fill('avo',avocado,5,.62,.14);fill('tom',tomato,7,.75,.16);fill('pr',pep('#d3210f'),6,.6,.17)
    salad(Top(.1,0,9),0,0,0,0,0)
    for i in range(7):inst('let',lettuce,(-1.05+R.uniform(-.1,.15),.46+R.uniform(-.15,.15),.17+.02*i),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,6)),.8)
    for x,y in((1.08,-.35),(.98,-.52),(1.12,-.12)):inst('tom',tomato,(x,y,.2),(R.uniform(-.3,.3),.3,R.uniform(0,6)),1.05)
def pancakes(b=1,pl='#dfe5e6'):
    plate(pl);z=.14;n=4 if b else 5
    for i in range(n):inst('pan',pancake,(R.uniform(-.035,.035),R.uniform(-.035,.035),z),(R.uniform(-.03,.03),R.uniform(-.03,.03),R.uniform(0,6)),1);z+=.105
    z-=.04
    if b:
        blob(cream(),0,0,z+.05,.30,.07,.3,3,2);T=Top(z+.07,.05,.5);T.many('ras',raspberry,5,0,360,.05,.3,1.2,.08);T.many('bb',blueberry,9,0,360,.02,.36,1.05,.08,2);T.many('sb',strawberry,3,0,360,.1,.3,1.1,.1,1,.5);inst('bas',basil,(.08,-.02,z+.26),(0,-.3,.6),1.1)
    else:
        inst('but',rbox(mat('butter','#ffe07a',rough=.35,sss=.4),.10,.10,.035,.02,3),(0,.02,z+.045),(0.04,.03,.4),1);sy=mat('syrup','#8a4a10',rough=.08,coat=1,sss=0);blob(sy,0,0,z+.004,.4,.014,.5,4,7)
        for a in(20,95,170,235,300):
            t=math.radians(a);blob(sy,.61*math.cos(t),.61*math.sin(t),z-.12-R.uniform(0,.05),.035,.13,.1)
        T=Top(z+.01,0,9);T.many('bb',blueberry,4,190,330,.2,.45,1.05,.06)
    T=Top(.14,0,9);T.many('bb',blueberry,8,200,350,.85,1.02,1.1,.06);T.many('ras',raspberry,5,190,340,.84,1.0,1.25,.06);T.many('sb',strawberry,2,215,300,.9,.98,1.15,.08,1,.3)
def fillet(x,y,z,r,s=1):inst('salm',rbox(salmonm(),.46,.21,.105,.03,2.5),(x,y,z),(.05,0,r),s)
def lemon(x,y,z,r):
    o=inst('lem',cucslice('#f6d02f','#fff0a0'),(x,y,z),(.5,0,r),1.2)
def lachsreis():
    plate();ricepatch(-.42,.35,.44,.26,.1);fillet(.18,-.28,.2,.25,1.15);T=Top(.12,.05,1.1)
    for i in range(6):inst('tom',tomato,(.45+R.uniform(-.2,.25),.42+R.uniform(-.2,.2),.2+R.uniform(0,.05)),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,6)),1.05)
    zu=cucslice('#cfe08a','#8fb84a')
    for i in range(9):inst('zu',zu,(.5+R.uniform(-.28,.28),.38+R.uniform(-.26,.26),.17+R.uniform(0,.07)),(R.uniform(-.5,.5),R.uniform(-.5,.5),0),1)
    for i in range(7):inst('py',pep('#f3b011'),(.5+R.uniform(-.25,.25),.4+R.uniform(-.22,.22),.23),(R.uniform(0,6),R.uniform(0,6),R.uniform(0,6)),.8)
    lemon(-.45,-.42,.2,.4);lemon(-.32,-.55,.19,.7);[inst('herb',herb,(.18+R.uniform(-.35,.35),-.28+R.uniform(-.13,.13),.34),(R.uniform(-.4,.4),0,R.uniform(0,6)),1.6) for _ in range(22)]
def burrito():
    bowl('#c9583a');T=ricebase();chicken_row(T,250,.42,6,1.0);T.many('corn',corn,85,20,75,.25,.88,1.15,.04,4);T.many('bean',bean,60,80,140,.25,.88,1.15,.04,3)
    for i in range(7):x,y=T.pt(150,200,.35,.82);inst('tom',tomato,(x,y,T.z(x,y)+.08),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,6)),1.05)
    avo_fan(T,-20,.55,6,1.15);T.many('herb',herb,50,0,360,0,.8,1.6,.05,3,.5)
def poke():
    bowl('#25333c');T=ricebase();cb=rbox(salmonm(),.1,.1,.09,.03,3)
    for i in range(16):x,y=T.pt(185,290,.2,.82);inst('scb',cb,(x,y,T.z(x,y)+.09+R.uniform(0,.07)),(R.uniform(-.4,.4),R.uniform(-.4,.4),R.uniform(0,6)),1)
    avo_fan(T,150,.52,6,1.15)
    for i in range(8):a=math.radians(62+i*7);x,y=.58*math.cos(a),.58*math.sin(a);inst('cu',cucumber,(x,y,T.z(x,y)+.07+i*.012),(.45,.1,a),1.25)
    T.many('eda',eda,40,-60,50,.3,.86,1.2,.04,3);T.many('ses',sesame,150,0,360,0,.85,1.3,.15,1);
def omelett():
    plate();eg=mat('egg','#f2b83a','#ffdf78',.45,scale=3.2,sss=.35,bump=.35,bscale=16,coat=.25,lo=.35,hi=.6);eb=mat('eggb','#d58a2a','#ffd868',.45,scale=3,sss=.3,bump=.3,bscale=16,lo=.32,hi=.5)
    for k,(z,s,m) in enumerate(((.16,1,eg),(.235,.96,eb))):
        def g(p):
            x=p.x*.66;y=p.y*.36;y=y if y<0 else y*.45;d=noise.noise(Vector((x*3,y*3,k)));return (x*(1+.05*d),y*(1+.06*d),p.z*.055*(1+.5*noise.noise(Vector((x*6,y*6,k)))))
        v,f=ball(56,20,g);put(obj('om',v,f,m),(-.2,-.18,z),(0,0,.25),s)
    [inst('herb',herb,(-.2+R.uniform(-.45,.45),-.28+R.uniform(-.16,.16),.3),(R.uniform(-.3,.3),0,R.uniform(0,6)),1.7) for _ in range(34)]
    inst('toa',toast,(.55,.45,.2),(.12,-.1,.5),1);inst('toa',toast,(.75,.22,.27),(.1,-.22,.15),1)
    for i in range(13):inst('let',lettuce,(-.45+R.uniform(-.27,.27),.5+R.uniform(-.18,.18),.16+.015*i),(R.uniform(-.6,.6),R.uniform(-.6,.6),R.uniform(0,6)),.72)
    for i in range(5):inst('tom',tomato,(-.42+R.uniform(-.25,.25),.48+R.uniform(-.15,.15),.36),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,6)),.95)
    for i in range(4):inst('cu',cucumber,(-.45+R.uniform(-.25,.25),.5+R.uniform(-.15,.15),.36),(R.uniform(-.5,.5),R.uniform(-.5,.5),0),.95)
saucem=lambda:mat('sauce','#a81c0a','#d8431a',.25,scale=7,sss=.25,bump=.7,bscale=22,coat=.6)
def spaghetti(kind=0):
    plate('#f3f1ec' if kind!=2 else '#38454a');T=Top(.1,.34,.86);noodles(T,95,.84,None,.0165,0,.34)
    if kind==0:
        blob(saucem(),0,0,.42,.42,.085,.5,4,3);T2=Top(.46,.06,.5);T2.many('parm',parm,9,0,360,.0,.34,.8,.06,1,.4);[inst('bas',basil,(.04+.07*math.cos(i*2.1),.02+.07*math.sin(i*2.1),.57),(0,-.35,i*2.1),1.25) for i in range(3)]
    elif kind==1:
        for i in range(5):a=R.uniform(0,6.3);q=R.uniform(.1,.5);blob(saucem(),q*math.cos(a),q*math.sin(a),T.z(q,0)+.01,.2,.035,.6,5,i)
        for i in range(9):a=i*2*math.pi/8+.2;q=.42 if i<8 else 0;x,y=q*math.cos(a),q*math.sin(a);inst('sh',shrimp,(x,y,T.z(x,y)+.10),(R.uniform(-.35,.35),R.uniform(-.35,.35),R.uniform(0,6)),1.35)
        T.many('herb',herb,55,0,360,0,.75,1.7,.1,2,.5);lemon(.82,-.42,.24,.3)
    else:
        for i in range(12):x,y=T.pt(0,360,.05,.62);inst('tom',tomato,(x,y,T.z(x,y)+.07),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,6)),1.0)
        ol=lambda:ell(mat('oliv','#2b1b2b',rough=.18,coat=.7,sss=0),.06,.05,.05,16,10)()
        T.many('ol',ol,10,0,360,.05,.65,1.1,.08);T.many('parm',parm,16,0,360,.0,.6,.95,.12,1,.4);T.many('bas',basil,8,0,360,.05,.55,1.15,.12,1,.4)
def lachscreme():
    plate('#e9ecea');cr=mat('sauced','#f3e3b5','#fff6dc',.25,scale=5,sss=.3,coat=.5);blob(cr,.02,-.12,.10,.78,.035,.22,3,4);fillet(0,-.22,.2,.12,1.25);T=Top(.12,.1,1)
    for i in range(6):inst('bro',broccoli,(-.45+R.uniform(-.22,.22),.42+R.uniform(-.15,.2),.18),(R.uniform(-.4,.4),R.uniform(-.4,.4),R.uniform(0,6)),1.25)
    asp=lambda:ell(mat('asp','#3f7d2a','#7fb04a',.4,scale=6,sss=.2),.34,.028,.028,14,18,lambda p:Vector((p.x,p.y*(1+.5*(p.x>.6)),p.z*(1+.5*(p.x>.6)))))()
    for i in range(8):inst('asp',asp,(.42+R.uniform(-.06,.06),.30+i*.055,.16+.03*(i%2)),(0,0,.25+R.uniform(-.1,.1)),1)
    T.many('eda',eda,22,20,160,.3,.85,.8,.06);[inst('herb',herb,(R.uniform(-.5,.5),-.22+R.uniform(-.2,.2),.35),(R.uniform(-.4,.4),0,R.uniform(0,6)),1.5) for _ in range(26)]
def reissalat():
    bowl('#f1efe9');T=ricebase(h=.2);salad(T,20,170,.3,.85,17,.75);chicken_row(T,270,.36,7,1.12)
    for i in range(8):x,y=T.pt(20,160,.25,.75);inst('tom',tomato,(x,y,T.z(x,y)+.19),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.uniform(0,6)),1.1)
    T.many('cu',cucumber,7,20,160,.25,.8,1.05,.2,1,.6)
def power():
    bowl('#3a4a3d');T=ricebase();chicken_row(T,90,.4,6,1.12);T.many('car',cucslice('#ee7c1a','#f59a3a'),16,175,235,.3,.85,.85,.05,3,.6)
    for i in range(6):x,y=T.pt(240,300,.3,.8);inst('bro',broccoli,(x,y,T.z(x,y)+.06),(R.uniform(-.4,.4),R.uniform(-.4,.4),R.uniform(0,6)),1.3)
    T.many('eda',eda,34,-55,15,.3,.86,1.15,.04,3);T.many('ses',sesame,90,0,360,0,.85,1.3,.05)
    sm=mat('soy','#c4551a',rough=.12,coat=.8,sss=.05);c=bpy.data.curves.new('d','CURVE');c.dimensions='3D';c.bevel_depth=.02;s=c.splines.new('NURBS');s.points.add(27)
    for i in range(28):x=-.55+i*.04;y=.4+.16*(1 if i%2 else -1);s.points[i].co=(x,y,T.z(x,y)+.235-abs(x)*.12,1)
    s.order_u=4;s.use_endpoint_u=True;o=bpy.data.objects.new('d',c);bpy.context.collection.objects.link(o);c.materials.append(sm)
RE={'skyr-beeren-bowl':skyr,'haehnchen-reis-bowl':reisbowl,'linsen-tofu-pfanne':linsen,'haehnchen-avocado-wrap':wrap,'protein-pancakes':lambda:pancakes(0,'#38454a'),'lachs-reis-teller':lachsreis,'chicken-burrito-bowl':burrito,'lachs-poke-bowl':poke,'omelette-salat-toast':omelett,'beeren-pancakes':lambda:pancakes(1),'spaghetti-tomatensauce':lambda:spaghetti(0),'garnelen-pasta':lambda:spaghetti(1),'lachs-gemuese-teller':lachscreme,'haehnchen-reis-salat':reissalat,'mediterrane-pasta':lambda:spaghetti(2),'chicken-rice-power-bowl':power}
BG={'skyr':'#cfd9dc','haehnchen-reis-bowl':'#b9cf9a','linsen':'#d9c7a6','wrap':'#d7dfc8','protein':'#d9c3a4','lachs-reis':'#b8cdd3','burrito':'#e3cf9f','poke':'#e2c0ac','omelette':'#c9d6c0','beeren-pancakes':'#d6c5d0','spaghetti':'#c9d3bd','garnelen':'#b7cfd0','lachs-gemuese':'#cbd6c4','reis-salat':'#dcc9ab','mediterrane':'#ddd2b8','power':'#d8cfb4'}
def render(k,out,res,smp):
    global R;R=random.Random(len(k)*7+3);M.clear();P.clear();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;RE[k]()
    bg=next(v for q,v in sorted(BG.items(),key=lambda t:-len(t[0])) if q in k);t=obj('table',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],mat('table',bg,rough=.75,sss=0),False)
    def area(p,s,e,c):
        l=bpy.data.lights.new('a','AREA');l.shape='DISK';l.size=s;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector((0,0,.3))-Vector(p)).to_track_quat('-Z','Y').to_euler()
    area((-3.2,2.6,3.6),1.7,300,(1,.94,.85));area((3.6,-1.5,3.2),4,75,(.85,.93,1));area((0,4.5,1.6),2,70,(1,1,1))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.98,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.42
    c=bpy.data.cameras.new('c');c.lens=62 if ('bowl' in k or 'salat' in k and 'omelette' not in k) else 70 if 'wrap' in k else 74;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);flat='bowl' not in k and 'salat' not in k or 'omelette' in k;o.location=(0,-4.05,4.35);tg=Vector((0,.0,.28 if flat else .42));o.rotation_euler=(tg-o.location).to_track_quat('-Z','Y').to_euler();c.dof.use_dof=True;c.dof.focus_distance=(tg-o.location).length-.25;c.dof.aperture_fstop=3.2;sc.camera=o
    sc.render.engine='CYCLES';sc.cycles.samples=smp;sc.cycles.use_denoising=True;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.cycles.max_bounces=6;sc.render.resolution_x=res;sc.render.resolution_y=int(res*.75);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.12;sc.render.image_settings.file_format='PNG';sc.render.filepath=out+'/'+k+'.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    out=sys.argv[1];ks=list(RE) if len(sys.argv)<3 or sys.argv[2]=='all' else sys.argv[2].split(',');res=int(sys.argv[3]) if len(sys.argv)>3 else 480;smp=int(sys.argv[4]) if len(sys.argv)>4 else 32
    import time,traceback
    for k in ks:
        t0=time.time()
        try:render(k,out,res,smp);print('DONE',k,round(time.time()-t0,1),flush=True)
        except Exception:traceback.print_exc()
