# The three short films before the lessons (Blender as a module): nd | kz | dr
# python3 lessons.py nd l all /tmp/lf/nd_l 14      (l 1280x720, p 720x1280; "all" or a list of frames; samples; scale)
import bpy,sys,math,os,random
from mathutils import Vector,Euler,Quaternion
A=sys.argv[1:]; WHAT,ORI,FR,OUT=A[:4]; SPP=int(A[4]) if len(A)>4 else 14; SC=float(A[5]) if len(A)>5 else 1
P=ORI=='p'; FPS=24; N={'nd':112,'kz':116,'dr':112}[WHAT]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def col(h): h=h.lstrip('#'); return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in [int(h[i:i+2],16)/255 for i in (0,2,4)])+(1,)
def mat(h,r=.5,img=None,bump=0,bs=.12,coat=0,sheen=0):
    M=bpy.data.materials.new('m'); M.use_nodes=True; nt=M.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=col(h); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Sheen Weight'].default_value=sheen
    if img: t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if bump: k=nt.nodes.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value=bump; k.inputs['Detail'].default_value=3; u=nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bs; nt.links.new(k.outputs[0],u.inputs['Height']); nt.links.new(u.outputs[0],b.inputs['Normal'])
    return M
def wood(a,b,sc=(1,9,9),r=.42,coat=.25):
    M=mat(a,r,coat=coat); nt=M.node_tree; n=nt.nodes; c=n.new('ShaderNodeTexCoord'); m=n.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=sc; k=n.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value=.55; k.inputs['Detail'].default_value=7; k.inputs['Distortion'].default_value=.9
    g=n.new('ShaderNodeValToRGB'); g.color_ramp.elements[0].position=.36; g.color_ramp.elements[1].position=.66; g.color_ramp.elements[0].color=col(b); g.color_ramp.elements[1].color=col(a); L=nt.links.new; L(c.outputs['Object'],m.inputs[0]); L(m.outputs[0],k.inputs[0]); L(k.outputs[0],g.inputs[0]); L(g.outputs[0],n['Principled BSDF'].inputs['Base Color']); return M
