#!/usr/bin/env python3
# A zip of the built site for a game portal.
#   python3 tools/portal_zip.py crazygames|playgama|gd|gm|itch [GAME_ID]
#   python3 tools/portal_zip.py y8 APP_ID GAME_ID   (both from the game's «SDK Initialization» tab on developer.y8.com)
# Everything the game loads is inside (pictures, fonts, sounds); only the radio streams from the CDN.
# playgama: the Playgama Bridge SDK (LGPL-3.0, unmodified) and its config sit next to index.html.
# gd: the GameDistribution SDK with the game id from the GameDistribution dashboard.
import os, sys, zipfile
import re, subprocess
args = [a for a in sys.argv[1:] if not a.startswith('--')]
lite = '--lite' in sys.argv  # pictures, fonts and sounds from the jsDelivr CDN (pinned to this commit): a zip under 4 MB
portal = args[0] if args else 'crazygames'
gd_id = args[1] if len(args) > 1 else 'GD_GAME_ID'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
out = os.path.join(root, 'dist', f'nardy-{portal}' + ('-lite' if lite else '') + '.zip')
CDN = ''
if lite:
    sha = subprocess.check_output(['git', '-C', root, 'rev-parse', 'HEAD'], text=True).strip()
    CDN = f'https://cdn.jsdelivr.net/gh/vladislavbalandyuk-commits/nardy@{sha}/'
ASSET = re.compile(r'''(["'(`])(?:\./)?((?:img|tb|arena|fonts|lib|fx|sfx|snd)/)''')
def cdnify(txt): return ASSET.sub(lambda m: m.group(1) + CDN + m.group(2), txt) if CDN else txt
files = ['index.html', 'app.js', 'app.css', 'app2.css', 'cold.js', 'cold.css', 'en.js', 'ru.js', 'news.js', 'skins.css', 'pages.css', 'qr.js',
         'favicon.svg', 'icon-192.png', 'icon-512.png', 'og.png']
dirs = ['fx', 'sfx', 'snd', 'img', 'tb', 'arena', 'fonts', 'lib']
skip = [os.path.join('snd', 'radio'), os.path.join('img', 'cin'), os.path.join('img', 'ps')]  # the radio streams from the CDN (and is off inside portals)
head = f"<script>window.__PORTAL='{portal}'</script>"
extra = {}
if portal == 'playgama':
    head += "<script src=\"playgama-bridge.js\"></script>"
    sdk = os.path.join(root, 'tools', 'vendor', 'playgama-bridge.js')
    extra['playgama-bridge.js'] = open(sdk, 'rb').read()
    extra['playgama-bridge-config.json'] = b'{}\n'
    extra['PLAYGAMA-BRIDGE-LICENSE.txt'] = open(os.path.join(root, 'tools', 'vendor', 'playgama-bridge-LICENSE'), 'rb').read()
elif portal == 'gd':
    head += ("<script>window.GD_OPTIONS={gameId:'" + gd_id + "',onEvent:function(e){try{window.p114Gd&&window.p114Gd(e)}catch(x){}}};</script>"
             "<script async src=\"https://html5.api.gamedistribution.com/main.min.js\"></script>")
elif portal == 'gm':  # GameMonetize: the game id from the dashboard; the loader is the one from their docs
    head += ("<script>window.SDK_OPTIONS={gameId:'" + gd_id + "',onEvent:function(e){try{window.p139Gm&&window.p139Gm(e)}catch(x){}}};"
             "window.__gmAd=function(){if(typeof sdk!=='undefined'&&typeof sdk.showBanner==='function'){sdk.showBanner();}};"
             "(function(a,b,c){var d=a.getElementsByTagName(b)[0];a.getElementById(c)||(a=a.createElement(b),a.id=c,a.src='https://api.gamemonetize.com/sdk.js',d.parentNode.insertBefore(a,d))})(document,'script','gamemonetize-sdk');</script>")
elif portal == 'y8':  # Y8.com: their SDK only, a pause when the player leaves, no links and no other ad networks in the files
    app_id, game_id = (args[1] if len(args) > 1 else ''), (args[2] if len(args) > 2 else '')
    head += f"<script>window.__Y8ID={{app:'{app_id}',game:'{game_id}'}}</script><script src=\"y8-head.js\"></script><script async src=\"https://cdn.y8.com/minimal-sdk/2-0/y8.min.js\"></script>"
    extra['y8-head.js'] = open(os.path.join(root, 'tools', 'portal-assets', 'y8', 'y8-head.js'), 'rb').read()
    if not app_id: print('!! no App ID yet: the SDK will not start')
# Y8 forbids unused ad scripts and SDKs of other portals, so their addresses are taken out of its files
OFF = re.compile(r'https://(?:sdk\.crazygames\.com|pagead2\.googlesyndication\.com|playgama\.com/ads|sad\.adsgram\.ai|partner\.adsgram\.ai|developer\.playgama\.com|gamemonetize\.com|gamedistribution\.com|telegram\.org/js)[^"\'`\s]*')
TMR = {'setTimeout': '__gsT', 'setInterval': '__gsI', 'clearTimeout': '__gcT', 'clearInterval': '__gcI'}
def clean(t, js=True):
    if portal != 'y8': return t
    t = OFF.sub('about:blank', t)
    return re.sub(r'(?<![\w$.])(?:window\.)?(setTimeout|setInterval|clearTimeout|clearInterval)(?=\s*\()', lambda m: TMR[m.group(1)], t) if js else t
n = 0
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        p = os.path.join(root, f)
        if not os.path.exists(p): continue
        if f == 'index.html':
            s = cdnify(open(p, encoding='utf-8').read()).replace('<head>', '<head>' + head, 1)
            s = re.sub(r'(<div id="boot".*?<b style="white-space:nowrap">).*?</b>', r'\1Kubyk &amp; Kozyr</b>', s, count=1, flags=re.S)  # the loading screen in Latin letters
            if portal == 'y8': s = re.sub(r'<script[^>]*src="https://telegram\.org[^>]*></script>', '', s); s = clean(s)
            z.writestr(f, s)
        elif (lite or portal == 'y8') and f.endswith(('.js', '.css')):
            t = open(p, encoding='utf-8').read(); z.writestr(f, clean(cdnify(t) if lite else t, f in ('app.js', 'cold.js', 'en.js', 'ru.js')))
        else:
            z.write(p, f)
        n += 1
    for d in ([] if lite else dirs):
        for dp, _, fs in os.walk(os.path.join(root, d)):
            rel = os.path.relpath(dp, root)
            if any(rel == k or rel.startswith(k + os.sep) for k in skip): continue
            for f in fs:
                full = os.path.join(dp, f); z.write(full, os.path.relpath(full, root)); n += 1
    for k, v in extra.items():
        z.writestr(k, v); n += 1
print(out, n, 'files', round(os.path.getsize(out) / 1e6, 1), 'MB')
