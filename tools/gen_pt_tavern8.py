# Tavern 0.170 heroes (pt164–pt179): Magic faction, new neutrals, T6 doublers, two player heroes; same parts as gen_pt_tavern5.py
import json
src=open('/home/claude/nardy/tools/gen_pt_tavern5.py').read().split('U=[')[0]; ns={}; exec(src,ns); P1=ns['P1']; grin=ns['grin']; frown=ns['frown']; open_=ns['open_']
U=[
 ('shepherd',164,'#6a8a4a','#1e2a12',dict(sk='#f2c9a6',hat='straw',cloth='#f4efe6',props=('sash','spear'),mouth=open_,cheeks=True,brow='#a8742a',bw=5)),
 ('hunter',165,'#4a6a3a','#122010',dict(sk='#d9a27a',hat='cap',hatc='#4a3a2a',fh='stubble',fc='#3a2a20',cloth='#5a6a3a',props=('feather','axe'),brow='#3a2a20')),
 ('cooper',166,'#8a6440','#2a1608',dict(sk='#e5b99a',hair='short',hc='#6b3f26',fh='mous',fc='#6b3f26',cloth='#6a5a3a',props=('apron','hammer'),mouth=grin,brow='#6b3f26')),
 ('deacon',167,'#4a4a6a','#12121e',dict(sk='#f0c6a0',hair='long',hc='#3a2a20',fh='beard',fc='#3a2a20',cloth='#1a1418',props=('scroll','halo'),brow='#3a2a20')),
 ('archer',168,'#3a5a4a','#0a1a12',dict(sk='#eab892',hat='kubanka',hatc='#2f7a52',fh='cossack',fc='#1d1410',cloth='#3a4a3a',props=('sash','spear'),mouth=frown,brow='#1d1410')),
 ('minstrel',169,'#2f8a86','#0e2a2a',dict(sk='#d9a27a',hair='curly',hc='#1d1410',fh='goatee',fc='#1d1410',cloth='#7a1f2e',props=('sash','bandura'),mouth=open_,brow='#1d1410')),
 ('runer',170,'#5a3a9e','#1a0a3a',dict(sk='#f2c9a6',hair='bun',hc='#c9c3bb',cloth='#3a2a5a',props=('scroll','orb'),cheeks=True,brow='#c9c3bb',bw=5)),
 ('warlock',171,'#4a2a7a','#12062a',dict(sk='#e5b99a',hat='hood',hatc='#2a1a4a',fh='goatee',fc='#c9c3bb',cloth='#2a1a4a',props=('orb','smoke'),mouth=grin,brow='#c9c3bb')),
 ('seer',172,'#6a3a8a','#1e0a2e',dict(sk='#f0c6a0',hair='long',hc='#1a120c',hat='kerch',hatc='#5a3a9e',cloth='#4a3a5a',props=('chain','orb'),brow='#1a120c',bw=6)),
 ('archmage',173,'#3a2a8a','#0a0626',dict(sk='#e8d0b0',hat='hood',hatc='#3a2a8a',fh='beard',fc='#e9e2d4',cloth='#2a1a5a',props=('cape','orb','halo'),brow='#e9e2d4',bw=8)),
 ('oracle',174,'#7a3a8a','#22082a',dict(sk='#d9a27a',hair='braid',hc='#e9e2d4',hat='wreath',hatc='#7a5ad6',cloth='#f4efe6',props=('chain','cards'),mouth=open_,brow='#e9e2d4',bw=5)),
 ('echo',175,'#2a5a8a','#0a1430',dict(sk='#f0c6a0',hair='long',hc='#c9c3bb',hat='wreath',hatc='#2f6a8a',cloth='#3a4a6a',props=('sash','drum'),mouth=open_,brow='#c9c3bb',bw=5)),
 ('sotnyk',176,'#3a3a46','#0a0a12',dict(sk='#c9c3bb',hat='helm',hatc='#4a4a50',fh='cossack',fc='#e9e2d4',cloth='#2a2226',props=('cape','sabre'),mouth=frown,brow='#e9e2d4',bw=9)),
 ('clock',177,'#4f7486','#12222a',dict(sk='#e5b99a',hair='bald',hc='#c9c3bb',fh='mous',fc='#c9c3bb',cloth='#3a3a3a',props=('vest','compass'),glasses=True,brow='#c9c3bb')),
 ('kharakt',178,'#2a4a3a','#06140e',dict(sk='#d9a27a',hat='kubanka',hatc='#1d1410',fh='cossack',fc='#1d1410',cloth='#f4efe6',props=('sash','sabre','smoke'),mouth=grin,brow='#1d1410')),
 ('chumak',179,'#8a6a3a','#2a1a08',dict(sk='#d9a27a',hat='straw',fh='mous',fc='#6b3f26',cloth='#f4efe6',props=('sash','bag'),mouth=grin,brow='#6b3f26')),
 ('pupil',180,'#6a7a4a','#1e2410',dict(sk='#f2c9a6',hair='short',hc='#a8742a',cloth='#3a4a6a',props=('scroll',),mouth=open_,cheeks=True,brow='#a8742a',bw=5)),
 ('ferry',181,'#3a6a7a','#0a1a22',dict(sk='#d9a27a',hat='cap',hatc='#3a3e46',fh='beard',fc='#8a8580',cloth='#4a5a6a',props=('spear',),brow='#8a8580')),
 ('potter',182,'#9a5a3a','#2a1206',dict(sk='#e5b99a',hair='bun',hc='#6b3f26',cloth='#7a5a3a',props=('apron','pot'),cheeks=True,brow='#6b3f26',bw=5)),
 ('pathf',183,'#4a6a3a','#0e1a0a',dict(sk='#eab892',hat='kubanka',hatc='#3a2a20',fh='stubble',fc='#3a2a20',cloth='#3a4a2a',props=('feather','compass'),mouth=grin,brow='#3a2a20')),
 ('bellman',184,'#5a5a7a','#12121e',dict(sk='#e8d0b0',hair='bald',hc='#8a8580',fh='beard',fc='#8a8580',cloth='#2a2226',props=('tower',),mouth=open_,brow='#8a8580')),
 ('wrestler',185,'#8a3a2a','#2a0a06',dict(sk='#c98a62',hair='chub',hc='#1d1410',fh='cossack',fc='#1d1410',cloth='#f4efe6',props=('sash',),mouth=grin,brow='#1d1410',bw=9)),
 ('koshovy',186,'#2a3a6a','#080e22',dict(sk='#d9a27a',hat='kubanka',hatc='#c23b3b',fh='cossack',fc='#c9c3bb',cloth='#7a1f2e',props=('cape','mace'),brow='#c9c3bb',bw=8)),
 ('hutsul',187,'#3a5a3a','#0a1a0a',dict(sk='#e5b99a',hat='kubanka',hatc='#2a1d16',fh='mous',fc='#3a2a20',cloth='#c23b3b',props=('sash','axe'),mouth=open_,brow='#3a2a20')),
 ('pani',188,'#8a3a5a','#2a0a18',dict(sk='#f2c9a6',hair='long',hc='#6b3f26',hat='wreath',hatc='#c23b3b',cloth='#7a1f4e',props=('chain','purse'),brow='#6b3f26',bw=5)),
 ('mlynar',189,'#7a6a5a','#221a12',dict(sk='#eab892',hat='cap',hatc='#e9e2d4',fh='mous',fc='#c9c3bb',cloth='#e9e2d4',props=('apron','bag'),mouth=grin,brow='#c9c3bb')),
]
P={}; K={}
for k,n,g1,g2,kw in U: P['pt%d'%n]=P1(n,g1,g2,**kw); K[k]='pt%d'%n
json.dump({'P':P,'K':K},open('/home/claude/gen/pt_tv8.json','w'))
open('/home/claude/gen/pt_tv8.html','w').write('<html><body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;width:1000px">'+''.join(f'<div style="width:190px;height:190px;position:relative">{v}<b style="position:absolute;left:4px;top:2px;color:#fff;font:12px sans-serif">{k}</b></div>' for k,v in zip(K,P.values()))+'</body></html>')
print(len(P))
