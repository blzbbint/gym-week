"""Redraws assets/stills. Usage: python3 build_stills.py <female|male> <part> <of> [ids]     (needs playwright and a server on port 8101)
Part and of split the work, for example 0 3, 1 3, 2 3."""
import base64, os, sys
from playwright.sync_api import sync_playwright
sex, part, of = sys.argv[1:4]; only = '&only=' + sys.argv[4] if len(sys.argv) > 4 else ''; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/stills', sex[0]); os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(); g.on('pageerror', lambda e: print('ERR', e))
    g.goto(f'http://localhost:8101/tools/stills.html?sex={sex}&part={part}&of={of}{only}'); g.wait_for_function('window.done', timeout=600000); r = g.evaluate('window.out')
for k, v in r.items(): open(f'{out}/{k}.webp', 'wb').write(base64.b64decode(v.split(',')[1]))
print(sex, len(r), sum(len(v) for v in r.values()) * 3 // 4 // max(len(r), 1) // 1024, 'KB each')
