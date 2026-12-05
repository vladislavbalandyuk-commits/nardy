# 0.171: court faces for the Kozel card decks and alternate Tavern hero portraits (skins); same parts as gen_pt_tavern5.py
import json,re
src=open('/home/claude/nardy/tools/gen_pt_tavern5.py').read().split('U=[')[0]; ns={}; exec(src,ns); P1=ns['P1']; grin=ns['grin']; frown=ns['frown']; open_=ns['open_']
inner=lambda s: re.sub(r'^<svg[^>]*>|</svg>$','',s)
D={
 'gunia':{'J':(301,'#3f7a56','#173524',dict(sk='#f2c9a6',hat='straw',cloth='#c0392b',props=('sash','spear'),mouth=grin,cheeks=True,brow='#6b3f26')),
          'Q':(302,'#c0583a','#5a1f12',dict(sk='#f2c9a6',hair='braid',hc='#6b3f26',hat='wreath',hatc='#c0392b',cloth='#f4efe6',props=('chain',),cheeks=True,brow='#6b3f26',bw=5)),
          'K':(303,'#2f5d8a','#10233a',dict(sk='#e5b99a',hat='kubanka',hatc='#c0392b',fh='cossack',fc='#3a2a20',cloth='#2f6b4f',props=('cape','mace'),brow='#3a2a20',bw=8))},
 'cosmos':{'J':(311,'#3a3f8a','#0b0f2a',dict(sk='#e5b99a',hair='curly',hc='#1d1410',cloth='#2a2f6a',props=('compass',),mouth=open_,brow='#1d1410')),
          'Q':(312,'#5a3a9e','#140a33',dict(sk='#f0c6a0',hair='long',hc='#c9c3bb',hat='wreath',hatc='#9a7ae0',cloth='#2a1a5a',props=('chain','orb'),brow='#c9c3bb',bw=5)),
          'K':(313,'#2a4a8a','#06102a',dict(sk='#d9a27a',hat='crown',hatc='#c9c3bb',fh='beard',fc='#e9e2d4',cloth='#1a2240',props=('cape','orb'),brow='#e9e2d4',bw=8))},
 'sea':{'J':(321,'#3a6a8a','#0d2236',dict(sk='#d9a27a',hat='cap',hatc='#1d2b45',fh='stubble',fc='#3a2a20',cloth='#f4efe6',props=('sash','spear'),mouth=grin,brow='#3a2a20')),
          'Q':(322,'#2f7a86','#0e2a2a',dict(sk='#f2c9a6',hair='long',hc='#1a120c',hat='kerch',hatc='#1d2b45',cloth='#b8322a',props=('chain',),brow='#1a120c',bw=5)),
          'K':(323,'#1d3a5a','#081424',dict(sk='#d9a27a',hat='kubanka',hatc='#1d2b45',fh='cossack',fc='#c9c3bb',cloth='#1d2b45',props=('cape','compass'),brow='#c9c3bb',bw=9))},
 'medieval':{'J':(331,'#7a2a2a','#2a0a0a',dict(sk='#e5b99a',hair='short',hc='#6b3f26',cloth='#2f5d3a',props=('spear',),brow='#6b3f26')),
          'Q':(332,'#5a3a6a','#1e0a2a',dict(sk='#f0c6a0',hair='long',hc='#a8742a',hat='wreath',hatc='#8e1f1f',cloth='#8e1f1f',props=('chain','cape'),brow='#a8742a',bw=5)),
          'K':(333,'#3a2a1a','#140a04',dict(sk='#d9a27a',hat='crown',hatc='#8e1f1f',fh='beard',fc='#6b3f26',cloth='#8e1f1f',props=('cape','sabre'),mouth=frown,brow='#6b3f26',bw=9))},
 'prestige':{'J':(341,'#2a2a2a','#000000',dict(sk='#e5b99a',hat='tophat',hatc='#1a1a1a',hair='short',hc='#1d1410',fh='mous',fc='#1d1410',cloth='#1a1a1a',props=('vest',),glasses=True,brow='#1d1410')),
          'Q':(342,'#3a1a1a','#0a0000',dict(sk='#f0c6a0',hair='bun',hc='#1a120c',cloth='#7a1f2e',props=('chain','purse'),brow='#1a120c',bw=5)),
          'K':(343,'#2a1a10','#000000',dict(sk='#d9a27a',hat='crown',hatc='#c8794a',fh='beard',fc='#c9c3bb',cloth='#1a1a1a',props=('cape','mace'),brow='#c9c3bb',bw=8))},
}
F={d:{r:inner(P1(*v[:3],**v[3])) for r,v in R.items()} for d,R in D.items()}
# alternate portraits for Tavern heroes (shop skins): «legend» versions
S=[('hetman',351,'#2a1a3a','#0a0614',dict(sk='#e5b99a',hat='kubanka',hatc='#4a1a6a',fh='cossack',fc='#e9e2d4',cloth='#2a1a3a',props=('cape','mace','halo'),brow='#e9e2d4',bw=9)),
 ('witch',352,'#1a3a2a','#04140a',dict(sk='#c9d6b0',hair='long',hc='#1a120c',hat='hood',hatc='#14301f',cloth='#14301f',props=('orb','smoke'),mouth=grin,brow='#1a120c',bw=6)),
 ('kobzar',353,'#3a2a5a','#100a20',dict(sk='#e8d0b0',hair='long',hc='#e9e2d4',fh='beard',fc='#e9e2d4',cloth='#3a2a5a',props=('bandura','halo'),brow='#e9e2d4',bw=8)),
 ('sultan',354,'#5a1a3a','#1a0410',dict(sk='#c98a62',hat='fez',hatc='#7a1f2e',fh='beard',fc='#1d1410',cloth='#5a1a3a',props=('cape','hookah','chain'),brow='#1d1410',bw=8)),
 ('diva',355,'#7a2a5a','#2a0a1e',dict(sk='#f2c9a6',hair='curly',hc='#7a1f2e',hat='wreath',hatc='#ff7a8a',cloth='#1a1a1a',props=('chain','mic'),mouth=open_,brow='#7a1f2e',bw=5)),
 ('voevoda',356,'#2a3a4a','#080e14',dict(sk='#d9a27a',hat='helm',hatc='#c9c3bb',fh='beard',fc='#3a2a20',cloth='#2a3a4a',props=('cape','shield'),mouth=frown,brow='#3a2a20',bw=9)),
 ('borsch',357,'#8a2a1a','#2a0804',dict(sk='#e5b99a',hat='toque',fh='mous',fc='#6b3f26',cloth='#f4efe6',props=('apron','ladle'),mouth=grin,cheeks=True,brow='#6b3f26')),
 ('archmage',358,'#1a1a4a','#000010',dict(sk='#e8d0b0',hat='hood',hatc='#0a0a2a',fh='beard',fc='#9a7ae0',cloth='#0a0a2a',props=('cape','orb','halo'),brow='#9a7ae0',bw=8)),
]
P={}; K={}
for k,n,g1,g2,kw in S:
    try: P['pt%d'%n]=P1(n,g1,g2,**kw)
    except Exception as e:
        kw={x:y for x,y in kw.items() if x!='props'}; kw['props']=('cape',); P['pt%d'%n]=P1(n,g1,g2,**kw); print('fallback',k,e)
    K[k]='pt%d'%n
json.dump({'F':F,'P':P,'K':K},open('/home/claude/gen/kz171.json','w'))
html='<html><body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;width:1000px">'
for d,R in F.items():
    for r,v in R.items(): html+=f'<div style="width:150px;height:150px;position:relative"><svg viewBox="0 0 280 280">{v}</svg><b style="position:absolute;left:4px;top:2px;color:#fff;font:12px sans-serif">{d} {r}</b></div>'
for k,v in zip(K,P.values()): html+=f'<div style="width:150px;height:150px;position:relative">{v}<b style="position:absolute;left:4px;top:2px;color:#fff;font:12px sans-serif">{k}</b></div>'
open('/home/claude/gen/kz171.html','w').write(html+'</body></html>'); print('ok',len(P))
