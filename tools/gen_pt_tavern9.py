# Tavern 0.171 heroes (pt190–pt194); same parts as gen_pt_tavern5.py
import json
src=open('/home/claude/nardy/tools/gen_pt_tavern5.py').read().split('U=[')[0]; ns={}; exec(src,ns); P1=ns['P1']; grin=ns['grin']; open_=ns['open_']
U=[('sirko',190,'#6a5a3a','#1e180a',dict(sk='#d9a27a',hat='cap',hatc='#4a3a2a',fh='stubble',fc='#3a2a20',cloth='#5a4a3a',props=('kitten','sash'),mouth=grin,brow='#3a2a20')),
 ('pedlar',191,'#8a6a3a','#2a1a08',dict(sk='#e5b99a',hat='straw',fh='goatee',fc='#6b3f26',cloth='#7a5a3a',props=('bag','coins'),mouth=grin,brow='#6b3f26')),
 ('tsymbal',192,'#2f6a7a','#0a1e24',dict(sk='#d9a27a',hair='curly',hc='#1d1410',fh='mous',fc='#1d1410',cloth='#f4efe6',props=('sash','drum'),mouth=open_,brow='#1d1410')),
 ('baker',193,'#a0603a','#2a1206',dict(sk='#f2c9a6',hat='scarf',hatc='#c0392b',cloth='#f4efe6',props=('apron','bowl'),cheeks=True,mouth=grin,brow='#6b3f26',bw=5)),
 ('lirnyk',194,'#4a3a2a','#140c06',dict(sk='#e8d0b0',hair='long',hc='#e9e2d4',fh='beard',fc='#e9e2d4',cloth='#5a4a3a',props=('bandura','bag'),brow='#e9e2d4',bw=8))]
P={}; K={}
for k,n,g1,g2,kw in U: P['pt%d'%n]=P1(n,g1,g2,**kw); K[k]='pt%d'%n
json.dump({'P':P,'K':K},open('/home/claude/gen/pt_tv9.json','w')); print(len(P))
