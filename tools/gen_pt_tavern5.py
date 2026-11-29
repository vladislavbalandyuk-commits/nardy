# Tavern 0.164 heroes (pt103–pt138): new faction heroes, ★6 faction legends and neutrals, same flat style
import json
src=open('/home/claude/nardy/tools/gen_pt_tavern2.py').read().split('P={}')[0]; ns={}; exec(src,ns)
face,svg,smile,body,vysh,open_=ns['face'],ns['svg'],ns['smile'],ns['body'],ns['vysh'],ns['open_']
frown='<path d="M126 172 Q140 164 154 172" stroke="#7a2a22" stroke-width="5" stroke-linecap="round" fill="none"/>'
grin='<path d="M122 164 Q140 184 158 164Z" fill="#fff" stroke="#7a2a22" stroke-width="4" stroke-linejoin="round"/>'
star=lambda x,y,c,s=1:f'<path transform="translate({x} {y}) scale({s})" d="M0 -9 L3 -3 L9 -2 L4 2 L6 9 L0 5 L-6 9 L-4 2 L-9 -2 L-3 -3Z" fill="{c}"/>'
crown=lambda c='#e8c070':f'<path d="M98 76 L104 40 L122 62 L140 30 L158 62 L176 40 L182 76Z" fill="{c}" stroke="#7a5a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="140" cy="54" r="5" fill="#c23b3b"/>'
# hair
H={
 'short':lambda c:f'<path d="M84 112 Q82 56 140 52 Q198 56 196 112 Q186 80 140 78 Q94 80 84 112Z" fill="{c}"/>',
 'curly':lambda c:f'<g fill="{c}"><circle cx="96" cy="88" r="16"/><circle cx="116" cy="70" r="17"/><circle cx="140" cy="64" r="18"/><circle cx="164" cy="70" r="17"/><circle cx="184" cy="88" r="16"/><circle cx="88" cy="108" r="11"/><circle cx="192" cy="108" r="11"/></g>',
 'long':lambda c:f'<path d="M74 120 Q66 210 96 232 L184 232 Q214 210 206 120Z" fill="{c}"/>',
 'longtop':lambda c:f'<path d="M82 130 Q76 52 140 48 Q204 52 198 130 Q190 88 140 82 Q90 88 82 130Z" fill="{c}"/>',
 'bald':lambda c:f'<path d="M86 132 Q84 112 92 104 M194 132 Q196 112 188 104" stroke="{c}" stroke-width="10" stroke-linecap="round" fill="none"/>',
 'chub':lambda c:f'<path d="M110 70 Q120 30 140 40 Q132 62 150 70 Q130 74 110 70Z" fill="{c}"/><path d="M86 120 Q84 96 92 90 M194 120 Q196 96 188 90" stroke="{c}" stroke-width="9" stroke-linecap="round" fill="none"/>',
 'bun':lambda c:f'<path d="M82 124 Q78 56 140 52 Q202 56 198 124 Q188 84 140 80 Q92 84 82 124Z" fill="{c}"/><circle cx="140" cy="42" r="20" fill="{c}"/>',
 'braid':lambda c:f'<path d="M84 112 Q84 60 140 58 Q196 60 196 112 Q180 84 140 84 Q100 84 84 112Z" fill="{c}"/><path d="M86 90 Q140 62 194 90" stroke="{c}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M196 110 Q214 160 204 214" stroke="{c}" stroke-width="14" stroke-linecap="round" fill="none"/>',
}
# hats (drawn over hair)
T={
 'cap':lambda c:f'<path d="M86 100 Q88 54 140 52 Q192 54 194 100Z" fill="{c}"/><path d="M84 98 Q150 88 218 104 L214 114 Q150 100 84 110Z" fill="#00000033"/><path d="M84 98 Q150 88 218 104 L214 112 Q150 98 84 108Z" fill="{c}"/>',
 'kerch':lambda c:f'<path d="M82 112 Q78 56 140 50 Q202 56 198 112 Q186 84 140 82 Q94 84 82 112Z" fill="{c}"/><path d="M190 90 Q214 80 222 96 Q206 104 196 100Z" fill="{c}"/>',
 'helm':lambda c:f'<path d="M80 112 Q80 44 140 42 Q200 44 200 112 Z" fill="{c}"/><rect x="134" y="38" width="12" height="72" fill="#00000026"/><path d="M76 110 H204" stroke="#2a2226" stroke-width="8" stroke-linecap="round"/><path d="M140 40 Q150 20 168 22 Q154 30 146 42Z" fill="#c23b3b"/>',
 'tophat':lambda c:f'<rect x="100" y="16" width="80" height="68" rx="4" fill="{c}"/><rect x="100" y="66" width="80" height="10" fill="#c23b3b"/><ellipse cx="140" cy="86" rx="66" ry="12" fill="{c}"/>',
 'fez':lambda c:f'<path d="M106 92 L114 44 H166 L174 92Z" fill="{c}"/><path d="M140 44 Q156 46 160 70" stroke="#1d1410" stroke-width="4" fill="none"/><circle cx="160" cy="72" r="6" fill="#1d1410"/>',
 'toque':lambda c:'<rect x="96" y="44" width="88" height="58" rx="8" fill="#fff"/><circle cx="104" cy="44" r="22" fill="#fff"/><circle cx="140" cy="30" r="26" fill="#fff"/><circle cx="176" cy="44" r="22" fill="#fff"/><rect x="92" y="88" width="96" height="16" rx="4" fill="#ebe6dc"/>',
 'kubanka':lambda c:f'<rect x="92" y="52" width="96" height="44" rx="10" fill="{c}"/><path d="M96 58 Q140 40 184 58 L184 66 Q140 50 96 66Z" fill="#c23b3b"/><g stroke="#00000033" stroke-width="3"><path d="M104 70 v20 M120 70 v22 M136 70 v22 M152 70 v22 M168 70 v20"/></g>',
 'straw':lambda c:'<ellipse cx="140" cy="92" rx="86" ry="18" fill="#d9b87a"/><path d="M96 90 Q98 46 140 44 Q182 46 184 90Z" fill="#e6c88e"/><rect x="96" y="78" width="88" height="10" fill="#c23b3b"/>',
 'wreath':lambda c:f'<g><circle cx="96" cy="78" r="10" fill="#c23b3b"/><circle cx="118" cy="62" r="10" fill="{c}"/><circle cx="140" cy="56" r="11" fill="#c23b3b"/><circle cx="162" cy="62" r="10" fill="#9fc7e8"/><circle cx="184" cy="78" r="10" fill="#c23b3b"/></g>',
 'crown':lambda c:crown(c),
 'hood':lambda c:f'<path d="M70 150 Q66 40 140 36 Q214 40 210 150 Q200 92 140 86 Q80 92 70 150Z" fill="{c}"/>',
 'bowler':lambda c:f'<path d="M98 84 Q100 40 140 40 Q180 40 182 84Z" fill="{c}"/><ellipse cx="140" cy="86" rx="58" ry="10" fill="{c}"/><rect x="98" y="72" width="84" height="8" fill="#00000033"/>',
 'scarf':lambda c:f'<path d="M84 100 Q84 52 140 50 Q196 52 196 100Z" fill="{c}"/><g fill="#f4efe6"><circle cx="108" cy="80" r="4"/><circle cx="130" cy="68" r="4"/><circle cx="154" cy="70" r="4"/><circle cx="176" cy="84" r="4"/></g><path d="M196 96 L222 110 L214 88Z" fill="{c}"/>',
}
# facial hair
F={
 'mous':lambda c:f'<path d="M110 160 Q124 148 140 158 Q156 148 170 160 Q160 172 148 166 Q140 172 132 166 Q120 172 110 160Z" fill="{c}"/>',
 'cossack':lambda c:f'<path d="M108 160 Q124 150 140 158 Q156 150 172 160 Q184 186 196 196 Q172 192 160 168 Q140 172 120 168 Q108 192 84 196 Q96 186 108 160Z" fill="{c}"/>',
 'beard':lambda c:f'<path d="M90 146 Q92 210 140 216 Q188 210 190 146 Q182 178 140 182 Q98 178 90 146Z" fill="{c}"/>',
 'goatee':lambda c:f'<path d="M126 176 Q140 204 154 176 Q140 184 126 176Z" fill="{c}"/>',
 'stubble':lambda c:f'<path d="M96 150 Q104 200 140 204 Q176 200 184 150 Q176 186 140 188 Q104 186 96 150Z" fill="{c}" opacity=".25"/>',
}
# props, drawn around (214,232)
def at(x,y,s,r=0): return f'<g transform="translate({x} {y}) rotate({r})">{s}</g>'
PR={
 'kitten':at(214,236,'<ellipse cx="0" cy="10" rx="26" ry="18" fill="#e8a060"/><circle cx="0" cy="-12" r="16" fill="#e8a060"/><path d="M-14 -22 L-12 -36 L-2 -26Z M14 -22 L12 -36 L2 -26Z" fill="#e8a060"/><circle cx="-6" cy="-14" r="2.5" fill="#1d1410"/><circle cx="6" cy="-14" r="2.5" fill="#1d1410"/><path d="M-3 -6 Q0 -3 3 -6" stroke="#1d1410" stroke-width="2" fill="none"/><path d="M20 18 Q40 12 34 -8" stroke="#e8a060" stroke-width="7" stroke-linecap="round" fill="none"/>'),
 'domino':at(214,232,'<rect x="-18" y="-34" width="36" height="66" rx="6" fill="#f4efe6" stroke="#1d1410" stroke-width="4"/><path d="M-14 0 H14" stroke="#1d1410" stroke-width="3"/><g fill="#1d1410"><circle cx="-8" cy="-22" r="4"/><circle cx="8" cy="-10" r="4"/><circle cx="-8" cy="12" r="4"/><circle cx="8" cy="12" r="4"/><circle cx="-8" cy="24" r="4"/><circle cx="8" cy="24" r="4"/></g>',-14),
 'broom':at(214,236,'<rect x="-4" y="-90" width="8" height="100" rx="3" fill="#8a5a3a"/><path d="M-22 10 H22 L30 46 H-30Z" fill="#d9b87a"/><path d="M-14 14 L-18 44 M0 14 V44 M14 14 L18 44" stroke="#a8844a" stroke-width="3"/>',16),
 'bench':at(140,262,'<rect x="-110" y="-10" width="220" height="14" rx="4" fill="#8a5a3a"/><rect x="-96" y="4" width="10" height="20" fill="#5a3a22"/><rect x="86" y="4" width="10" height="20" fill="#5a3a22"/>'),
 'coal':at(214,236,'<ellipse cx="0" cy="10" rx="26" ry="10" fill="#c9ced6"/><path d="M-22 6 Q0 -30 22 6Z" fill="#3a3a3a"/><g fill="#ff8a3a"><circle cx="-6" cy="-6" r="5"/><circle cx="6" cy="-2" r="4"/><circle cx="0" cy="-14" r="3"/></g>'),
 'hookah':at(214,236,'<path d="M-4 -60 H4 V-20 H-4Z" fill="#c9ced6"/><ellipse cx="0" cy="-64" rx="12" ry="6" fill="#8a5a3a"/><path d="M-20 -20 H20 L16 -6 H-16Z" fill="#c9ced6"/><path d="M-22 -6 Q-30 30 0 36 Q30 30 22 -6Z" fill="#7a5ad6"/><path d="M22 0 Q46 10 40 40" stroke="#3a3a3a" stroke-width="4" fill="none"/>'),
 'shaker':at(214,236,'<path d="M-16 -36 H16 L12 36 H-12Z" fill="#c9ced6"/><rect x="-18" y="-46" width="36" height="12" rx="4" fill="#8a8580"/><path d="M-14 0 H14" stroke="#fff" stroke-width="3" opacity=".6"/>',14),
 'smoke':'<g fill="#e8e2f4" opacity=".55"><circle cx="210" cy="60" r="18"/><circle cx="230" cy="40" r="14"/><circle cx="244" cy="70" r="12"/><circle cx="50" cy="56" r="14"/><circle cx="36" cy="80" r="10"/></g>',
 'spear':at(214,236,'<rect x="-3" y="-120" width="6" height="160" fill="#8a5a3a"/><path d="M0 -150 L12 -118 H-12Z" fill="#c9ced6"/><path d="M-12 -114 H12" stroke="#c23b3b" stroke-width="5"/>',8),
 'shield':at(216,238,'<path d="M0 -42 L34 -30 Q34 20 0 42 Q-34 20 -34 -30Z" fill="#3567a0" stroke="#e8c070" stroke-width="5"/><path d="M0 -26 V24 M-18 -4 H18" stroke="#e8c070" stroke-width="5"/>'),
 'mace':at(214,236,'<rect x="-4" y="-70" width="8" height="100" fill="#5a3a22"/><circle cx="0" cy="-74" r="18" fill="#8a8580"/><g fill="#c9ced6"><path d="M0 -98 l5 8 h-10z"/><path d="M24 -74 l-8 5 v-10z"/><path d="M-24 -74 l8 5 v-10z"/></g>',-20),
 'tower':at(216,236,'<rect x="-26" y="-40" width="52" height="76" fill="#a8a29a"/><path d="M-30 -40 V-56 H-18 V-48 H-6 V-56 H6 V-48 H18 V-56 H30 V-40Z" fill="#a8a29a"/><rect x="-8" y="10" width="16" height="26" rx="8" fill="#3a2a20"/><g stroke="#8a8580" stroke-width="2"><path d="M-26 -20 H26 M-26 0 H26"/></g>'),
 'cards':at(214,234,'<rect x="-30" y="-36" width="40" height="58" rx="5" fill="#f4efe6" stroke="#1d1410" stroke-width="3" transform="rotate(-14)"/><rect x="-10" y="-38" width="40" height="58" rx="5" fill="#f4efe6" stroke="#1d1410" stroke-width="3" transform="rotate(10)"/><path d="M14 -16 q6 -10 12 0 q-6 12 -12 18 q-6 -6 -12 -18 q6 -10 12 0z" fill="#c23b3b" transform="rotate(10)"/>'),
 'joker':at(214,234,'<rect x="-22" y="-36" width="46" height="66" rx="6" fill="#f4efe6" stroke="#1d1410" stroke-width="3"/><path d="M-10 -14 L0 -28 L10 -14 L18 -24 L14 0 H-14 L-18 -24Z" fill="#7a3ad6"/><circle cx="0" cy="10" r="7" fill="#c23b3b"/>'),
 'dice2':at(214,236,'<rect x="-34" y="-24" width="34" height="34" rx="7" fill="#f4efe6" stroke="#1d1410" stroke-width="3" transform="rotate(-12)"/><rect x="2" y="-10" width="34" height="34" rx="7" fill="#c23b3b" stroke="#1d1410" stroke-width="3" transform="rotate(14)"/><g fill="#1d1410"><circle cx="-24" cy="-12" r="3.5"/><circle cx="-12" cy="0" r="3.5"/></g><g fill="#fff"><circle cx="14" cy="4" r="3.5"/><circle cx="26" cy="16" r="3.5"/><circle cx="20" cy="10" r="3.5"/></g>'),
 'purse':at(214,238,'<path d="M-26 -6 Q-30 36 0 36 Q30 36 26 -6Z" fill="#8a5a3a"/><path d="M-22 -8 Q0 -22 22 -8" stroke="#5a3a22" stroke-width="6" fill="none"/><circle cx="0" cy="14" r="8" fill="#e8c070"/>'),
 'coins':at(214,246,'<g fill="#e8c070" stroke="#7a5a1a" stroke-width="3"><ellipse cx="-14" cy="14" rx="18" ry="7"/><ellipse cx="-14" cy="6" rx="18" ry="7"/><ellipse cx="-14" cy="-2" rx="18" ry="7"/><ellipse cx="16" cy="14" rx="18" ry="7"/><ellipse cx="16" cy="6" rx="18" ry="7"/><ellipse cx="2" cy="-12" rx="18" ry="7"/></g>'),
 'hammer':at(214,236,'<rect x="-4" y="-40" width="8" height="80" fill="#8a5a3a"/><rect x="-24" y="-58" width="48" height="22" rx="3" fill="#6a6a6a"/>',-24),
 'anvil':at(140,258,'<path d="M-60 -20 H50 Q70 -20 76 -8 H40 L30 6 H-30 L-40 -6 H-60Z" fill="#4a4a50"/><rect x="-24" y="6" width="48" height="16" fill="#3a3a40"/>'),
 'compass':at(214,234,'<path d="M0 -42 L-20 34 M0 -42 L20 34" stroke="#c9ced6" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-42" r="8" fill="#e8c070"/>'),
 'scroll':at(140,258,'<rect x="-54" y="-14" width="108" height="26" rx="6" fill="#f0e2c4"/><circle cx="-54" cy="-1" r="13" fill="#d9c49c"/><circle cx="54" cy="-1" r="13" fill="#d9c49c"/><path d="M-36 -4 H36 M-36 4 H24" stroke="#8a6a4a" stroke-width="2"/>'),
 'scales':at(214,236,'<rect x="-3" y="-50" width="6" height="80" fill="#e8c070"/><path d="M-36 -40 H36" stroke="#e8c070" stroke-width="5"/><path d="M-36 -40 L-46 -6 H-26Z M36 -40 L26 -6 H46Z" fill="none" stroke="#e8c070" stroke-width="3"/><ellipse cx="-36" cy="-6" rx="14" ry="5" fill="#e8c070"/><ellipse cx="36" cy="-6" rx="14" ry="5" fill="#e8c070"/><rect x="-18" y="28" width="36" height="8" rx="3" fill="#e8c070"/>'),
 'gavel':at(214,236,'<rect x="-4" y="-30" width="8" height="70" fill="#5a3a22"/><rect x="-26" y="-50" width="52" height="24" rx="8" fill="#8a5a3a"/>',30),
 'drum':at(214,240,'<ellipse cx="0" cy="-14" rx="30" ry="10" fill="#f4efe6"/><path d="M-30 -14 V22 Q0 34 30 22 V-14" fill="#c23b3b"/><path d="M-30 -10 L-10 22 L10 -10 L30 22" stroke="#e8c070" stroke-width="3" fill="none"/><path d="M-20 -30 L-6 -16 M22 -34 L8 -18" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/>'),
 'bandura':at(212,232,'<ellipse cx="0" cy="12" rx="30" ry="36" fill="#a8542f"/><rect x="-5" y="-80" width="10" height="60" fill="#5a3a22"/><circle cx="0" cy="12" r="9" fill="#3a2214"/><g stroke="#f4efe6" stroke-width="1.5"><path d="M-14 -16 L-10 40 M-6 -18 L-4 44 M2 -18 L4 44 M10 -16 L12 40"/></g>',-14),
 'mic':at(214,234,'<rect x="-3" y="-10" width="6" height="56" fill="#3a3a3a"/><ellipse cx="0" cy="-22" rx="13" ry="18" fill="#8a8580"/><path d="M-10 -26 H10 M-10 -18 H10" stroke="#3a3a3a" stroke-width="2"/>',-10),
 'trio':'<g transform="translate(214 236)"><ellipse cx="0" cy="18" rx="22" ry="28" fill="#a8542f"/><rect x="-3" y="-60" width="6" height="60" fill="#3a2214"/></g><g transform="translate(64 240)"><ellipse cx="0" cy="-4" rx="24" ry="8" fill="#f4efe6"/><path d="M-24 -4 V20 Q0 30 24 20 V-4" fill="#2f7a52"/></g>',
 'tray':at(214,226,'<ellipse cx="0" cy="0" rx="40" ry="8" fill="#c9ced6"/><path d="M-14 -4 Q-12 -30 0 -30 Q12 -30 14 -4Z" fill="#e8c070"/><rect x="-2" y="-36" width="4" height="8" fill="#e8c070"/>'),
 'cleaver':at(214,236,'<rect x="-4" y="0" width="8" height="40" fill="#5a3a22"/><path d="M-6 0 H30 V-40 Q10 -46 -6 -40Z" fill="#c9ced6"/>',-14),
 'pot':at(140,258,'<path d="M-40 -24 H40 L34 22 H-34Z" fill="#3a3e46"/><ellipse cx="0" cy="-24" rx="40" ry="8" fill="#9a2232"/><path d="M-46 -18 H-40 M40 -18 H46" stroke="#3a3e46" stroke-width="6"/>'),
 'grill':at(214,232,'<rect x="-2" y="-70" width="4" height="110" fill="#c9ced6"/><rect x="-11" y="-56" width="22" height="18" rx="5" fill="#8a3a22"/><rect x="-10" y="-34" width="20" height="10" rx="4" fill="#d96a4a"/><rect x="-11" y="-20" width="22" height="18" rx="5" fill="#8a3a22"/>',-50),
 'bowl':at(214,238,'<path d="M-30 -6 H30 Q28 28 0 30 Q-28 28 -30 -6Z" fill="#f4efe6"/><ellipse cx="0" cy="-6" rx="30" ry="8" fill="#b0303f"/><path d="M-6 -24 Q0 -34 -4 -44 M8 -22 Q14 -32 10 -42" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>'),
 'cup':at(214,240,'<path d="M-18 -26 H18 L14 24 H-14Z" fill="#f4efe6"/><path d="M18 -14 Q34 -10 30 6 Q26 14 16 12" stroke="#f4efe6" stroke-width="6" fill="none"/>'),
 'cards3':at(214,232,'<g stroke="#1d1410" stroke-width="3"><rect x="-34" y="-30" width="36" height="52" rx="5" fill="#9fc7e8" transform="rotate(-18)"/><rect x="-18" y="-34" width="36" height="52" rx="5" fill="#e8c070"/><rect x="0" y="-30" width="36" height="52" rx="5" fill="#c08bff" transform="rotate(18)"/></g>'),
 'sabre':at(214,236,'<path d="M0 30 Q30 -40 4 -110 Q18 -40 -8 30Z" fill="#c9ced6"/><rect x="-14" y="28" width="22" height="8" rx="3" fill="#e8c070"/><rect x="-6" y="34" width="8" height="20" fill="#5a3a22"/>',10),
 'axe':at(214,236,'<rect x="-4" y="-80" width="8" height="120" fill="#8a5a3a"/><path d="M4 -80 Q40 -70 36 -40 Q20 -50 4 -46Z" fill="#c9ced6"/>',6),
 'feather':'<path d="M184 70 Q214 30 236 26 Q226 56 196 82Z" fill="#c23b3b"/>',
 'bag':at(214,236,'<path d="M-24 -10 Q-30 34 0 36 Q30 34 24 -10 Q0 -20 -24 -10Z" fill="#a8844a"/><path d="M-10 -18 Q0 -30 10 -18" stroke="#5a3a22" stroke-width="5" fill="none"/><path d="M-12 10 h24" stroke="#5a3a22" stroke-width="3"/>'),
 'orb':at(214,234,'<circle r="24" fill="#c9b6ff" opacity=".35"/><circle r="15" fill="#e2d6ff"/><circle cx="-5" cy="-5" r="5" fill="#fff"/>'),
 'halo':'<ellipse cx="140" cy="40" rx="50" ry="10" fill="none" stroke="#ffe08a" stroke-width="5"/>',
 'cape':'<path d="M40 280 Q60 220 100 206 L180 206 Q220 220 240 280Z" fill="#7a1f2e"/>',
 'sash':'<path d="M60 230 L220 270" stroke="#c23b3b" stroke-width="18"/>',
 'apron':'<path d="M96 214 Q140 230 184 214 L188 280 H92Z" fill="#f4efe6"/>',
 'mail':'<g fill="none" stroke="#a8a29a" stroke-width="3" opacity=".7"><path d="M60 240 Q140 222 220 240 M54 256 Q140 238 226 256 M50 272 Q140 254 230 272"/></g>',
 'vest':'<path d="M64 280 C70 236 102 214 120 210 L140 250 L160 210 C178 214 210 236 216 280Z" fill="#6a2a3a"/>',
 'chain':'<path d="M108 210 Q140 246 172 210" stroke="#e8c070" stroke-width="6" fill="none"/><circle cx="140" cy="240" r="10" fill="#e8c070"/>',
 'tie':'<path d="M134 206 L146 206 L150 250 L140 262 L130 250Z" fill="#c23b3b"/>',
}
def P1(n,g1,g2,sk,hair=None,hc='#2a1d16',hat=None,hatc='#3a3e46',fh=None,fc=None,cloth='#3a3e46',props=(),mouth=smile,back=(),brow=None,bw=7,cheeks=False,glasses=False):
    nk,hd=face(sk,brow=brow or hc,bw=bw)
    s=''
    if hair=='long': s+=H['long'](hc)
    s+=''.join(PR[p] for p in back)
    s+=nk+body(cloth)+''.join(PR[p] for p in props if p in ('apron','sash','mail','vest','chain','tie','cape'))+hd
    if cheeks: s+='<circle cx="108" cy="150" r="8" fill="#e9967a" opacity=".45"/><circle cx="172" cy="150" r="8" fill="#e9967a" opacity=".45"/>'
    if fh: s+=F[fh](fc or hc)
    s+=mouth
    if glasses: s+='<circle cx="118" cy="126" r="14" fill="none" stroke="#2a1d16" stroke-width="4"/><circle cx="162" cy="126" r="14" fill="none" stroke="#2a1d16" stroke-width="4"/><path d="M132 126 H148" stroke="#2a1d16" stroke-width="4"/>'
    if hair and hair!='long': s+=H[hair](hc)
    if hair=='long': s+=H['longtop'](hc)
    if hat: s+=T[hat](hatc)
    s+=''.join(PR[p] for p in props if p not in ('apron','sash','mail','vest','chain','tie','cape'))
    return svg(n,g1,g2,s)
