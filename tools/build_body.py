"""Builds a person: assets/<sex>.json (mesh) and assets/tex/skin-<sex>.webp, assets/tex/bits-<sex>.webp (pictures).
Usage: python3 build_body.py <path to makehuman/data> <path to ara3d-data/assets> <output folder> <female|male>
Everything comes from MakeHuman's CC0 assets. The hair, eyes, brows, lashes, shoes and skins are read from the npm package ara3d-data, which repacks them."""
import base64, gzip, json, struct, sys, numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
D, PACK, OUT, SEX = sys.argv[1:5]; MALE = SEX == 'male'

# ---- mesh ----
V, VT, faces, fuv, grp = [], [], {}, {}, None
for l in open(f'{D}/3dobjs/base.obj'):
    if l.startswith('v '): V.append(list(map(float, l.split()[1:4])))
    elif l.startswith('vt '): VT.append(list(map(float, l.split()[1:3])))
    elif l.startswith('g '): grp = l.split()[1]
    elif l.startswith('f '):
        q = [p.split('/') for p in l.split()[1:]]; faces.setdefault(grp, []).append([int(p[0]) - 1 for p in q]); fuv.setdefault(grp, []).append([int(p[1]) - 1 for p in q])
V = np.array(V); VT = np.array(VT); T = f'{D}/targets/'
def target(path, w):
    for l in open(T + path + '.target'):
        if l[0] == '#' or not l.strip(): continue
        a = l.split(); V[int(a[0])] += w * np.array(list(map(float, a[1:4])))
for race, w in (('caucasian', .5), ('asian', .5)): target(f'macrodetails/{race}-{SEX}-young', w)
MU = .6 if MALE else .45
for m, w in (('averagemuscle', 1 - MU), ('maxmuscle', MU)):
    target(f'macrodetails/universal-{SEX}-young-{m}-averageweight', w)
    target(f'macrodetails/proportions/{SEX}-young-{m}-averageweight-idealproportions', .7 * w)
if not MALE: target('breast/female-young-averagemuscle-averageweight-mincup-maxfirmness', .55)

# ---- skeleton, reduced to the bones we animate ----
rig = json.load(open(f'{D}/rigs/default.mhskel')); wts = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']
J = lambda b, e='head': V[rig['joints'][rig['bones'][b][e]]].mean(0)
def reduce(b):
    s = b[-2:] if b[-2:] in ('.L', '.R') else ''
    n = b[:-2] if s else b
    if n.startswith('finger'): return n + s
    if n.startswith('toe'): return 'foot' + s
    if n.startswith('metacarpal') or n == 'wrist': return 'wrist' + s
    if n.startswith('upperarm'): return 'upperarm' + s
    if n in ('lowerarm01', 'lowerarm02', 'foot'): return n + s
    if n in ('clavicle', 'shoulder01'): return 'clavicle' + s
    if n.startswith('upperleg'): return 'upperleg' + s
    if n.startswith('lowerleg'): return 'lowerleg' + s
    if n == 'pelvis' or n == 'root': return 'root'
    if n == 'breast': return 'spine02'
    if n.startswith('spine'): return n
    if n.startswith('neck'): return 'neck01'
    return 'head'
bones = []
for b in rig['bones']:
    r = reduce(b)
    if r not in bones: bones.append(r)
BI = {b: i for i, b in enumerate(bones)}
W = np.zeros((len(V), len(bones)))
for b, lst in wts.items():
    for i, w in lst: W[i, BI[reduce(b)]] += w
S = .1  # decimetres to metres
if MALE: S *= 7.44 / (J('upperleg01.L')[1] - J('foot.L')[1])  # same leg length as the woman, so both fit the same machines
joints = {}
for b in bones:
    s = b[-2:] if b[-2:] in ('.L', '.R') else ''; n = b[:-2] if s else b
    src = {'upperarm': 'upperarm01', 'upperleg': 'upperleg01', 'lowerleg': 'lowerleg01'}.get(n, n) + s
    joints[b] = J(src)
