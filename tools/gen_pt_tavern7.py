# Tavern 0.168 heroes (pt142–pt163): new faction heroes, neutrals and three player heroes; same parts as gen_pt_tavern5.py
import json
src=open('/home/claude/nardy/tools/gen_pt_tavern5.py').read().split('U=[')[0]; ns={}; exec(src,ns); P1=ns['P1']; grin=ns['grin']; frown=ns['frown']; open_=ns['open_']
U=[
 ('pigeon',142,'#d9a27a','#6a3a1a',dict(sk='#eab892',hat='cap',hatc='#4a6a8a',fh='stubble',fc='#3a2a20',cloth='#6a7a5a',props=('feather',),mouth=grin,brow='#3a2a20')),
 ('yardboss',143,'#8a6440','#2a1608',dict(sk='#d9a27a',hair='bald',hc='#3a2a20',fh='mous',fc='#3a2a20',cloth='#1a1418',props=('chain','vest'),brow='#3a2a20',bw=9,glasses=True)),
 ('tongs',144,'#6a4a9e','#22123e',dict(sk='#f2c9a6',hair='curly',hc='#3a2a20',cloth='#3a2a5a',props=('coal',),cheeks=True,brow='#3a2a20',bw=5)),
 ('cloudy',145,'#7a5ad6','#20103e',dict(sk='#e5b99a',hair='longtop',hc='#c9c3bb',fh='goatee',fc='#c9c3bb',cloth='#1a1418',props=('vest','smoke','hookah'),mouth=grin)),
 ('sentry',146,'#3567a0','#12284a',dict(sk='#eab892',hat='helm',hatc='#8a8580',fh='stubble',fc='#3a2a20',cloth='#3a4a6a',props=('spear',),brow='#3a2a20')),
 ('herald',147,'#2a4a8a','#0a1230',dict(sk='#f0c6a0',hat='kubanka',hatc='#3567a0',fh='mous',fc='#d9a24a',cloth='#7a1f2e',props=('sash','drum'),mouth=open_,brow='#a8742a')),
 ('hustle',148,'#2f7a52','#0e2a1a',dict(sk='#d9a27a',hat='bowler',hatc='#3a2a20',fh='mous',fc='#1d1410',cloth='#5a4a3a',props=('cards',),mouth=grin,brow='#1d1410')),
 ('marked',149,'#1f5a3a','#061a10',dict(sk='#e5b99a',hat='tophat',hatc='#1d1410',fh='goatee',fc='#3a2a20',cloth='#2a2226',props=('chain','cards3'),brow='#3a2a20')),
 ('carp',150,'#4f7486','#1a2a34',dict(sk='#eab892',hair='short',hc='#a8742a',fh='beard',fc='#a8742a',cloth='#6a5a3a',props=('apron','axe'),brow='#a8742a')),
 ('mason',151,'#5a6a7a','#1a222a',dict(sk='#c98a62',hat='cap',hatc='#8a8580',fh='mous',fc='#1d1410',cloth='#4a4a50',props=('apron','tower'),brow='#1d1410')),
 ('courier',152,'#a5466b','#3a1022',dict(sk='#f2c9a6',hat='cap',hatc='#c23b3b',cloth='#3a4a6a',props=('bag',),mouth=open_,cheeks=True,brow='#6b3f26',bw=5)),
 ('changer',153,'#a5466b','#2a0a18',dict(sk='#e8d0b0',hair='short',hc='#1d1410',fh='mous',fc='#1d1410',cloth='#2a2226',props=('tie','coins'),glasses=True)),
 ('flute',154,'#2f8a86','#0e2a2a',dict(sk='#eab892',hat='straw',cloth='#f4efe6',props=('sash',),mouth=open_,cheeks=True,brow='#6b3f26',bw=5)),
 ('choir',155,'#2f6a8a','#0a1a2a',dict(sk='#f0c6a0',hair='braid',hc='#6b3f26',hat='wreath',hatc='#9fc7e8',cloth='#7a1f4e',props=('chain','mic'),mouth=open_,brow='#6b3f26',bw=5)),
 ('dish',156,'#b0602f','#3a1a0a',dict(sk='#f2c9a6',hat='kerch',hatc='#9fc7e8',cloth='#4a6a8a',props=('apron','cup'),cheeks=True,brow='#a8742a',bw=5)),
 ('smoker',157,'#5a3a2a','#140a06',dict(sk='#d9a27a',hat='toque',fh='mous',fc='#3a2a20',cloth='#e9e2d4',props=('apron','grill'),mouth=grin,brow='#3a2a20')),
 ('monk',158,'#6a5a4a','#1a140e',dict(sk='#e5b99a',hat='hood',hatc='#4a3a2a',fh='beard',fc='#c9c3bb',cloth='#4a3a2a',props=('scroll',),brow='#c9c3bb')),
 ('raven',159,'#3a3a4a','#0a0a12',dict(sk='#e8d0b0',hair='long',hc='#1a120c',cloth='#1a1418',props=('feather','orb'),brow='#1a120c',bw=6)),
 ('otamansha',160,'#8a2f3a','#2a0a10',dict(sk='#f0c6a0',hair='braid',hc='#1a120c',hat='kubanka',hatc='#1a120c',cloth='#7a1f2e',props=('sash','sabre'),mouth=grin,brow='#1a120c',bw=6)),
 ('znakhar',161,'#4a6a3a','#122010',dict(sk='#e5b99a',hair='long',hc='#c9c3bb',hat='kerch',hatc='#2f7a52',cloth='#4a3a5a',props=('bowl','halo'),cheeks=True,brow='#c9c3bb',bw=5)),
 ('kum',162,'#8a5a3a','#2a1406',dict(sk='#d9a27a',hair='chub',hc='#3a2a20',fh='cossack',fc='#3a2a20',cloth='#f4efe6',props=('sash','cup'),mouth=grin,brow='#3a2a20')),
 ('yaryna',163,'#8a2f6a','#2a0a22',dict(sk='#f2c9a6',hair='braid',hc='#e0b060',hat='wreath',hatc='#e0896f',cloth='#f4efe6',props=('chain','bandura'),mouth=open_,brow='#a8742a',bw=5)),
]
P={}; K={}
for k,n,g1,g2,kw in U: P['pt%d'%n]=P1(n,g1,g2,**kw); K[k]='pt%d'%n
json.dump({'P':P,'K':K},open('/home/claude/gen/pt_tv7.json','w'))
open('/home/claude/gen/pt_tv7.html','w').write('<html><body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;width:1200px">'+''.join(f'<div style="width:190px;height:190px;position:relative">{v}<b style="position:absolute;left:4px;top:2px;color:#fff;font:12px sans-serif">{k}</b></div>' for k,v in zip(K,P.values()))+'</body></html>')
print(len(P))
