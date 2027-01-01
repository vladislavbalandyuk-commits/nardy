# python3 bc.py b|c l all OUT spp scale — two drafts of the loading film
import sys,os
WH=sys.argv[1]; sys.argv[1]={'b':'nd','c':'kz'}[WH]; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lessons.py')).read()
pre,rest=src.split("if WHAT=='nd':\n"); ndb,rest=rest.split("elif WHAT=='kz':\n"); kzb,rest=rest.split("else:\n    # the hand empties"); tail='R=S.render;'+rest.split('R=S.render;')[1]
import textwrap; pre=pre.replace("bk_{WHAT}","bk_{BKN}"); BKN={'b':'nd','c':'yard'}[WH]; exec(pre)
FONT=bpy.data.fonts.load('/tmp/bl/dela.ttf')
def text(t,m,sz,ex=.16):
    c=bpy.data.curves.new(t,'FONT'); c.body=t; c.font=FONT; c.size=sz; c.extrude=ex; c.bevel_depth=.02; c.bevel_resolution=2; c.align_x='CENTER'; o=bpy.data.objects.new(t,c); S.collection.objects.link(o); c.materials.append(m); return o
def mydie(z=1.25):
    BONE=mat('#F8F1E4',.28,coat=.5); BLK=mat('#141414',.35); RD_=mat('#E2412C',.35,coat=.3); d=box((0,0,0),(z,)*3,BONE,z*.135,6); k=z/1.25
    PIP={1:0,2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    for v,q in {1:Euler((0,0,0)),6:Euler((math.pi,0,0)),2:Euler((math.pi/2,0,0)),5:Euler((-math.pi/2,0,0)),3:Euler((0,math.pi/2,0)),4:Euler((0,-math.pi/2,0))}.items():
        M=q.to_matrix()
        if v==1:
            w=.36*k; h=.012; o=mesh([(0,w*1.25,h),(-w,0,h),(0,-w*1.25,h),(w,0,h),(0,w*1.25,0),(-w,0,0),(0,-w*1.25,0),(w,0,0)],[(0,1,2,3),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],RD_); o.parent=d; o.location=(0,0,z*.497); continue
        for a,b in PIP[v]: o=cyl(.125*k,.02,BLK,24,.004); o.parent=d; o.location=M@Vector((a*.31*k,b*.31*k,z*.49)); o.rotation_euler=q
    return d
def cardb(k):
    _M['x_'+k]=mat('#ffffff',.38,img=f'/tmp/bl/c_{k}.png',coat=.2); _M['x_back']=_M.get('x_back') or mat('#ffffff',.38,img='/tmp/bl/c_back.png',coat=.2); return card('x',k)
CR=mat(CREAM,.34,coat=.35); TL=mat('#36B5A0',.38,coat=.3)
if WH=='b':
    N=112; exec(textwrap.dedent(ndb.split("    h0=hero.location")[0]))
    for d in (D1,D2):
        for o in list(d.children)+[d]: bpy.data.objects.remove(o)
    area((0,-5,17),(0,0,0),7,2600,'#FFF2E0')
    if P: wall(34,80,2); q=S.collection.objects[-1]; q.rotation_euler=(0,0,-math.pi/2)
    D=mydie(1.5); hz=.75; CX=[-10.2,-8.3,-6.5,-4.8] if P else [-10,-7.9,-5.8,-3.7]; ks=['As','Kh','Jc','Qd','Kh','Qd','As','Jc']; FC=[]
    for i,x in enumerate(CX):
        for s in (1,-1): FC.append((cardb(ks[(i*2+(s<0))%8]),x+(.35 if s<0 else -.3),s))
    WL_=[text(ch,CR,2.35,.2) for ch in 'КУБИК']; WR_=[text(ch,CR,2.35,.2) for ch in 'КОЗИР']; bpy.context.view_layer.update()
    def lay(L,x0,x1):
        ws=[o.dimensions.x for o in L]; g=(x1-x0-sum(ws))/(len(ws)-1); x=x0; r=[]
        for w in ws: r.append(x+w/2); x+=w+g
        return r
    PL=lay(WL_,-4.3,4.3) if P else lay(WL_,-10.9,-1.5); PR_=lay(WR_,-4.3,4.3) if P else lay(WR_,1.5,10.9); T0,T1=-.25,2.3; Q=9; X0=-Q*1.5
    def dx(t): u=cl((t-T0)/(T1-T0)); return (1-(1-u)**1.75)
    for f in range(1,N+2):
        t=(f-1)/FPS; u=dx(t); th=u*Q*math.pi/2; x=X0+u*Q*1.5; m=th%(math.pi/2); z=hz*(abs(math.cos(m))+abs(math.sin(m)))
        up=eio((x+2.6)/2.0); z=z+up*.95+1.15*math.sin(math.pi*cl((x+2.6)/2.5))*(x<-.1)
        pose(D,(x,0,z),Quaternion((0,1,0),th)@Quaternion((0,1,0),-Q*math.pi/2),f)
        for (o,cx,s) in FC:
            # the cards stand as a corridor and fall outwards when the die goes by
            tp=next((k/96 for k in range(0,300) if X0+dx(k/96)*Q*1.5>=cx-.6),9); k=t-tp; a=90 if k<0 else 90-90*cl(k/.42)**2
            if k>.42: a=7*math.exp(-9*(k-.42))*abs(math.sin(22*(k-.42)))
            ra=math.radians(a); y=s*(1.28+1.45*math.cos(ra)); pose(o,(cx,y,.03+1.45*math.sin(ra)),(Quaternion((1,0,0),ra) if s>0 else Quaternion((0,0,1),math.pi)@Quaternion((1,0,0),ra)),f)
        for L,Pp,t0 in ((WL_,PL,1.5),(WR_,PR_,2.35)):
            for i,o in enumerate(L):
                k=back((t-t0-i*.07)/.4,1.5); pose(o,((2.15 if L is WL_ else -3.25),-Pp[i],lerp(-1.2,.24,k)) if P else (Pp[i],-.84,lerp(-1.2,.22,k)),rq(0,0,(1-cl(k))*25-(90 if P else 0)),f)
        Dp=Vector(D.location); loc=flow(t,[(0,(-16.5,-1.0,3.6)),(.7,(-12.4,-.5,2.5)),(1.5,(-7.6,-1.6,3.2)),(2.3,(-3.2,-9.5,10.5)),(3.2,(0,-7.6,22.6)),(4.7,(0,-6.2,24.4))]) if not P else flow(t,[(0,(-17.6,-.7,7.4)),(.7,(-13.8,-.4,6.0)),(1.5,(-10.0,-.5,6.6)),(2.3,(-8.2,-.2,11.5)),(3.2,(-4.8,0,20.4)),(4.7,(-4.0,0,21.6))])
        tg=(Dp+Vector((1.0,0,-.5) if P else (1.6,0,.1))).lerp(Vector((0,-.1,0)),eio((t-1.35)/1.5)); look(f,loc,tg,lerp(27,36,eio((t-1.2)/1.8)),Dp,lerp(2.2,8,eio((t-1.6)/1)),.05*math.exp(-9*(t-2.02)) if t>2.02 else 0)
    N=N
else:
    N=120; kb=kzb.replace("mat('#EFE4D0'","mat('#B98049'").replace("mat('#D8C6A8'","mat('#F1E3C8'").replace("mat('#4A3426'","mat('#E9DCC2'"); kb=kb.replace("t_koza.png')","t_koza.png',36)") if P else kb; exec(textwrap.dedent(kb.split("    def deal(")[0]))
    for o in deck+[c1,c2,c3]: bpy.data.objects.remove(o)
    D=mydie(1.5); WC=mat(CREAM,.35,coat=.3); BK=mat('#1B1917',.35,coat=.4); G1=mat('#C9B48E',.5); G2=mat('#4A443E',.5)
    def chk(m,g):
        o=cyl(.95,.4,m,64,.09)
        for r,h in ((.7,.41),(.6,.395)): q=cyl(r,.02,g if r>.65 else m,48,.005); q.parent=o; q.location=(0,0,h-.01)
        return o
    ST=[chk(WC if i%2 else BK,G1 if i%2 else G2) for i in range(5)]; SX,SY=1.15,.2
    cs=[cardb(k) for k in ('As','Kh','Qd')]
    for o,(x,y,z) in zip(cs,((-5.4,-2.2,24),(5.6,2.6,-35),(-6.3,1.6,-12))): o.location=(x,y,.03); o.rotation_euler=(0,0,math.radians(z))
    A=text('КУБИК',CR,1.36 if P else 1.16); B_=text('КОЗИР',CR,1.36 if P else 1.16); I_=text('і',TL,1.36 if P else 1.16); bpy.context.view_layer.update(); w1,w2,wi=A.dimensions.x,B_.dimensions.x,I_.dimensions.x; tot=w1+w2+wi+.44
    area((0,-13,6),(0,-4.5,.5),5,1500,'#FFF0DC')
    J0,J1,HB=.5,1.08,2.2; zt=2.0+.75; E=Vector((.95,-3.0,.75)) if P else Vector((4.3,-1.7,.75))
    for f in range(1,N+2):
        t=(f-1)/FPS
        for i,o in enumerate(ST):
            k=t-HB; dxn=(.5*(1-math.exp(-6*k))*(i==4)+.16*(1-math.exp(-7*k))*(i==3)) if k>0 else 0; jmp=.16*math.exp(-8*(t-J1))*abs(math.sin(16*(t-J1)))*(i+1)/5 if t>J1 else 0
            pose(o,(SX+dxn+.03*math.sin(i*4),SY+.03*math.cos(i*3),i*.4+jmp),rq(0,0,i*40),f)
        # the die: stands on the tower, gets the blow, flies, rolls and stops with the diamond up
        if t<HB: j=.3*math.exp(-8*(t-J1))*abs(math.sin(16*(t-J1))) if t>J1 else 0; pose(D,(SX,SY,zt+j),rq(0,0,-22),f)
        else:
            u=cl((t-HB)/.52); v=eo((t-HB)/1.15,2); z=lerp(zt,.75,u**2)+2.2*4*u*(1-u)*.55
            if t>HB+.52: b=t-HB-.52; z=.75+.75*math.exp(-4.5*b)*abs(math.sin(10.5*b))
            pose(D,(lerp(SX,E.x,v),lerp(SY,E.y,v),z),rq(0,0,lerp(-22,16,v))@Quaternion((.35,.93,.1),(1-v)*-4*math.pi)@Quaternion((1,0,0),0),f)
        k=cl((t-J0)/(J1-J0)); z=4*2.4*k*(1-k)+3*(1-k)**2 if t<J1 else 0; sq=1-.2*math.exp(-9*(t-J1))*math.cos(20*(t-J1)) if t>J1 else 1+.08*math.sin(math.pi*k)
        wind=eio((t-1.72)/.34)*(1-cl((t-2.1)/.1)); hit=cl((t-2.08)/.12)*(1-eio((t-2.3)/.45)); px=-3.3-.75*wind+1.05*hit
        pose(G,(lerp(-10,px,k),lerp(4,.55,k),z+.02 if t>J0-.05 else -20),rq(0,0,lerp(-20,-9,k)+(-17)*eio((t-2.75)/.5))@Quaternion((0,1,0),math.radians((lerp(-24,12,k) if t<J1 else 12*math.exp(-9*(t-J1)))-7*wind+9*hit)),f,(1/sq**.5,1/sq**.5,sq))
        nod=lerp(0,16,eio((t-1.2)/.3))-10*wind+40*hit; u=eio((t-1.3)/.25)*(1-eio((t-1.62)/.2)); w=eio((t-3.0)/.4); til=eio((t-3.55)/.3)
        pose(H,(1.75,0,3.85),rq(0,0,-52*u-46*w)@Quaternion((0,1,0),math.radians(nod*(1-w)+2*w))@Quaternion((1,0,0),math.radians(13*til)),f)
        for o,x,d in ((A,-tot/2+w1/2,0),(I_,-tot/2+w1+.22+wi/2,.1),(B_,tot/2-w2/2,.18)): k=back((t-3.0-d)/.55,1.5); pose(o,(x,-4.9,lerp(-2.6,.06,k)) if not P else ({0:-1.4,.1:-1.4-(w2+wi+.3)/2+wi/2,.18:-1.4+(w2+wi+.3)/2-w2/2}[d],-4.9 if d==0 else -6.9,lerp(-2.6,.06,k)),rq(lerp(20,66,cl(k))),f)
        loc=flow(t,[(0,(3.6,-6.4,3.4)),(1.1,(1.2,-9.2,3.3)),(2.1,(.4,-9.4,3.2)),(2.9,(.5,-15.4,5.6)),(4.95,(0,-18.4,8.0))]) if not P else flow(t,[(0,(3.0,-9.4,4.0)),(1.1,(-.2,-14.6,4.4)),(2.1,(-.9,-15.2,4.4)),(2.9,(-1.2,-17.4,6.0)),(4.95,(-1.35,-18.4,8.2))]); tg=flow(t,[(0,(1.15,.2,2.3)),(1.1,(-1.0,.3,2.5)),(2.1,(-1.0,.2,2.5)),(2.9,(-1.2,-.6,2.0)),(4.95,(-1.35,-2.0,1.2))]) if P else flow(t,[(0,(1.15,.2,2.5)),(1.1,(-.4,.3,2.5)),(2.1,(-.2,.2,2.5)),(2.9,(.5,-.8,2.75)),(4.95,(0,-2.4,2.35))])
        fc=path(t,[(0,(1.15,0,2.7)),(.8,(1.1,0,2.7)),(1.3,(-.6,0,3.6)),(2.3,(1,0,2.7)),(3.1,(1,-2,2)),(3.7,(0,-3.6,1.6))]); look(f,loc,tg,lerp(33,39,eio((t-2)/2)),fc,lerp(2.4,6.5,eio((t-2.3)/1)),(.11*math.exp(-9*(t-J1)) if t>J1 else 0)+(.2*math.exp(-8*(t-HB)) if t>HB else 0))
exec(tail)
