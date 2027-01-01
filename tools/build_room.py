"""Bakes assets/tex/room.webp: the light and the background of every scene.
Usage: python3 build_room.py <hall as a float32 .npy, height x width x 3>     (needs playwright, numpy, pillow and a server on port 8101)
The hall is Poly Haven's "Dancing Hall" light map (CC0), as shipped in the npm package @pmndrs/assets (hdri/hall.exr)."""
import base64, os, sys, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__)); X = np.linspace(0, 1, 20001)
enc = lambda v: (np.interp(v, X**2.2 / (1.02 - X), X) * 255).round().astype(np.uint8)  # surface.js undoes this
a = np.load(sys.argv[1]); a = np.stack([np.asarray(Image.fromarray(a[..., k]).resize((1024, 512), Image.BILINEAR)) for k in range(3)], -1).clip(0)
h, lum = np.linspace(0, 1, 512)[:, None, None], a.mean(-1, keepdims=True); low = np.clip((h - .515) / .03, 0, 1); a = a * (1 - low) + (lum * .75 + a * .25) * np.array([.30, .32, .36]) * low  # the wooden floor turns to dark rubber
Image.fromarray(enc(a)).save(f'{here}/hall.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(); g.on('pageerror', lambda e: print('ERR', e)); g.on('console', lambda m: m.type == 'error' and print(m.text[:400]))
    g.goto('http://localhost:8101/tools/room.html'); g.wait_for_function('window.done', timeout=110000); d = np.frombuffer(base64.b64decode(g.evaluate('window.out')), np.float16).reshape(1024, 2048, 3)[::-1].astype(np.float32)
os.remove(f'{here}/hall.png'); Image.fromarray(enc(d)).save(f'{here}/../assets/tex/room.webp', quality=80, method=6); Image.fromarray(enc(d)).save('/tmp/room.png'); print(d.max(), d.mean())