def mesh(v,f,m,smooth=0):
    me=bpy.data.meshes.new('x'); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('x',me); S.collection.objects.link(o)
    for x in (m if isinstance(m,list) else [m]): me.materials.append(x)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def box(c,s,m,bev=.05,seg=3):
    x,y,z=[a/2 for a in s]; o=mesh([(a*x,b*y,d*z) for a in (-1,1) for b in (-1,1) for d in (-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,1); o.location=c
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='NONE'
    return o
def cyl(r,h,m,seg=48,bev=.02):
    v=[(r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z) for z in (0,h) for i in range(seg)]
    o=mesh(v,[tuple(range(seg))[::-1],tuple(range(seg,2*seg))]+[(i,(i+1)%seg,seg+(i+1)%seg,seg+i) for i in range(seg)],m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.angle_limit=.6
    return o
def ball(s,m,loc=(0,0,0),rot=(0,0,0),par=None):
    U,V=32,18; v=[(0,0,1)]+[(math.sin(math.pi*j/V)*math.cos(2*math.pi*i/U),math.sin(math.pi*j/V)*math.sin(2*math.pi*i/U),math.cos(math.pi*j/V)) for j in range(1,V) for i in range(U)]+[(0,0,-1)]
    e=len(v)-1; f=[(0,1+i,1+(i+1)%U) for i in range(U)]+[(1+j*U+i,1+(j+1)*U+i,1+(j+1)*U+(i+1)%U,1+j*U+(i+1)%U) for j in range(V-2) for i in range(U)]+[(e,1+(V-2)*U+(i+1)%U,1+(V-2)*U+i) for i in range(U)]
    o=mesh(v,f,m,1); o.scale=(s,s,s) if isinstance(s,(int,float)) else s; o.location=loc; o.rotation_euler=rot
    if par: o.parent=par
    return o
def tube(pts,m,par=None):
    """a soft tapering tube through points (x,y,z,radius)"""
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=8; c.use_fill_caps=True; c.resolution_u=14; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=min(4,len(pts)); s.use_endpoint_u=True
    for q,(x,y,z,r) in zip(s.points,pts): q.co=(x,y,z,1); q.radius=r
    o=bpy.data.objects.new('t',c); S.collection.objects.link(o); c.materials.append(m)
    if par: o.parent=par
    return o
def empty(par=None,loc=(0,0,0)):
    o=bpy.data.objects.new('e',None); S.collection.objects.link(o); o.location=loc; o.parent=par; return o
EDGE=mat('#EDE2CE',.6); _M={}
def card(deck,nm):
    def im(k):
        if k not in _M: _M[k]=mat('#ffffff',.38,img=f'/tmp/lf/{k}.png',coat=.2)
        return _M[k]
    w,h,r,T=2.0,2.9,.13,.02; pts=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(7): a=math.radians(a0+k*15); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    n=len(pts); o=mesh([(x,y,T/2) for x,y in pts]+[(x,y,-T/2) for x,y in pts],[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)],[im(f'{deck}_{nm}'),im(f'{deck}_back'),EDGE]); me=o.data; uv=me.uv_layers.new()
    for p in me.polygons:
        p.material_index=min(p.index,2)
        for li in p.loop_indices: c=me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv=((c.x/w+.5) if p.index!=1 else (.5-c.x/w),c.y/h+.5)
    return o
def table(img,w=26):
    h=w*.6; o=mesh([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],mat('#ffffff',.9,img=img,bump=420,bs=.22,sheen=.25)); uv=o.data.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    box((0,0,-.36),(w+1.6,h+1.6,.7),wood('#4A2A1A','#241208'),.12)
def area(loc,tgt,size,pw,h):
    l=bpy.data.lights.new('l','AREA'); l.energy=pw; l.size=size; l.color=col(h)[:3]; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=col('#0b0a0a'); W.node_tree.nodes['Background'].inputs[1].default_value=.7
cl=lambda x,a=0,b=1:max(a,min(b,x)); lerp=lambda a,b,t:a+(b-a)*t; eo=lambda t,p=3:1-(1-cl(t))**p; eio=lambda t:cl(t)**2*(3-2*cl(t))
def back(t,s=1.3): t=cl(t)-1; return t*t*((s+1)*t+s)+1
rq=lambda x=0,y=0,z=0:Euler((math.radians(x),math.radians(y),math.radians(z))).to_quaternion()
def pose(o,loc,rot,f,sc=None):
    o.rotation_mode='QUATERNION'; o.location=loc; o.rotation_quaternion=rot; o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion',frame=f)
    if sc is not None: o.scale=sc; o.keyframe_insert('scale',frame=f)
def path(t,K):
    """smooth walk through (time, value…) keys"""
    if t<=K[0][0]: return Vector(K[0][1])
    for (a,x),(b,y) in zip(K,K[1:]):
        if t<=b: return Vector(x).lerp(Vector(y),eio((t-a)/(b-a)))
    return Vector(K[-1][1])
def flow(t,K):
    """the same without stops (Catmull-Rom)"""
    T=[k[0] for k in K]; V=[Vector(k[1]) for k in K]
    if t<=T[0]: return V[0]
    if t>=T[-1]: return V[-1]
    i=max(j for j in range(len(T)-1) if T[j]<=t); d=T[i+1]-T[i]; u=(t-T[i])/d
    m=lambda j: Vector((0,)*len(V[0])) if j in (0,len(V)-1) else (V[j+1]-V[j-1])/(T[j+1]-T[j-1])*d
    return V[i]*(2*u**3-3*u*u+1)+m(i)*(u**3-2*u*u+u)+V[i+1]*(-2*u**3+3*u*u)+m(i+1)*(u**3-u*u)
def fall(t,t0,z0,z1,hits,amp=.5):
    if t<=hits[0]: return z0+(z1-z0)*cl((t-t0)/(hits[0]-t0))**2
    for a,b in zip(hits,hits[1:]):
        if t<b: u=(t-a)/(b-a); return z1+amp*4*u*(1-u)
        amp*=.3
    return z1
cam=bpy.data.cameras.new('c'); C=bpy.data.objects.new('c',cam); S.collection.objects.link(C); S.camera=C; cam.dof.use_dof=True; cam.sensor_fit='VERTICAL' if P else 'HORIZONTAL'; cam.sensor_width=36; cam.sensor_height=36 if P else 24
def look(f,loc,tg,lens,foc,ap,shake=0):
    if shake: loc=loc+Vector((math.sin(f*2.9),math.cos(f*3.7),math.sin(f*4.3)))*shake
    C.location=loc; C.rotation_mode='QUATERNION'; C.rotation_quaternion=(tg-loc).to_track_quat('-Z','Y'); C.keyframe_insert('location',frame=f); C.keyframe_insert('rotation_quaternion',frame=f); cam.lens=lens; cam.keyframe_insert('lens',frame=f); cam.dof.focus_distance=(foc-loc).length; cam.dof.keyframe_insert('focus_distance',frame=f); cam.dof.aperture_fstop=ap; cam.dof.keyframe_insert('aperture_fstop',frame=f)
RED='#D9342B'; TEAL='#1F8A7A'; NAVY='#1C2340'; CREAM='#F4EAD7'

def melt(par,m,vox=.05):
    """the parts of this colour under one parent become one skin without seams"""
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); V=[]; F=[]; inv=par.matrix_world.inverted()
    for o in [o for o in S.objects if o.parent==par and o.type in ('MESH','CURVE') and o.data.materials and o.data.materials[0]==m]:
        e=o.evaluated_get(dg); me=e.to_mesh(); M=inv@o.matrix_world; n=len(V); V+=[M@v.co for v in me.vertices]; F+=[[n+i for i in q.vertices] for q in me.polygons]; e.to_mesh_clear(); bpy.data.objects.remove(o)
    o=mesh([tuple(v) for v in V],F,m,1); o.parent=par; k=o.modifiers.new('r','REMESH'); k.mode='VOXEL'; k.voxel_size=vox; k.use_smooth_shade=True; k=o.modifiers.new('s','SMOOTH'); k.factor=.6; k.iterations=9; return o
def wall(y=34,w=108,z=9,k=1.0):
    """the far wall: lamps out of focus (lesson_back.py)"""
    h=w*10/18; o=mesh([(-w/2,y,z-h/2),(w/2,y,z-h/2),(w/2,y,z+h/2),(-w/2,y,z+h/2)],[(0,1,2,3)],M:=bpy.data.materials.new('w')); uv=o.data.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    M.use_nodes=True; nt=M.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'/tmp/lf/bk_{WHAT}.png'); nt.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=k; M.cycles.emission_sampling='NONE'; o.visible_diffuse=False; o.visible_shadow=False