extra = {}
for s in ('.L', '.R'):
    extra['fingertip3' + s] = J('finger3-3' + s, 'tail'); extra['knuckle2' + s] = J('finger2-1' + s); extra['knuckle5' + s] = J('finger5-1' + s); extra['knuckle3' + s] = J('finger3-1' + s); extra['toe' + s] = J('toe2-1' + s)
for g_, s_ in (('helper-l-eye', '.L'), ('helper-r-eye', '.R')): extra['eye' + s_] = V[np.unique(np.array(faces[g_]))].mean(0)
extra['headtop'] = J('head', 'tail'); extra['shoulderL'] = J('upperarm01.L'); extra['neck'] = J('neck01')

body = [f for f in faces['body']]
used = np.unique(np.concatenate([np.array(f) for f in body]))
tri = np.array([t for f in body for t in ([f[0], f[1], f[2]], [f[0], f[2], f[3]])] if len(body[0]) == 4 else body)

# ---- helpers ----
nb = [set() for _ in V]
for f in body:
    for i in range(len(f)): nb[f[i]].update((f[i - 1], f[(i + 1) % len(f)]))
A = {i: list(nb[i]) for i in used}
def normals(P, tri):
    n = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, tri[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hipY, neckY, shY, shX, ankY, kneeY = joints['upperleg.L'][1], joints['neck01'][1], joints['upperarm.L'][1], joints['upperarm.L'][0], joints['foot.L'][1], joints['lowerleg.L'][1]
armW = W[:, [BI[b] for b in bones if b.split('.')[0] in ('upperarm', 'lowerarm01', 'lowerarm02', 'wrist') or b.startswith('finger')]].sum(1)
def relax(P, amount, times):
    for _ in range(times):
        Q = P.copy()
        for i in used:
            if amount[i] > .02: Q[i] = P[i] + .55 * amount[i] * (P[A[i]].mean(0) - P[i])
        P = Q
    return P
SKIN = V.copy()

# ---- parts that MakeHuman fits to the body: hair, eyes, brows, lashes, shoes ----
KIND = {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint8Array': 'u1'}
def pack(name):
    b = gzip.decompress(open(f'{PACK}/proxies/{name}.pack', 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; d = json.loads(b[8:8 + n])
    p = {a['name']: np.frombuffer(b, KIND[a['type']], a['length'], 8 + n + a['offset']) for a in d['arrays']}; m = d['meta']
    s = np.array([abs(SKIN[a, i] - SKIN[b_, i]) / c for i, (a, b_, c) in enumerate(m['scale'])]); R, w = p['refs'].reshape(-1, 3), p['weights'].reshape(-1, 3)
    pos = (SKIN[R] * w[..., None]).sum(1) + p['offsets'].reshape(-1, 3) * s; wt = np.maximum((W[R] * w[..., None]).sum(1), 0)
    return pos, wt / wt.sum(1, keepdims=True), p['faceVerts'].reshape(-1, 4), p['faceUVs'].reshape(-1, 4), p['uvs'].reshape(-1, 2).astype(float), p['deleteVerts']
shoes = pack('shoes_shoes05')
SOLE = joints['foot.L'][1] - (.0892 if MALE else .095) / S; low = shoes[0][:, 1].min()  # thicker running-shoe sole, so the ankle height the poses were made for stays right
shoes[0][:, 1] -= (low - SOLE) * (1 - ss(low + .1, joints['foot.L'][1] - .1, shoes[0][:, 1]))

# ---- clothes, as signed distances to the hem in metres (positive = covered). athlete.js cuts the cloth along the same lines ----
yy = lambda v_: v_ * S - FLOOR
FLOOR = shoes[0][:, 1].min() * S
L = dict(hip=yy(hipY), shoulder=yy(shY), ankle=yy(ankY), knee=yy(kneeY), shoulderX=shX * S, topHem=yy(hipY) + (-.005 if MALE else .075), waist=yy(hipY) + .135, legHem=yy(kneeY) + .06 if MALE else yy(ankY) + .085, sock=.200 if MALE else .152)
def top_d(p):
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; fr = ss(-.02, .03, z - .0)
    neck = (np.hypot(x / .092, np.minimum(0, y - L['shoulder'] - .075) / (.085 + .05 * fr)) - 1) * .09; hole = (np.hypot(np.maximum(0, L['shoulderX'] + .035 - x) / .062, np.minimum(0, y - L['shoulder'] + .005) / .118) - 1) * .06  # open at the top, so the straps run over the shoulders
    return np.min([y - L['topHem'], neck, np.where(y > L['shoulder'] - .16, hole, 1.)], 0)
def bottom_d(p): return np.min([L['waist'] - p[:, 1], p[:, 1] - L['legHem'], np.where((np.abs(p[:, 0]) > .235) & (p[:, 1] > .8), -1., 1.)], 0)
M_ = lambda P: P * S - np.array([0, FLOOR, 0])
dT, dB = top_d(M_(SKIN)), bottom_d(M_(SKIN)); torsoW = 1 - ss(.15, .5, armW); dT = np.where(armW > .75, -1, dT); dB = np.where(armW > .3, -1, dB)

def flatten(P, sg):  # a sports top is one smooth curve: fit it to the surrounding surface
    c = [i for i in used if sg * P[i, 0] > .3 and joints['spine03'][1] < P[i, 1] < shY and armW[i] < .2 and P[i, 2] > .3]
    p = P[c]; ap = p[p[:, 2].argmax()]; r = np.hypot(p[:, 0] - ap[0], p[:, 1] - ap[1]); ring = (r > .34) & (r < 1.0)
    B = lambda q: np.stack([(q[:, 0] - ap[0])**i * (q[:, 1] - ap[1])**k for i in range(4) for k in range(4 - i)], 1)
    k = np.linalg.lstsq(B(p[ring]), p[ring][:, 2], rcond=None)[0]; w = 1 - ss(.55, .98, r); fit = np.minimum(B(p) @ k, ap[2] - .02)
    P[c, 2] = p[:, 2] * (1 - w) + fit * w
WEAR = relax(SKIN, np.maximum(ss(.01, .06, dT), ss(.01, .06, dB)) * torsoW, 14)
for sg in (1, -1): flatten(WEAR, sg)
Ns = normals(SKIN, tri); near = 1 - ss(.004, .024, np.maximum(dT, dB)); gap = ((WEAR - SKIN) * Ns).sum(1); WEAR += Ns * (np.maximum(gap, 0) - gap)[:, None] * near[:, None]; gap = ((WEAR - SKIN) * Ns).sum(1)  # at a hem the cloth lies on the skin
V = WEAR  # muscles are placed on the clothed shape
# ---- muscle regions, in rest pose (x = side, y = up, z = front) ----
N = normals(V, tri)
X, Y, Z = np.abs(V[:, 0]), V[:, 1], V[:, 2]
knee = joints['lowerleg.L']; hip = joints['upperleg.L']; sp3 = joints['spine03'][1]; sp1 = joints['spine01'][1]
def ell(c, r, x=X): return 1 - ss(.72, 1.12, np.sqrt(((x - c[0]) / r[0])**2 + ((Y - c[1]) / r[1])**2 + ((Z - c[2]) / r[2])**2))
back, frontN, sideN = ss(-.15, .45, -N[:, 2]), ss(.05, .5, N[:, 2]), ss(.25, .75, np.abs(N[:, 0]))
legc = np.clip((hip[1] - Y) / (hip[1] - knee[1]), 0, 1); legx = hip[0] + (knee[0] - hip[0]) * legc
torso = 1 - ss(.2, .55, armW)
M = {
 'glute': ell((hip[0] - .02, hip[1] - .35, -1.05), (1.15, 1.25, 1.35)) * ss(-.35, .3, -N[:, 2]) * ss(.06, .2, X) * torso,
 'gmed': ell((hip[0] + .5, hip[1] + .4, -.1), (.85, 1.0, 1.15)) * ss(.1, .6, np.abs(N[:, 0])) * torso,
 'ham': ss(hip[1] - 1.25, hip[1] - 1.7, Y) * ss(knee[1] - .1, knee[1] + .7, Y) * ss(-.05, .5, -N[:, 2]),
 'adductor': ss(hip[1] - .55, hip[1] - 1.1, Y) * ss(hip[1] - 3.0, hip[1] - 1.7, Y) * ss(.2, .7, -np.sign(V[:, 0]) * N[:, 0]) * (X < 1.3),
 'lat': (lambda q: ss(-.05, .16, q) * (1 - ss(.86, 1.06, q)) * ss(0, .16, X - (.12 + .42 * q)) * (1 - ss(0, .3, X - (.62 + 1.5 * q))))((Y - (sp3 - 1.0)) / (shY - .55 - sp3 + 1.0)) * ss(-.02, .5, -N[:, 2] + .3 * np.abs(N[:, 0])) * torso,
 'midback': ell((.38, shY - .55, -.9), (.95, 1.15, 1.3)) * back * ss(.05, .16, X) * torso,
 'abs': ss(hip[1] + .55, hip[1] + 1.0, Y) * (1 - ss(sp3 + .75, sp3 + 1.25, Y)) * frontN * (1 - ss(.5, .72, X)),
 'oblique': ss(hip[1] + .7, hip[1] + 1.15, Y) * (1 - ss(sp3 + .5, sp3 + 1.1, Y)) * ss(.35, .75, np.abs(N[:, 0])) * ss(.6, .8, X) * torso,
 'quad': ss(hip[1] - .7, hip[1] - 1.3, Y) * ss(knee[1] + .05, knee[1] + .75, Y) * ss(.0, .5, N[:, 2]) * torso,
 'chest': ell((.68, shY - .62, .9), (.86, .8, 1.5)) * ss(-.05, .35, N[:, 2]) * ss(.03, .14, X) * torso,
 'delt': ell((shX + .16, shY - .12, .25), (.66, .78, .78)) * ss(-.25, .3, N[:, 2] + .55 * np.abs(N[:, 0])),
 'tricep': W[:, [BI['upperarm.L'], BI['upperarm.R']]].sum(1) * ss(0, .5, -N[:, 2]) * ss(.25, .6, X - shX) * (1 - ss(1.05, 1.4, X - shX)),
 'bicep': W[:, [BI['upperarm.L'], BI['upperarm.R']]].sum(1) * ss(.05, .55, N[:, 2]) * ss(.25, .55, X - shX) * (1 - ss(1.05, 1.4, X - shX)),
 'calf': ss(ankY + 1.5, ankY + 2.1, Y) * (1 - ss(knee[1] - .55, knee[1] - .1, Y)) * ss(-.15, .4, -N[:, 2]),
 'reardelt': ell((shX + .1, shY - .12, -.3), (.62, .7, .62)) * ss(-.05, .45, -N[:, 2]),
 'lowback': ss(hip[1] + .75, hip[1] + 1.25, Y) * (1 - ss(sp3 + .1, sp3 + .8, Y)) * back * ss(.05, .16, X) * (1 - ss(.5, .75, X)) * torso,
}
def smooth_mask(m, k=4):
    for _ in range(k):
        q = m.copy()
        for i in used: q[i] = .5 * m[i] + .5 * m[A[i]].mean()
        m = q
    return m
M = {k: smooth_mask(v) for k, v in M.items()}

# ---- put the parts together ----
parts = []  # pos (dm), triangles, weights, kind, masks, uv
def add(P, T_, Wt, kind, uv=None, mk=None):
    u = np.unique(T_); ix = -np.ones(len(P), int); ix[u] = np.arange(len(u))
    parts.append((P[u], ix[T_], Wt[u], kind, mk[u] if mk is not None else np.zeros((len(u), len(M))), uv[u] if uv is not None else np.zeros((len(u), 2)), normals(P, T_)[u]))
def split(P, fv, fu, uv, Wt, mk=None):  # one vertex per position and picture coordinate
    key = np.stack([fv.ravel(), fu.ravel()], 1); u, inv = np.unique(key, axis=0, return_inverse=True); f = inv.reshape(-1, 4)
    return P[u[:, 0]], np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]), Wt[u[:, 0]], uv[u[:, 1]], None if mk is None else mk[u[:, 0]], u[:, 0]
mk = np.stack([M[k] for k in M], 1); fb, fbu = np.array(body), np.array(fuv['body'])
inShoe = np.zeros(len(SKIN), bool); inShoe[shoes[5]] = True; inShoe &= yy(SKIN[:, 1]) < .125; under = np.maximum(dT, dB) > .022
keep = ~(inShoe[fb].all(1) | under[fb].all(1))
TUCK = SKIN + Ns * ((np.minimum(gap, 0) - .08) * ss(.002, .014, np.maximum(dT, dB)))[:, None]  # covered skin stays behind the cloth
P, T_, Wt, uv, m_, src = split(TUCK, fb[keep], fbu[keep], VT, W, mk); add(P, T_, Wt, 0, uv, m_)
Nw = normals(WEAR, tri)
def cloth(d, kind, lift, extra=0):  # a second layer that stands off the skin, a little more where it hangs loose, close at the edges
    P = WEAR + Nw * (lift * (.45 + .55 * ss(0, .016, d)) + extra)[:, None]
    t = tri[(d[tri] > -.022).any(1)]; add(P, t, W, kind, None, mk)
q = M_(WEAR); y = q[:, 1]
if MALE:
    cloth(dB, 1, .06, .02 + .30 * ss(L['hip'] - .02, L['legHem'], y))  # loose shorts
    cloth(dT, 5, .05, .06 * ss(L['shoulder'], L['shoulder'] - .2, y) + .06 * ss(L['shoulder'] - .22, L['topHem'], y))  # loose tank over them
else:
    cloth(dB, 1, .045); cloth(dT, 5, .05, .05 * ss(L['topHem'] + .14, L['topHem'], y))
U0, HAIR = 1024 / 1536, dict(female=('hair_rehmanpolanski_hair_bun_brown', (30, 21, 17)), male=('hair_short01', (24, 19, 17)))[SEX]
def slot(uv, x, y_, w, h): return np.stack([(x + np.clip(uv[:, 0], .002, .998) * w) / 1536, 1 - (y_ + np.clip(1 - uv[:, 1], .002, .998) * h) / 1024], 1)  # place in the shared picture
def proxy(name, kind, box, head=True, p=None):
    pos, w, fv, fu, uv, _ = p or pack(name)
    if head: w = np.zeros((len(pos), len(bones))); w[:, BI['head']] = 1
    P, T_, Wt, uv, _, _ = split(pos, fv, fu, slot(uv, *box), w); add(P, T_, Wt, kind, uv)
shoes = (*shoes[:2], *(lambda ok: (shoes[2][ok], shoes[3][ok]))(yy(shoes[0][shoes[2]][..., 1]).min(1) < L['sock'] + .004), *shoes[4:]); proxy('', 2, (1024, 0, 512, 512), False, shoes); proxy('eyes_low-poly', 4, (1024, 768, 256, 256))
SOLID = sum(len(p[1]) for p in parts) * 3
proxy('eyebrows_eyebrow001', 6, (1024, 512, 256, 256)); proxy('eyelashes_eyelashes01', 6, (1280, 512, 256, 256)); proxy(HAIR[0], 3, (0, 0, 1024, 1024))

# ---- pictures ----
Tx = f'{PACK}/textures/'
import os; os.makedirs(f'{OUT}/tex', exist_ok=True)
sk = Image.open(f'{Tx}skin_young_asian_{SEX}.jpg').convert('RGB'); flat = np.asarray(sk.resize((64, 64))).reshape(-1, 3).mean(0).astype(int)
dr = ImageDraw.Draw(sk); w_, h_ = sk.size
for f, g in zip(fbu, keep | False):  # skin that clothes or shoes hide is painted over, so the picture never shows it
    if not g: dr.polygon([(VT[i][0] * w_, (1 - VT[i][1]) * h_) for i in f], fill=tuple(flat), outline=tuple(flat))
def hairline(im):  # hair does not start at a line: short strands thin out over the skin beside it
    n = 1024; at = np.full((n, n, 3), np.nan); head = joints['head'][1] - .3
    for f, g in zip(fb, fbu):
        if SKIN[f][:, 1].min() < head: continue
        for k in ((0, 1, 2), (0, 2, 3)):
            u, p = VT[g[list(k)]] * [n, -n] + [0, n], SKIN[f[list(k)]]; lo, hi = np.floor(u.min(0)).astype(int), np.ceil(u.max(0)).astype(int); xx, yy_ = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); q = np.stack([xx.ravel(), yy_.ravel()], 1) + .5
            try: w = np.linalg.solve(np.vstack([u.T, np.ones(3)]), np.vstack([q.T, np.ones(len(q))])).T
            except np.linalg.LinAlgError: continue
            ok = (w > -.05).all(1) & (q[:, 0] < n) & (q[:, 1] < n); at[q[ok, 1].astype(int), q[ok, 0].astype(int)] = w[ok] @ p
    P, _, fv, fu, uv, _ = pack(HAIR[0]); al = np.asarray(Image.open(f'{Tx}{HAIR[0]}.png').convert('RGBA').getchannel('A')); rng = np.random.default_rng(3); w = rng.dirichlet([1] * 4, (len(fv), 14)); pts = (w[..., None] * P[fv][:, None]).sum(2).reshape(-1, 3); t = (w[..., None] * uv[fu][:, None]).sum(2).reshape(-1, 2)
    pts = pts[al[((1 - t[:, 1]) * (al.shape[0] - 1)).clip(0, al.shape[0] - 1).astype(int), (t[:, 0] * (al.shape[1] - 1)).clip(0, al.shape[1] - 1).astype(int)] > 130]
    have = ~np.isnan(at[..., 0]); d = np.full((n, n), 9.); d[have] = cKDTree(pts).query(at[have])[0] * S * 1000; noise = gaussian_filter(rng.normal(size=(n, n)), (2.2, .5)); noise /= noise.std()
    w = .86 * np.exp(-(np.maximum(d - 1.5, 0) / 4.2) ** 1.4) * (.72 + .28 * noise).clip(0, 1); w = np.where(d > 30, 0, w)[..., None]; a = np.asarray(im).astype(float); return Image.fromarray((a * (1 - w) + np.array(HAIR[1]) * 1.6 * w).clip(0, 255).astype(np.uint8))
hairline(sk.resize((1024, 1024), Image.LANCZOS)).save(f'{OUT}/tex/skin-{SEX}.webp', quality=86)
def picture(name, size, tint=None):
    im = Image.open(Tx + name).convert('RGBA').resize((size, size), Image.LANCZOS); a = np.asarray(im).astype(float); al = a[..., 3:] / 255
    if tint: g = a[..., :3].mean(-1, keepdims=True) / 255; a[..., :3] = np.clip(np.array(tint) * (.35 + 1.75 * g), 0, 255)
    num, den = gaussian_filter(a[..., :3] * al, (6, 6, 0)), gaussian_filter(al, (6, 6, 0)); mean = (a[..., :3] * al).sum((0, 1)) / max(al.sum(), 1)
    a[..., :3] = np.where(al > .5, a[..., :3], np.where(den > .004, num / np.maximum(den, 1e-4), mean)); return Image.fromarray(a.round().clip(0, 255).astype(np.uint8), 'RGBA')  # colour runs past the edges, so no halo
def plain(im):  # the photographed shoe carried a maker's stripes and marks: fill them in from what is around them
    a = np.asarray(im).astype(float); lum = a.mean(-1); m = Image.new('L', im.size); d = ImageDraw.Draw(m)
    for q in ([(214, 556), (300, 536), (362, 548), (396, 726), (268, 744)], [(618, 566), (806, 558), (776, 700), (640, 730), (594, 706)]): d.polygon(q, fill=1)
    hole = (np.asarray(m) > 0) & (lum < 150); d.rectangle((458, 514, 542, 566), fill=2); hole |= np.asarray(m) == 2; hole = gaussian_filter(hole.astype(float), 2.5) > .12
    hole[150:225, 265:335] = True; ok = ~hole; b = a.copy()
    for s in (5, 12, 26): n = gaussian_filter(ok.astype(float), s); f = gaussian_filter(a * ok[..., None], (s, s, 0)) / np.maximum(n, 1e-6)[..., None]; b = np.where((hole & (n > .12))[..., None] & (b == a).all(-1, keepdims=True), f, b)
    return Image.fromarray(b.clip(0, 255).astype(np.uint8))
bits = Image.new('RGBA', (1536, 1024), (128, 128, 128, 255)); dye = Image.open(f'{Tx}{HAIR[0]}_dye.png').size and f'{HAIR[0]}_dye.png'
hair = picture(dye, 1024, HAIR[1]); hair.putalpha(Image.open(f'{Tx}{HAIR[0]}.png').convert('RGBA').resize((1024, 1024), Image.LANCZOS).getchannel('A')); bits.paste(hair, (0, 0))
sh = Image.open(f'{Tx}outfit_shoes05.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS); sh = plain(sh).resize((512, 512), Image.LANCZOS); g = np.asarray(sh.convert('L')).astype(float)[..., None]; c = np.asarray(sh).astype(float); bits.paste(Image.fromarray((g + (c - g) * .12).clip(0, 255).astype(np.uint8)), (1024, 0))
bits.paste(picture('eyebrows_eyebrow001.png', 256), (1024, 512)); bits.paste(picture('eyelashes_eyelashes01.png', 256), (1280, 512)); bits.paste(Image.open(f'{Tx}eyes_darkbrown.png').convert('RGB').resize((256, 256), Image.LANCZOS), (1024, 768))
bits.save(f'{OUT}/tex/bits-{SEX}.webp', quality=84, alpha_quality=80, exact=True)

# ---- pack ----
pos, idxs, wi, ww, kind, mk, nr, uvs, off = [], [], [], [], [], [], [], [], 0
for P, t, w, k, m, uv, n in parts:
    o = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, o, 1); q /= np.maximum(q.sum(1, keepdims=True), 1e-9)
    pos.append(P); idxs.append(t + off); wi.append(o); ww.append(q); kind.append(np.full(len(P), k)); mk.append(m); nr.append(n); uvs.append(uv); off += len(P)
pos = M_(np.concatenate(pos)); assert off < 65536
idxs = np.concatenate(idxs).astype(np.uint16); lo, hi = pos.min(0), pos.max(0); mk = np.concatenate(mk)
wq = np.round(np.concatenate(ww) * 255).astype(int); wq[:, 0] += 255 - wq.sum(1); four = lambda i: np.round(mk[:, i:i + 4] * 255).astype(np.uint8)
bufs = {'position': np.round((pos - lo) / (hi - lo) * 65535).astype(np.uint16), 'uv': np.round(np.concatenate(uvs).clip(0, 1) * 65535).astype(np.uint16), 'normal': np.round(np.concatenate(nr) * 127).astype(np.int8), 'skinIndex': np.concatenate(wi).astype(np.uint8), 'skinWeight': wq.astype(np.uint8),
        'maskA': four(0), 'maskB': four(4), 'maskC': four(8), 'maskD': four(12), 'kind': np.concatenate(kind).astype(np.uint8)[:, None], 'index': idxs.reshape(-1, 1)}
blob, meta = b'', {}
for k, a in bufs.items():
    blob += b'\0' * (-len(blob) % 4); meta[k] = dict(offset=len(blob), count=len(a), size=a.shape[1], type=a.dtype.name); blob += a.astype(a.dtype.newbyteorder('<')).tobytes()
g = lambda p: [round(float(x), 5) for x in p * S - np.array([0, FLOOR, 0])]
json.dump(dict(sex=SEX, data=base64.b64encode(blob).decode(), buffers=meta, solid=SOLID, min=lo.tolist(), max=hi.tolist(), bones=bones, joints={b: g(joints[b]) for b in bones}, points={k: g(p) for k, p in extra.items()}, masks=list(M), lines={k: round(float(v), 4) for k, v in L.items()}), open(f'{OUT}/{SEX}.json', 'w'))
print('verts', off, 'tris', len(idxs), 'bytes', len(blob), 'height', hi[1] - lo[1], 'min', lo); print({b: g(joints[b]) for b in ('upperleg.L', 'lowerleg.L', 'foot.L', 'upperarm.L', 'lowerarm01.L', 'wrist.L', 'head')}); print(L)
