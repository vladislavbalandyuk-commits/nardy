import bpy,sys,math,os
from mathutils import Vector,Euler,Matrix,Quaternion
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
MODE=A[0]; FR=A[1]; OUT=A[2]; SPP=int(A[3]) if len(A)>3 else 24; SC=float(A[4]) if len(A)>4 else 1
P=MODE=="p"; FPS=24; N=112
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def col(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(n,h,r=.5,m=0,img=None,bump=0,coat=0,em=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=col(h); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    nt=M.node_tree
    if img:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if bump:
        k=nt.nodes.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value=bump; k.inputs['Detail'].default_value=4; u=nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.12; nt.links.new(k.outputs[0],u.inputs['Height']); nt.links.new(u.outputs[0],b.inputs['Normal'])
    if em: b.inputs['Emission Color'].default_value=col(h); b.inputs['Emission Strength'].default_value=em
    return M
CREAM=mat('cream','#F4EAD7',.32,coat=.35); BLACK=mat('black','#161616',.35,coat=.4); RED=mat('red','#E2412C',.38,coat=.3); FELT=mat('felt','#14302B',.92,bump=260); PR=mat('pr','#C63A27',.75,bump=200); PC=mat('pc','#E9DDC6',.75,bump=200); PR2=mat('pr2','#5E241B',.8,bump=200); PC2=mat('pc2','#4E4A40',.8,bump=200); WOOD=mat('wood','#2A1710',.45,bump=40,coat=.3); FACE=mat('face','#F4EAD7',.4)
def mesh(n,v,f,m,uv=None):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o)
    for x in (m if isinstance(m,list) else [m]): me.materials.append(x)
    return o
# --- the board
mesh('felt',[(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[(0,1,2,3)],FELT)
W=1.5
for side in (1,-1):
    for i in range(-9,9):
        x=(i+.5)*W; y0=8.2 if side>0 else -8.2; L=6.4
        n=14; pts=[]
        for k in range(n+1):
            t=k/n; w=W*.44*(1-t)**.62; pts.append((w,t))
        v=[(x-w,y0-side*L*t,.012) for w,t in pts]+[(x+w,y0-side*L*t,.012) for w,t in reversed(pts)]
        f=list(range(len(v)));  f=f if side<0 else f[::-1]
        mesh('pt',v,[f],(PR if (i+(side>0))%2 else PC) if side>0 else (PR2 if i%2 else PC2))
def box(n,c,s,m,bev=.05,seg=3):
    x,y,z=[a/2 for a in s]; v=[(a*x,b*y,d*z) for a in (-1,1) for b in (-1,1) for d in (-1,1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=mesh(n,v,f,m); o.location=c
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='NONE'
    for p in o.data.polygons: p.use_smooth=True
    return o
for y in (8.9,-8.9): box('rail',(0,y,.35),(40,1.3,1.3),WOOD,.12)
# --- dice: the one is a red trump diamond, like in the logo
def cyl(n,r,h,m,seg=40,bev=.02):
    v=[];f=[]
    for z in (0,h):
        for i in range(seg): a=2*math.pi*i/seg; v.append((r*math.cos(a),r*math.sin(a),z))
    f=[tuple(range(seg))[::-1],tuple(range(seg,2*seg))]+[(i,(i+1)%seg,seg+(i+1)%seg,seg+i) for i in range(seg)]
    o=mesh(n,v,f,m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.angle_limit=.6
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
PIP={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
def die(n):
    d=box(n,(0,0,0),(1,1,1),CREAM,.13,6)
    for v,q in {1:Euler((0,0,0)),6:Euler((math.pi,0,0)),2:Euler((math.pi/2,0,0)),5:Euler((-math.pi/2,0,0)),3:Euler((0,math.pi/2,0)),4:Euler((0,-math.pi/2,0))}.items():
        R=q.to_matrix().to_4x4()
        for (a,b) in PIP[v]:
            if v==1:
                k=.27; o=mesh('dia',[(0,k*1.25,0),(-k,0,0),(0,-k*1.25,0),(k,0,0),(0,k*1.25,.012),(-k,0,.012),(0,-k*1.25,.012),(k,0,.012)],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],RED); M=R@Matrix.Translation((0,0,.495))
            else: o=cyl('pip',.095,.02,BLACK,24,.004); M=R@Matrix.Translation((a*.25,b*.25,.487))
            o.parent=d; o.matrix_parent_inverse=Matrix(); o.matrix_basis=M
    return d
D1=die('d1'); D2=die('d2')
# --- cards
def card(n,img):
    w,h,r,T=2.0,2.8,.13,.018; pts=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(7): a=math.radians(a0+k*15); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    n0=len(pts); v=[(x,y,T/2) for x,y in pts]+[(x,y,-T/2) for x,y in pts]; f=[tuple(range(n0)),tuple(range(n0,2*n0))[::-1]]+[(i,n0+i,n0+(i+1)%n0,(i+1)%n0) for i in range(n0)]
    o=mesh(n,v,f,[mat(n+'f','#ffffff',.36,img=img,coat=.25),mat(n+'b','#ffffff',.36,img='/tmp/bl/c_back.png',coat=.25),FACE]); me=o.data; uv=me.uv_layers.new()
    for p in me.polygons:
        p.material_index=0 if p.index==0 else 1 if p.index==1 else 2
        for li in p.loop_indices:
            c=me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv=((c.x/w+.5) if p.index!=1 else (.5-c.x/w),c.y/h+.5)
    return o
CK=card('ck','/tmp/bl/c_Kh.png'); CA=card('ca','/tmp/bl/c_As.png'); CQ=card('cq','/tmp/bl/c_Qd.png')
def checker(n,m,m2):
    o=cyl(n,.62,.26,m,64,.06); g=cyl(n+'r',.4,.02,m2,48,.006); g.parent=o; g.location=(0,0,.252); h=cyl(n+'i',.35,.02,m,48,.006); h.parent=o; h.location=(0,0,.256); return o
RNG=mat('rng','#C9B48E',.4); RNG2=mat('rng2','#4A443E',.4)
CH=[checker('w%d'%i,CREAM,RNG) for i in range(4)]+[checker('b%d'%i,BLACK,RNG2) for i in range(4)]
# --- the name
F=bpy.data.fonts.load('/tmp/bl/dela.ttf')
def text(t,m,sz):
    c=bpy.data.curves.new(t,'FONT'); c.body=t; c.font=F; c.size=sz; c.extrude=.16; c.bevel_depth=.018; c.bevel_resolution=2; c.align_x='CENTER'; o=bpy.data.objects.new(t,c); S.collection.objects.link(o); c.materials.append(m); return o
sz=1.12 if not P else 1.12
T1=text('КУБИК',CREAM,sz); T2=text('КОЗИР',CREAM,sz); TS=text('і',mat('teal','#3FB8A4',.38,coat=.3),sz)
bpy.context.view_layer.update(); w1,w2,ws=T1.dimensions.x,T2.dimensions.x,TS.dimensions.x
# --- light
def area(n,loc,tgt,size,pw,h):
    l=bpy.data.lights.new(n,'AREA'); l.energy=pw; l.size=size; l.color=col(h)[:3]; o=bpy.data.objects.new(n,l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
area('key',(-3.5,-5.5,9),(0,0,.5),4,820,'#FFE9CF'); area('rimr',(-9,5,4),(0,0,1),4,1300,'#FF4A30'); area('rimt',(9.5,4.5,4.5),(0,0,1),4,900,'#35D0B4'); area('fill',(2,-10,3),(0,0,1.6),6,330,'#FFF2E0')
Wd=bpy.data.worlds.new('w'); S.world=Wd; Wd.use_nodes=True; Wd.node_tree.nodes['Background'].inputs[0].default_value=col('#0a0908'); Wd.node_tree.nodes['Background'].inputs[1].default_value=.6
# --- animation helpers
cl=lambda x,a=0,b=1:max(a,min(b,x)); lerp=lambda a,b,t:a+(b-a)*t
def eo(t,p=3): t=cl(t); return 1-(1-t)**p
def eio(t): t=cl(t); return t*t*(3-2*t)
def back(t,s=1.3): t=cl(t)-1; return t*t*((s+1)*t+s)+1
def pose(o,loc,rot,f):
    o.rotation_mode='QUATERNION'; o.location=loc; o.rotation_quaternion=rot if isinstance(rot,Quaternion) else Euler(rot).to_quaternion(); o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion',frame=f)
def fall(t,t0,z0,z1,hits):
    """height of a body: a slow start in the air, the first landing at hits[0], then smaller bounces"""
    a=hits[0]
    if t<=a: u=(t-t0)/(a-t0); return z0+(z1-z0)*cl(u)**2
    amp=.55
    for i in range(len(hits)-1):
        if t<hits[i+1]: u=(t-hits[i])/(hits[i+1]-hits[i]); return z1+amp*4*u*(1-u)
        amp*=.28
    return z1
R1=Euler((math.radians(0),0,math.radians(24))).to_quaternion(); R2=(Euler((0,0,math.radians(-18))).to_quaternion()@Euler((math.radians(-90),0,0)).to_quaternion())   # a trump «one» and a five on top… seen from the camera
cam=bpy.data.cameras.new('c'); C=bpy.data.objects.new('c',cam); S.collection.objects.link(C); S.camera=C; cam.dof.use_dof=True; cam.sensor_fit='HORIZONTAL' if not P else 'VERTICAL'; cam.sensor_width=36; cam.sensor_height=36
for fr in range(1,N+2):
    t=(fr-1)/FPS
    # dice
    X1=(-1.05 if not P else -.72); X2=(.62 if not P else .72); Y=-1.75 if not P else -1.55
    k=eo(t/1.75,2.2); q=Quaternion((.82,.5,.28),(1-k)*-7.4)@R1; pose(D1,(lerp(-2.6,X1,eo(t/1.7,1.7)),lerp(1.2,Y,eo(t/1.7,1.7)),fall(t,-.35,4.7,.5,[1.22,1.52,1.7])),q,fr)
    k=eo((t-.1)/1.85,2.2); q=Quaternion((.3,.85,-.42),(1-k)*8.6)@R2; pose(D2,(lerp(3.3,X2,eo((t-.1)/1.75,1.7)),lerp(2.4,Y+.35,eo((t-.1)/1.75,1.7)),fall(t,-.25,5.6,.5,[1.42,1.74,1.93])),q,fr)
    # cards: fly in turning over, then stand in a fan
    for i,(o,a,dx,dy) in enumerate(((CQ,17,-1.35,.62),(CK,-15,1.3,.6),(CA,0,-.02,.3))):
        s=1.5+.17*i; k=eo((t-s)/.95,3.2); e=back((t-s)/.95,.9)
        z=1.78+(.18 if i==2 else 0)+(1-k)*(2.8+i*.5); xs=[-9,9,0][i]; loc=(lerp(xs,dx,k),lerp([1,1.5,6][i],dy,k),z)
        if t<s: loc=(xs,0,60)
        pose(o,loc,Euler((math.radians(78)-(1-k)*2.6,0,0)).to_quaternion().__class__(Euler((0,0,(1-k)*[5.5,-5.5,3.14*2][i])).to_quaternion()@Euler((math.radians(78),0,0)).to_quaternion()@Euler((0,0,math.radians(a)*e)).to_quaternion()),fr)
    # checkers drop in two stacks
    for i,o in enumerate(CH):
        side=-1 if i<4 else 1; j=i%4; s=2.02+j*.1+(0 if side<0 else .06); x=side*(3.35 if not P else 2.05); y=(-.35 if not P else -.75)
        if j==3: x+=side*(-.95 if not P else -.2); y-=(1.1 if not P else 1.35); zt=0
        else: zt=j*.262
        pose(o,(x+.03*math.sin(i*5),y+.03*math.cos(i*7),fall(t,s,6.5,zt,[s+.38,s+.52,s+.6]) if t>s else 30),(0,0,i*1.1),fr)
    # the name comes up in front
    s=2.45; gap=.16
    if not P:
        tot=w1+ws+w2+2*gap; xs=[-tot/2+w1/2,-tot/2+w1+gap+ws/2,tot/2-w2/2]; L=[(T1,xs[0],0,-4.0,0),(TS,xs[1],0,-4.0,.1),(T2,xs[2],0,-4.0,.2)]
    else: gw=ws+.32+w2; L=[(T1,0,0,-4.35,0),(TS,-gw/2+ws/2,0,-6.0,.12),(T2,gw/2-w2/2,0,-6.0,.22)]
    for o,x,z,y,d in L:
        k=back((t-s-d)/.62,1.5); pose(o,(x,y,lerp(-2.6,z+.06,k)),(math.radians(lerp(20,76,cl(k))),0,0),fr)
    # camera: close to the falling die, then back and down to the whole table
    k=eio((t-.55)/2.35); p=eio(t/3.55)
    a0=Vector((-1.7,-3.7,3.5)); b0=Vector((0,-14.6,5.0)) if not P else Vector((0,-16.4,7.4)); loc=a0.lerp(b0,k)+Vector((lerp(.55,0,p),lerp(0,.5,p),0))
    d1=Vector(D1.location); tg=(d1*(.75 if not P else .97)+Vector(D2.location)*(.25 if not P else .03)).lerp(Vector((0,-1.2,1.25)) if not P else Vector((0,-2.2,.75)),eio((t-.7)/1.9))
    C.location=loc; C.rotation_mode='QUATERNION'; C.rotation_quaternion=(tg-loc).to_track_quat('-Z','Y'); C.keyframe_insert('location',frame=fr); C.keyframe_insert('rotation_quaternion',frame=fr)
    cam.lens=lerp(30,46,k) if not P else lerp(34,46,k); cam.keyframe_insert('lens',frame=fr)
    foc=(d1-loc).length if t<1.6 else 0; f1=(loc-Vector((0,-2.4,1))).length; cam.dof.focus_distance=lerp((d1-loc).length,f1,eio((t-1.4)/1)); cam.dof.keyframe_insert('focus_distance',frame=fr); cam.dof.aperture_fstop=lerp(1.6,5.6,k); cam.dof.keyframe_insert('aperture_fstop',frame=fr)
R=S.render; R.engine='CYCLES'; c=S.cycles; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.1; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
R.use_motion_blur=True; R.motion_blur_shutter=.42; R.fps=FPS; R.use_persistent_data=True
R.resolution_x,R.resolution_y=(720,1280) if P else (1280,720); R.resolution_percentage=int(100*SC); S.view_settings.view_transform='AgX' if 'AgX' in [x.name for x in S.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
try: S.view_settings.look='AgX - Punchy'
except Exception as e: print(e)
S.view_settings.exposure=.2
R.image_settings.file_format='PNG'
fr=range(1,N+1) if FR=='all' else [int(x) for x in FR.split(',')]
os.makedirs(OUT,exist_ok=True)
for f in fr:
    fn=f'{OUT}/{f:04d}.png'
    if os.path.exists(fn) and FR=='all': continue
    S.frame_set(f); R.filepath=fn; bpy.ops.render.render(write_still=True)