if WHAT=='nd':
    # an oak board, wooden checkers, two dice: a throw of a double and the first move
    OAK=mat('#1F8A7A',.85,bump=420,bs=.2,sheen=.25); FRM=mat('#141414',.4,coat=.4); DK=mat('#11483F',.7); RD=mat('#F0DEC0',.6); LW=mat('#F4EAD7',.34,coat=.45); DW=mat('#E2412C',.34,coat=.45)
    box((0,0,-.3),(24,19,.6),OAK,.05)
    for c,s in (((0,9.9,.35),(26,1.2,1.7)),((0,-9.9,.35),(26,1.2,1.7)),((12.4,0,.35),(1.2,21,1.7)),((-12.4,0,.35),(1.2,21,1.7)),((0,0,.3),(1.1,18.8,1.3))): box(c,s,FRM,.12)
    for c,q in (((0,9.28,.62),(24,.12,.12)),((0,-9.28,.62),(24,.12,.12))): box(c,q,mat(RED,.4),.02)
    px=lambda i:(-10.6+i*1.8) if i<6 else (1.6+(i-6)*1.8)
    for sd in (1,-1):
        for i in range(12):
            x=px(i); y=9.25*sd; L=7.2; pts=[(.8*(1-k/12),k/12) for k in range(13)]; v=[(x-w,y-sd*L*t,.012) for w,t in pts]+[(x+w,y-sd*L*t,.012) for w,t in reversed(pts)]; f=list(range(len(v))); mesh(v,[f if sd<0 else f[::-1]],DK if (i+(sd>0))%2 else RD)
    def chk(m,g):
        o=cyl(.8,.36,m,64,.09)
        for r,h in ((.6,.35),(.53,.375)): q=cyl(r,.02,g if h<.36 else m,48,.005); q.parent=o; q.location=(0,0,h-.005)
        return o
    G1=mat('#BFB08F',.5); G2=mat('#8F2417',.5); hero=None
    for k in range(15):
        a=chk(LW,G1); a.location=(px(11)+.03*math.sin(k*3),8.3-(k%5)*1.64,(k//5)*.365+.01); a.rotation_euler=(0,0,k)
        b=chk(DW,G2); b.location=(px(0)+.03*math.cos(k*3),-8.3+(k%5)*1.64,(k//5)*.365+.01); b.rotation_euler=(0,0,k*2)
        if k==14: hero=a
    PIP={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}; BONE=mat('#F8F1E4',.28,coat=.5); BLK=mat('#141414',.35)
    def die():
        d=box((0,0,0),(1.25,)*3,BONE,.17,6)
        for v,q in {1:Euler((0,0,0)),6:Euler((math.pi,0,0)),2:Euler((math.pi/2,0,0)),5:Euler((-math.pi/2,0,0)),3:Euler((0,math.pi/2,0)),4:Euler((0,-math.pi/2,0))}.items():
            for a,b in PIP[v]: o=cyl(.125 if v>1 else .19,.02,BLK if v>1 else mat(RED,.35),24,.004); o.parent=d; M=q.to_matrix(); o.location=M@Vector((a*.31,b*.31,.612)); o.rotation_euler=q
        return d
    D1,D2=die(),die()
    area((-4,-8,13),(4,1,0),5,1900,'#FFE3C2'); area((14,9,6),(5,3,0),4,1500,'#FF6A45'); area((-14,8,6),(0,0,0),5,900,'#4FD0BD'); area((6,-14,5),(5,0,0),6,500,'#FFF0DE')
    wall()
    h0=hero.location.copy(); hops=[(1.95,Vector(h0)),(2.45,Vector((px(9),6.6,.01))),(2.95,Vector((px(7),3.6,.01))),(3.5,Vector((px(5),8.3,.01)))]
    for f in range(1,N+1):
        t=(f-1)/FPS
        k=eo(t/1.55,1.9); pose(D1,(lerp(9.6,5.1,k),lerp(-13,-1.6,k),fall(t,-.3,3.6,.64,[.42,.86,1.18,1.36],1.15)),Quaternion((-.95,.25,.18),(1-k)*11)@rq(180,0,14),f)
        k=eo((t-.08)/1.6,1.9); pose(D2,(lerp(12,7.6,k),lerp(-14,.5,k),fall(t,-.3,4.4,.64,[.5,.98,1.32,1.5],1.3)),Quaternion((-.9,-.35,.3),(1-k)*12.5)@rq(180,0,-31),f)
        p=h0
        for (a,x),(b,y) in zip(hops,hops[1:]):
            if a<=t<=b: u=eio((t-a)/(b-a)); p=x.lerp(y,u)+Vector((0,0,4*1.7*u*(1-u)))
            elif t>b: p=y
        pose(hero,p,rq(0,0,(t*60) if t<3.5 else 210),f)
        m=1.38 if P else 1
        loc=flow(t,[(0,(7.6,-10.6,1.5)),(1.2,(6.4,-8.0*(1.15 if P else 1),2.3)),(2.2,(6.6,-8.6*m,4.4)),(3.3,(3.4 if P else 2.4,-13*m,8.6*m)),(4.6,(3 if P else 0,-15.4*m,13.2*m))])
        tg=flow(t,[(0,(7.4,0,.9)),(1.2,(6.2,-.6,.7)),(2.2,(5.6,2.6,.6)),(3.3,(2.6 if P else 1.2,2.4,0)),(4.6,(3 if P else 0,-.6 if P else -.3,0))])
        dz=Vector(D1.location); fc=dz.lerp(Vector(p),eio((t-1.6)/.6)) if t<3.4 else Vector(p).lerp(Vector((0,0,0)),eio((t-3.4)/.8)); look(f,loc,tg,lerp(30,38,eio(t/4)),fc,lerp(2.0,7,eio((t-1.4)/2.2)))
elif WHAT=='kz':
    # the cards are beaten one after another, and the goat jumps on the table
    table('/tmp/lf/t_kz.png'); WL=mat('#B8763C',.85,bump=26,bs=.55,sheen=.4); HR=mat('#4A3426',.5,bump=30,bs=.3,coat=.15); HF=mat('#211611',.4,coat=.3); EY=mat('#0E0B0A',.12,coat=.8); PK=mat('#8A5230',.6); RB=mat(RED,.5,coat=.2); BL=mat('#C8CCD0',.25,coat=.6); BL.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
    deck=[card('yar','back') for _ in range(9)]
    for i,o in enumerate(deck): o.location=(-5.6+.02*math.sin(i*7),.9+.03*math.cos(i*5),.02+i*.03); o.rotation_euler=(math.pi,0,.25+.03*math.sin(i*3))
    c1,c2,c3=card('yar','9c'),card('yar','Kh'),card('yar','Ah')
    G=empty(); ball((1.45,.82,.86),WL,(0,0,2.25),(0,.08,0),G); ball((.85,.72,.86),WL,(1.0,0,2.35),(0,0,0),G); ball((.8,.76,.8),WL,(-.95,0,2.3),(0,0,0),G)
    for x,y in ((.95,.42),(.95,-.42),(-1.05,.42),(-1.05,-.42)):
        tube([(x,y,2.1,.36),(x+.04,y,1.3,.21),(x-.02,y,.7,.15),(x,y,.22,.15)],WL,G); q=cyl(.21,.26,HF,24,.05); q.parent=G; q.location=(x+.03,y,.0)
    tube([(-1.6,0,2.7,.2),(-1.95,0,3.05,.17),(-2.1,0,3.3,.03)],WL,G)
    tube([(.95,0,2.5,.66),(1.4,0,3.1,.5),(1.68,0,3.7,.4)],WL,G); cb=cyl(.5,.16,RB,40,.05); cb.parent=G; cb.location=(1.4,0,3.12); cb.rotation_euler=(0,math.radians(26),0); ball(.17,BL,(1.86,0,2.85),(0,0,0),G)
    H=empty(G,(1.75,0,3.85)); ball((.6,.42,.45),WL,(.1,0,.12),(0,.35,0),H); ball((.44,.3,.3),WL,(.62,0,-.12),(0,.42,0),H); ball((.13,.2,.12),PK,(1.0,0,-.22),(0,.3,0),H)
    for s in (1,-1):
        tube([(.02,s*.17,.42,.17),(-.02,s*.24,.95,.155),(-.35,s*.38,1.42,.125),(-.85,s*.56,1.45,.09),(-1.12,s*.68,1.08,.03)],HR,H); ball((.13,.34,.07),WL,(-.12,s*.56,.18),(s*.5,.2,0),H); ball(.085,EY,(.4,s*.3,.2),(0,0,0),H); ball(.024,mat('#ffffff',.2),(.47,s*.35,.245),(0,0,0),H)
    tube([(.62,0,-.34,.13),(.6,0,-.62,.1),(.5,0,-.95,.02)],mat('#F0DEC0',.9),H)
    melt(G,WL); melt(H,WL,.035); wall()
    area((-4,-7,11),(0,0,1),4,1500,'#FFE3C6'); area((9,6,6),(1,1,2),4,1500,'#FF4A30'); area((-9,6,5),(0,1,2),4,900,'#46CDB8'); area((3,-11,4),(0,0,2),6,420,'#FFF0E0')
    def deal(o,t,t0,t1,x,y,z,rz,f,sp):
        if t<t0: pose(o,(-5.6,.9,-3),rq(180),f); return
        k=cl((t-t0)/(t1-t0)); e=k*k*(1.6-.6*k); jit=.35*math.exp(-9*(t-t1))*abs(math.sin(26*(t-t1))) if t>t1 else 0
        pose(o,(lerp(-5.6,x,eo(k,1.6)),lerp(.9,y,eo(k,1.6)),lerp(.4,z,k)+3.1*4*k*(1-k)*.62+jit*.4),Quaternion((0,0,1),math.radians(rz)+(1-e)*sp)@Quaternion((0,1,0),(1-e)*math.pi),f)
    J0,J1=2.35,3.05
    for f in range(1,N+1):
        t=(f-1)/FPS; hop=.5*math.exp(-6*(t-J1))*abs(math.sin(13*(t-J1))) if t>J1 else 0
        deal(c1,t,.1,.72,-.5,-2.0,.02,8,f,3); deal(c2,t,.85,1.42,.1,-2.25,.045+hop*.35,-9,f,-4); deal(c3,t,1.5,2.05,.85,-2.45,.07+hop*.6,-24,f,4)
        k=cl((t-J0)/(J1-J0)); z=4*2.6*k*(1-k)+3.2*(1-k)*(1-k) if t<J1 else 0; sq=1-.2*math.exp(-9*(t-J1))*math.cos(20*(t-J1)) if t>J1 else 1+.08*math.sin(math.pi*k)
        pose(G,(lerp(-9.5,-.7,k),lerp(6.5,1.25,k),z+.02 if t>J0-.05 else -20),Quaternion((0,0,1),math.radians(lerp(-46,-34,k)))@Quaternion((0,1,0),math.radians(lerp(-24,14,k) if t<J1 else 14*math.exp(-9*(t-J1)))),f,(1/sq**.5,1/sq**.5,sq))
        u=eio((t-3.35)/.42); v=eio((t-3.95)/.35); pose(H,(1.75,0,3.85),Quaternion((0,0,1),math.radians(-38*u))@Quaternion((0,1,0),math.radians(lerp(12,4,u)))@Quaternion((1,0,0),math.radians(17*v)),f)
        m=1.3 if P else 1; loc=flow(t,[(0,(-3.4,-6.2,1.3)),(1.0,(-.8,-6.9,2.2)),(2.1,(1.9,-7.2,2.6)),(3.0,(1.6,-10.6*m,3.5)),(4.75,(.55,-(9.9 if P else 11.6)*m,3.7))])
        tg=flow(t,[(0,(-2.2,-.8,1.0)),(1.0,(0,-2,.5)),(2.1,(.5,-1.9,.6)),(3.0,(-.4,.6,2.3)),(4.75,(.15,.5,(2.75 if P else 2.95)))]); sh=sum(.075*math.exp(-11*(t-h)) for h in (1.42,2.05) if t>h)+(.16*math.exp(-8*(t-J1)) if t>J1 else 0)
        fc=path(t,[(0,(-5.6,.9,.2)),(.6,(-.4,-2.2,0)),(2.2,(.4,-2.3,0)),(2.9,(.6,.4,3.2)),(4,(.6,.2,3.6))]); look(f,loc,tg,lerp(32,40,eio((t-2.4)/1.8)),fc,lerp(2.2,4.0,eio((t-2.3)/1)),sh)
else:
    # the hand empties card by card; the last card gets the jester's cap
    table('/tmp/lf/t_dr.png'); fel=lambda h:mat(h,.82,bump=300,bs=.3,sheen=.5); BE=mat(CREAM,.3,coat=.6)
    CD=[card('yar',x) for x in ('6s','9d','Qc','10s','Kd')]; LAST=card('yar','Jh')
    Hh=empty(); b=cyl(.78,.42,fel(CREAM),48,.1); b.parent=Hh; b.location=(0,0,-.05)
    tube([(0,.05,.1,.7),(0,.08,.9,.62),(.05,.1,1.7,.36),(.2,.05,2.35,.07)],fel(NAVY),Hh); ball(.2,BE,(.22,.05,2.5),(0,0,0),Hh)
    tube([(-.2,0,.12,.6),(-.75,0,1.05,.56),(-1.6,-.05,1.5,.36),(-2.25,-.1,.95,.17),(-2.35,-.1,.45,.05)],fel(RED),Hh); ball(.2,BE,(-2.36,-.1,.3),(0,0,0),Hh)
    tube([(.2,0,.12,.6),(.75,0,1.05,.56),(1.6,-.05,1.5,.36),(2.25,-.1,.95,.17),(2.35,-.1,.45,.05)],fel(TEAL),Hh); ball(.2,BE,(2.36,-.1,.3),(0,0,0),Hh)
    wall()
    area((-4,-8,10),(0,0,2),4,1500,'#FFE6CC'); area((9,5,6),(0,0,2),4,1300,'#FF5038'); area((-9,5,6),(0,0,2),4,1200,'#4AD2BE'); area((2,-12,4),(0,0,2),6,420,'#FFF1E2')
    LD=[(-4.6,-2.3,24),(4.4,-2.5,-32),(-2.7,-3.7,-14),(3.2,-3.9,40),(-5.6,.4,-50)]; HT=2.95
    for f in range(1,N+1):
        t=(f-1)/FPS; br=math.sin(t*2.3)*.05
        order=[5,0,4,1,3,2]
        gone=sum(eio((t-(.62+.31*i))/.4) for i in range(5)); spread=lerp(1,0,gone/5)
        for i,o in enumerate(CD):
            t0=.62+.31*i; side=[-1,1,-.55,.55,-.2][i]; a=-side*46*lerp(.55,1,spread) if t<t0+.5 else -side*46*.6; base=(side*2.35,.12+.03*i,2.35-abs(side)*.62+br)
            if t<=t0: a=-side*46; pose(o,Vector(base)+Vector((0,0,-(1-back(t/.55))*5)),rq(84)@rq(0,0,a),f); continue
            k=cl((t-t0)/.62); e=eo(k,1.7); x,y,rz=LD[i]; q=(rq(84)@rq(0,0,a)).slerp(rq(0,0,rz),eio(k)); q=Quaternion((0,0,1),(1-e)*0+math.sin(math.pi*k)*(2.6 if side>0 else -2.6))@q
            pose(o,(lerp(base[0],x,e),lerp(base[1],y,e),lerp(base[2],.02+.012*i,k**2)+1.5*4*k*(1-k)*.5),q,f)
        hit=t-HT; w=(math.exp(-4.2*hit)*math.sin(15*hit) if hit>0 else 0); dn=(-.16*math.exp(-6*hit)*math.cos(12*hit)-.05 if hit>0 else 0); nerv=(math.sin(t*34)*1.6 if 2.25<t<HT else 0)
        lz=2.15+br*(t<HT)+dn; pose(LAST,(0,0,lz-(1-back(t/.55))*5),rq(84+w*7)@rq(0,0,nerv+w*6),f)
        top=lz+1.42; z=lerp(9.5,top,cl((t-2.35)/(HT-2.35))**2) if hit<0 else top+.32*math.exp(-6*hit)*abs(math.sin(11*hit)); sq=1-.24*math.exp(-8*hit)*math.cos(19*hit) if hit>0 else 1.06
        tl=8*eio(hit/.7) if hit>0 else 0; pose(Hh,(0,-.02,z),Quaternion((0,1,0),math.radians(tl+w*12+(1-cl((t-2.35)/.6))*50))@rq(0,0,lerp(70,0,eio((t-2.35)/.75))),f,(1/sq**.5*.92,1/sq**.5*.92,sq*.92))
        m=1.42 if P else 1; loc=flow(t,[(0,(-2.2,-8.6*m,3.0)),(1.3,(.9,-10.6*m,3.6)),(2.4,(1.5,-9.8*m,2.4)),(3.2,(.7,-11.2*(m if not P else 1.2),3.1)),(4.6,(0,-11.9*(m if not P else 1.12),3.5))]); tg=flow(t,[(0,(0,0,2.3)),(1.3,(0,-.5,1.8)),(2.4,(0,0,2.5)),(3.2,(0,0,3.3)),(4.6,(0,0,3.3))])
        look(f,loc,tg,lerp(34,40,eio(t/4)),Vector((0,0,2.6)),lerp(2.4,3.4,eio(t/3)),.13*math.exp(-9*hit) if hit>0 else 0)
R=S.render; R.engine='CYCLES'; c=S.cycles; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.12; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=3; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=0; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
# no persistent data: with it an object that has just stopped moving turns black for a frame
R.use_motion_blur=True; R.motion_blur_shutter=.4; R.fps=FPS; R.use_persistent_data=False; R.resolution_x,R.resolution_y=(720,1280) if P else (1280,720); R.resolution_percentage=int(100*SC)
S.view_settings.view_transform='AgX'
try: S.view_settings.look='AgX - Punchy'
except Exception as e: print(e)
S.view_settings.exposure=.15; R.image_settings.file_format='PNG'; os.makedirs(OUT,exist_ok=True)
for f in (range(1,N+1) if FR=='all' else [int(x) for x in FR.split(',')]):
    fn=f'{OUT}/{f:04d}.png'
    if os.path.exists(fn) and FR=='all': continue
    S.frame_set(f); R.filepath=fn; bpy.ops.render.render(write_still=True)
