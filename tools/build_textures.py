"""Prepares assets/tex/*.webp from CC0 photo textures.
Usage: python3 build_textures.py <folder with the downloaded sources> <output folder>
Sources (all CC0): Poly Haven (leather, from the npm package fitout-assets), ambientCG (Fabric026, Metal009, from aframe-enviropacks), @pmndrs/assets normals (0008, 0014, 0015, 0021)."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
SRC, OUT = sys.argv[1], sys.argv[2]
P = lambda f: Image.open(f'{SRC}/{f}')
def xy(im, size): a = np.asarray(im.convert('RGB').resize((size, size), Image.LANCZOS)).astype(float); return a[..., 0], a[..., 1]
def grey(im, size): return np.asarray(im.convert('L').resize((size, size), Image.LANCZOS)).astype(float)
def save(name, *ch, q=82): Image.fromarray(np.stack(ch, -1).clip(0, 255).round().astype(np.uint8), 'RGB').save(f'{OUT}/{name}.webp', quality=q, method=6)
ACG = 'pk/aframe-enviropacks/package/asset/'
norm = lambda a, lo=0, hi=255: (a - a.min()) / max(a.max() - a.min(), 1) * (hi - lo) + lo
# red, green = bumps. blue = a roughness or shade map that goes with them
save('fold', *xy(P('src/n/0014.webp'), 512), norm(grey(P(ACG + 'Fabric026_2K-JPG/Fabric026_2K_Color.jpg'), 512)))
save('weave', *xy(P(ACG + 'Fabric026_2K-JPG/Fabric026_2K_Normal.jpg').crop((0, 0, 1024, 1024)), 512), norm(grey(P(ACG + 'Fabric026_2K-JPG/Fabric026_2K_Roughness.jpg').crop((0, 0, 1024, 1024)), 512)))
save('grain', *xy(P('src/n/0021.webp'), 512), norm(np.asarray(P('src/fit/fabric.leather.2.webp').convert('RGB').resize((512, 512))).astype(float)[..., 1]))
save('rubber', *xy(P('src/n/0015.webp'), 512), norm(grey(P(ACG + 'Metal009_2K-JPG/Metal009_2K_Roughness.jpg'), 512)))
save('tread', *xy(P('src/n/0008.webp'), 512), norm(grey(P('src/n/0008.webp'), 512)))
# speckled gym floor: black rubber with grey and blue flecks
rng = np.random.default_rng(4); n = 1024; base = np.full((n, n, 3), 30.) + gaussian_filter(rng.normal(0, 1, (n, n)), 14, mode='wrap')[..., None] * 55 + gaussian_filter(rng.normal(0, 1, (n, n)), .7, mode='wrap')[..., None] * 9
for col, count, size in (((150, 154, 162), 1500, (1.6, 4.2)), ((96, 100, 108), 2200, (1.4, 3.8)), ((52, 108, 190), 650, (1.6, 3.8))):
    for _ in range(count):
        cx, cy, r, st, an = rng.uniform(0, n), rng.uniform(0, n), rng.uniform(*size), rng.uniform(.5, 1), rng.uniform(0, 3.14); k = int(r * 2) + 2
        yy, xx = np.mgrid[-k:k + 1, -k:k + 1]; u, v = xx * np.cos(an) + yy * np.sin(an), (yy * np.cos(an) - xx * np.sin(an)) / st; w = np.clip(r + .5 - np.hypot(u, v) * (1 + .25 * np.sin(np.arctan2(v, u) * 3 + an * 5)), 0, 1)[..., None] * rng.uniform(.45, .95)
        ix, iy = (int(cx) + xx) % n, (int(cy) + yy) % n; base[iy, ix] = base[iy, ix] * (1 - w) + np.array(col) * w
Image.fromarray(base.clip(0, 255).astype(np.uint8)).save(f'{OUT}/floor.webp', quality=80, method=6)
