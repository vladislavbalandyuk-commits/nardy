# Tavern 0.167 heroes (pt139–pt141), same parts as gen_pt_tavern5.py
import json
src=open('/home/claude/nardy/tools/gen_pt_tavern5.py').read().split('U=[')[0]; ns={}; exec(src,ns); P1=ns['P1']; grin=ns['grin']
U=[('loaded',139,'#2f7a52','#0e2a1a',dict(sk='#e5b99a',hat='cap',hatc='#1d1410',fh='goatee',fc='#1d1410',cloth='#5a2a3a',props=('vest','dice2'),mouth=grin,brow='#1d1410')),
 ('lirnyk',140,'#8a6a4a','#2a1a0e',dict(sk='#d9a27a',hair='bald',hc='#c9c3bb',fh='beard',fc='#c9c3bb',cloth='#6a5a4a',props=('bandura',),brow='#c9c3bb')),
 ('varenyk',141,'#b0602f','#3a1206',dict(sk='#f0c6a0',hat='kerch',hatc='#2f7a52',cloth='#f4efe6',props=('apron','bowl'),cheeks=True,brow='#6b3f26',bw=6))]
P={}; K={}
for k,n,g1,g2,kw in U: P['pt%d'%n]=P1(n,g1,g2,**kw); K[k]='pt%d'%n
json.dump({'P':P,'K':K},open('/home/claude/gen/pt_tv6.json','w'))
open('/home/claude/gen/pt_tv6.html','w').write('<html><body style="margin:0;background:#111;display:flex;gap:6px">'+''.join(f'<div style="width:220px;height:220px">{v}</div>' for v in P.values())+'</body></html>')
print(len(P))