U=[
 # key, n, bg1, bg2, kwargs
 ('cat',103,'#d9a27a','#7a4a2a',dict(sk='#f2c9a6',hair='curly',hc='#b5532f',cloth='#4a6a8a',props=('kitten',),cheeks=True)),
 ('domino',104,'#8a6440','#3a2614',dict(sk='#d9a27a',hair='bald',hc='#c9c3bb',fh='mous',fc='#c9c3bb',cloth='#5a6a5a',props=('domino',),glasses=True)),
 ('ataman',105,'#8a6440','#2a1608',dict(sk='#e5b99a',hat='kubanka',hatc='#2a1d16',fh='cossack',fc='#2a1d16',cloth='#7a1f2e',props=('sash','mace'),brow='#2a1d16')),
 ('granny',106,'#a8844a','#4a3016',dict(sk='#f0c6a0',hat='kerch',hatc='#c23b3b',cloth='#4a3a5a',props=('broom',),brow='#c9c3bb',bw=5,cheeks=True)),
 ('coal',107,'#6a4a9e','#22123e',dict(sk='#eab892',hair='short',hc='#1d1410',cloth='#2a2226',props=('coal',),fh='stubble',fc='#1d1410')),
 ('mixer',108,'#6a4a9e','#2a1250',dict(sk='#f0c6a0',hair='bun',hc='#c23b3b',cloth='#1a1418',props=('vest','shaker'),brow='#7a2a22',bw=6)),
 ('sultan',109,'#7a5ad6','#20103e',dict(sk='#c98a62',hat='fez',hatc='#b0303f',fh='beard',fc='#1d1410',cloth='#e8c070',props=('chain','hookah','smoke'),brow='#1d1410')),
 ('smokem',110,'#4a3a6e','#120a22',dict(sk='#d9a27a',hat='hood',hatc='#3a2a5a',fh='goatee',fc='#1d1410',cloth='#3a2a5a',props=('smoke','orb'),mouth=grin,brow='#1d1410')),
 ('rookie',111,'#3567a0','#12284a',dict(sk='#f2c9a6',hat='helm',hatc='#8a8580',cloth='#3567a0',props=('spear',),mouth=open_,cheeks=True,brow='#b5532f',bw=5)),
 ('shieldb',112,'#3567a0','#0e1e3a',dict(sk='#e5b99a',hat='helm',hatc='#a8a29a',fh='mous',fc='#6b3f26',cloth='#3a4a6a',props=('mail','shield'),brow='#6b3f26')),
 ('voevoda',113,'#2a4a8a','#0a1230',dict(sk='#d9a27a',hat='helm',hatc='#e8c070',fh='beard',fc='#c9c3bb',cloth='#7a1f2e',props=('cape','mail','sabre'),brow='#c9c3bb',bw=8)),
 ('bastion',114,'#5a6a7a','#1a222a',dict(sk='#c98a62',hair='bald',hc='#1d1410',fh='beard',fc='#1d1410',cloth='#4a4a50',props=('mail','tower'),mouth=frown,brow='#1d1410',bw=9)),
 ('pickp',115,'#2f7a52','#0e2a1a',dict(sk='#eab892',hat='cap',hatc='#3a3e46',cloth='#5a4a3a',props=('purse',),mouth=grin,brow='#3a2a20')),
 ('gamb',116,'#2f7a52','#123a24',dict(sk='#e5b99a',hat='bowler',hatc='#1d1410',fh='mous',fc='#1d1410',cloth='#2a2226',props=('vest','dice2'),brow='#1d1410')),
 ('joker',117,'#5a2a8a','#1a0a2a',dict(sk='#f0c6a0',hat='tophat',hatc='#2a1a3a',fh='goatee',fc='#2a1d16',cloth='#2a1a3a',props=('tie','joker'),mouth=grin)),
 ('cardsh',118,'#2a5a4a','#08201a',dict(sk='#d9a27a',hair='longtop',hc='#1d1410',fh='mous',fc='#1d1410',cloth='#1a1418',props=('chain','cards3'),brow='#1d1410')),
 ('appr',119,'#4f7486','#1a2a34',dict(sk='#f2c9a6',hair='short',hc='#d9a24a',cloth='#7a5a3a',props=('apron','hammer'),cheeks=True,brow='#a8742a',bw=5)),
 ('smith',120,'#4f7486','#12222a',dict(sk='#c98a62',hair='short',hc='#1d1410',fh='beard',fc='#3a2a20',cloth='#3a3a3a',props=('apron','anvil','hammer'),brow='#1d1410')),
 ('forge',121,'#8a4a2a','#2a0e06',dict(sk='#d9a27a',hair='bald',hc='#3a2a20',fh='cossack',fc='#3a2a20',cloth='#2a2226',props=('apron','anvil','mace'),brow='#3a2a20',bw=9)),
 ('archi',122,'#3a6a8a','#0e2232',dict(sk='#e5b99a',hat='bowler',hatc='#4a3a2a',fh='goatee',fc='#6b3f26',cloth='#4a5a6a',props=('scroll','compass'),glasses=True)),
 ('broker',123,'#a5466b','#3a1022',dict(sk='#eab892',hat='cap',hatc='#a5466b',cloth='#e9e2d4',props=('vest','bag'),mouth=grin,brow='#4a2a1a')),
 ('auction',124,'#a5466b','#2a0a18',dict(sk='#e5b99a',hair='short',hc='#c9c3bb',fh='mous',fc='#c9c3bb',cloth='#2a2226',props=('tie','gavel'),glasses=True)),
 ('merchant',125,'#c0506b','#3a0a1a',dict(sk='#d9a27a',hat='tophat',hatc='#3a1a22',fh='beard',fc='#4a2a1a',cloth='#7a1f2e',props=('chain','coins'),brow='#4a2a1a')),
 ('usurer',126,'#6a3a4a','#1a0a10',dict(sk='#e8d0b0',hair='bald',hc='#8a8580',fh='goatee',fc='#8a8580',cloth='#3a2a2a',props=('scales',),glasses=True,mouth=frown)),
 ('drummer',127,'#2f8a86','#0e2a2a',dict(sk='#f2c9a6',hair='curly',hc='#d9a24a',cloth='#f4efe6',props=('drum',),mouth=open_,cheeks=True,brow='#a8742a',bw=5)),
 ('bandura',128,'#2f8a86','#12323a',dict(sk='#f0c6a0',hair='braid',hc='#e0b060',hat='wreath',hatc='#e0896f',cloth='#f4efe6',props=('bandura',),brow='#a8742a',bw=5)),
 ('diva',129,'#8a2f6a','#2a0a22',dict(sk='#f0c6a0',hair='long',hc='#1a120c',cloth='#7a1f4e',props=('chain','mic','feather'),mouth=open_,brow='#1a120c',bw=6)),
 ('troist',130,'#2f6a8a','#0a1a2a',dict(sk='#d9a27a',hat='straw',fh='cossack',fc='#c9c3bb',cloth='#f4efe6',props=('trio',),brow='#c9c3bb')),
 ('waiter',131,'#b0602f','#3a1a0a',dict(sk='#eab892',hair='short',hc='#1d1410',fh='mous',fc='#1d1410',cloth='#1a1418',props=('tie','tray'),brow='#1d1410')),
 ('butcher',132,'#8a2f1f','#2a0a06',dict(sk='#c98a62',hair='bald',hc='#3a2a20',fh='stubble',fc='#1d1410',cloth='#e9e2d4',props=('apron','cleaver'),mouth=grin,brow='#1d1410',bw=9)),
 ('borsch',133,'#b0303f','#3a0a10',dict(sk='#f0c6a0',hat='kerch',hatc='#c23b3b',cloth='#f4efe6',props=('pot',),cheeks=True,brow='#6b3f26',bw=6)),
 ('grill',134,'#5a3a2a','#140a06',dict(sk='#c98a62',hat='scarf',hatc='#2f7a52',fh='beard',fc='#1d1410',cloth='#3a3e46',props=('grill','apron'),brow='#1d1410')),
 ('beggar',135,'#7a6a60','#2a2420',dict(sk='#e5b99a',hat='cap',hatc='#6a5a4a',fh='beard',fc='#8a8580',cloth='#6a5a4a',props=('cup',),mouth=frown,brow='#8a8580')),
 ('gypsy',136,'#8a3a6a','#2a0a22',dict(sk='#d9a27a',hair='long',hc='#1a120c',hat='kerch',hatc='#c23b3b',cloth='#2f7a52',props=('chain','cards'),brow='#1a120c',bw=6)),
 ('hayduk',137,'#6a4a2a','#1a0e06',dict(sk='#e5b99a',hat='kubanka',hatc='#3a2a20',fh='cossack',fc='#6b3f26',cloth='#f4efe6',props=('sash','axe'),brow='#6b3f26')),
 ('kozak',138,'#2a5a8a','#0a1a30',dict(sk='#d9a27a',hair='chub',hc='#2a1d16',fh='cossack',fc='#2a1d16',cloth='#c23b3b',props=('sash','sabre'),mouth=grin,brow='#2a1d16')),
]
P={}; KEY={}
for k,n,g1,g2,kw in U: P['pt%d'%n]=P1(n,g1,g2,**kw); KEY[k]='pt%d'%n
json.dump({'P':P,'K':KEY},open('/home/claude/gen/pt_tv5.json','w'))
open('/home/claude/gen/pt_tv5.html','w').write('<html><body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;width:1200px">'+''.join(f'<div style="width:190px;height:190px;position:relative">{v}<b style="position:absolute;left:4px;top:2px;color:#fff;font:12px sans-serif">{k}</b></div>' for k,v in zip(KEY,P.values()))+'</body></html>')
print(len(P))
