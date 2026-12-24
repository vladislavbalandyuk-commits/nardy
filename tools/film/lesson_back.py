# soft lamps out of focus for the far wall of the lesson films → /tmp/lf/bk_<nd|kz|dr>.png
import random
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import os; O=os.environ.get('LF','/tmp/lf')
for w,(bg,cs) in {'nd':('#1b110b',['#FFD9A8','#FF9A62','#E2664A']),'kz':('#1c0d0c',['#FFE0B8','#FF7350','#46CDB8']),'dr':('#0b1716',['#BFF0E4','#46CDB8','#FF7F62'])}.items():
    R=random.Random(w); W,H=1800,1000; im=Image.new('RGB',(W,H),bg)
    g=Image.new('L',(W,H),0); ImageDraw.Draw(g).ellipse((250,250,1550,1050),fill=90); g=g.filter(ImageFilter.GaussianBlur(170)); im=Image.composite(Image.new('RGB',(W,H),cs[1]),im,g.point(lambda v:v*.55))
    for n,(a,b),al,bl in ((16,(60,120),26,9),(30,(26,62),62,4),(26,(10,26),120,2)):
        for _ in range(n):
            r=R.uniform(a,b); x,y=R.uniform(0,W),R.gauss(430,210); L=Image.new('L',(W,H),0); d=ImageDraw.Draw(L); q=int(al*R.uniform(.45,1)); d.ellipse((x-r,y-r,x+r,y+r),fill=q,outline=min(255,int(q*1.5)),width=max(2,int(r/14)))
            L=L.filter(ImageFilter.GaussianBlur(bl)); im=ImageChops.screen(im,ImageChops.multiply(Image.new('RGB',(W,H),R.choice(cs)),Image.merge('RGB',(L,L,L))))
    im.save(f'{O}/bk_{w}.png')
