"""Builds assets/female.json or assets/male.json from MakeHuman's CC0 base mesh.
Usage: python3 build_body.py <path to makehuman/data> <output folder> <female|male>"""
import base64, json, sys, numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree, ConvexHull, Delaunay
from skimage.measure import marching_cubes
import fast_simplification
D, OUT, SEX = sys.argv[1], sys.argv[2], sys.argv[3]; MALE = SEX == 'male'

# ---- mesh ----
V, faces, grp = [], {}, None
for l in open(f'{D}/3dobjs/base.obj'):
    if l.startswith('v '): V.append(list(map(float, l.split()[1:4])))
    elif l.startswith('g '): grp = l.split()[1]
    elif l.startswith('f '): faces.setdefault(grp, []).append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
V = np.array(V); T = f'{D}/targets/'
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

# ---- fitted clothing: smooth and lift the skin where cloth covers it ----
nb = [set() for _ in V]
for f in body:
    for i in range(len(f)): nb[f[i]].update((f[i - 1], f[(i + 1) % len(f)]))
def normals(P, tri):
    n = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, tri[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
REST = V.copy()
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hipY, neckY, shY, shX = joints['upperleg.L'][1], joints['neck01'][1], joints['upperarm.L'][1], joints['upperarm.L'][0]
ankY = joints['foot.L'][1]
armW = W[:, [BI[b] for b in bones if b.split('.')[0] in ('upperarm', 'lowerarm01', 'lowerarm02', 'wrist') or b.startswith('finger')]].sum(1)
kneeY = joints['lowerleg.L'][1]
cloth = (ss(kneeY + .1, kneeY + .8, V[:, 1]) if MALE else ss(ankY + .1, ankY + .5, V[:, 1])) * (1 - ss(shY - .5, shY + .1, V[:, 1])) * (1 - ss(.15, .5, armW))
A = {i: list(nb[i]) for i in used}
for it in range(14):
    P = V.copy()
    for i in used:
        if cloth[i] > .02: P[i] = V[i] + .55 * cloth[i] * (V[A[i]].mean(0) - V[i])
    V = P
def flatten(sg):  # a sports top is one smooth curve: fit it to the surrounding surface
    c = [i for i in used if sg * V[i, 0] > .3 and joints['spine03'][1] < V[i, 1] < shY and armW[i] < .2 and V[i, 2] > .3]
    P = V[c]; ap = P[P[:, 2].argmax()]; r = np.hypot(P[:, 0] - ap[0], P[:, 1] - ap[1]); ring = (r > .34) & (r < 1.0)
    B = lambda q: np.stack([(q[:, 0] - ap[0])**i * (q[:, 1] - ap[1])**k for i in range(4) for k in range(4 - i)], 1)
    k = np.linalg.lstsq(B(P[ring]), P[ring][:, 2], rcond=None)[0]; w = 1 - ss(.42, .78, r); fit = np.minimum(B(P) @ k, ap[2] - .02)
    V[c, 2] = P[:, 2] * (1 - w) + fit * w
if not MALE: flatten(1); flatten(-1)
N = normals(V, tri)
V[used] += N[used] * (cloth[used, None] * (.09 + (.16 * ss(kneeY + 1.6, kneeY + .4, V[used][:, 1])[:, None] if MALE else 0)))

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

# ---- eyeballs keep the face closed ----
parts = []  # (pos, tri, weights, kind, masks, rest)
def add(P, T_, Wt, kind, mk=None): parts.append((P, T_, Wt, kind, mk if mk is not None else np.zeros((len(P), len(M)))))
idx = -np.ones(len(V), int); idx[used] = np.arange(len(used))
add(V[used], idx[tri], W[used], 0, np.stack([M[k][used] for k in M], 1))
for g in ('helper-l-eye', 'helper-r-eye'):
    f = np.array(faces[g]); u = np.unique(f); ix = -np.ones(len(V), int); ix[u] = np.arange(len(u))
    t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) if f.shape[1] == 4 else f
    w = np.zeros((len(u), len(bones))); w[:, BI['head']] = 1; add(V[u], ix[t], w, 4)

# ---- shoes and hair: smooth shells grown around the body ----
def shell(inside, lo, hi, step, sigma, level, target_tris):
    ax = [np.arange(l, h, step) for l, h in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    F = gaussian_filter(inside(G.reshape(-1, 3)).reshape(G.shape[:3]).astype(float), sigma)
    v, f, _, _ = marching_cubes(F, level); v = v * step + np.array(lo)
    f = f[:, ::-1]
    v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=target_tris)
    n = normals(v, f)
    if ((v - v.mean(0)) * n).sum() < 0: f = f[:, ::-1]
    return v.astype(float), f
footW = W[:, BI['foot.L']]
fp = V[used][(footW[used] > .35) & (V[used][:, 1] < ankY + .25)]
ground = V[used][:, 1].min()
def hull_in(P, grow):
    c = P.mean(0); H = ConvexHull(P); eq = H.equations
    dist = lambda q: np.concatenate([(c @ eq[:, :3].T + eq[:, 3]).max(1) for c in np.array_split(q, len(q) // 20000 + 1)])
    return dist if grow is None else lambda q: dist(q) < grow
toe, heel = fp[fp[:, 2] > np.percentile(fp[:, 2], 45)], fp[fp[:, 2] < np.percentile(fp[:, 2], 62)]
up1, up2 = hull_in(toe, .07), hull_in(heel, .08)
sole = fp.copy(); sole[:, 1] = np.where(np.arange(len(sole)) % 2, ground - .22, ground + .16); so = hull_in(sole, .1)
lo, hi = fp.min(0) - .6, fp.max(0) + .6
sv, sf = shell(lambda q: up1(q) | up2(q) | so(q), lo, hi, .045, 1.5, .5, 2600)
for s, sg in (('.L', 1), ('.R', -1)):
    w = np.zeros((len(sv), len(bones))); k = ss(ankY - .1, ankY + .45, sv[:, 1]) * .5; w[:, BI['foot' + s]] = 1 - k; w[:, BI['lowerleg' + s]] = k
    add(sv * [sg, 1, 1], sf if sg > 0 else sf[:, ::-1], w, 2)
hd = V[used][W[used][:, BI['head']] > .5]; top = hd[:, 1].max(); hc = np.array([0, top - 1.05, hd[:, 2].mean()]); zf = hd[:, 2].max(); zb = hd[:, 2].min()
skull = hull_in(hd[(hd[:, 1] > top - 1.9) & (np.abs(hd[:, 0]) < .72)], .035); mid = (zf + zb) / 2
skullD = hull_in(hd[(hd[:, 1] > top - 1.9) & (np.abs(hd[:, 0]) < .72)], None)
bun = np.array([0, top - .42, zb - .2])
def hair(q):
    x, yy, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]
    if MALE:  # short hair: shorter at the sides, no knot
        line = top - .36 - .14 * (x / .7)**2 - .62 * ss(mid + .60, mid + .22, z) - .62 * ss(mid - .10, mid - .50, z)
        thick = .02 + .13 * ss(top - .95, top - .15, yy) + .05 * ss(mid, zf, z) * ss(top - .7, top - .3, yy)
        return (skullD(q) < thick) & (yy > line)
    line = top - .40 - .10 * (x / .7)**2 - .62 * ss(mid + .62, mid + .12, z) - .85 * ss(mid - .02, mid - .34, z)  # forehead, over the ear, nape
    knot = (((q - bun) / np.array([.33, .33, .27]))**2).sum(1) < 1
    neck = (np.hypot(x, yy - bun[1]) < .17) & (z < zb + .25) & (z > bun[2])
    return (skull(q) & (yy > line)) | knot | neck
hv, hf = shell(hair, np.array([-1.2, top - 2.3, zb - 1.0]), np.array([1.2, top + .5, zf + .4]), .032, 1.3, .5, 7000)
w = np.zeros((len(hv), len(bones))); w[:, BI['head']] = 1; add(hv, hf, w, 3)

# ---- pack ----
pos, idxs, wi, ww, kind, mk, nr, off = [], [], [], [], [], [], [], 0
for P, t, w, k, m in parts:
    o = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, o, 1); q /= np.maximum(q.sum(1, keepdims=True), 1e-9)
    pos.append(P); idxs.append(t + off); wi.append(o); ww.append(q); kind.append(np.full(len(P), k)); mk.append(m); nr.append(normals(P, t)); off += len(P)
pos = np.concatenate(pos) * S; floor = pos[:, 1].min(); pos[:, 1] -= floor
idxs = np.concatenate(idxs).astype(np.uint16 if off < 65536 else np.uint32)
lo, hi = pos.min(0), pos.max(0)
Q = np.round((pos - lo) / (hi - lo) * 65535).astype(np.uint16)
wq = np.round(np.concatenate(ww) * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
bufs = {'position': Q, 'normal': np.round(np.concatenate(nr) * 127).astype(np.int8), 'skinIndex': np.concatenate(wi).astype(np.uint8), 'skinWeight': wq.astype(np.uint8),
        'maskA': np.round(np.concatenate(mk)[:, :4] * 255).astype(np.uint8), 'maskB': np.round(np.concatenate(mk)[:, 4:8] * 255).astype(np.uint8), 'maskC': np.round(np.concatenate(mk)[:, 8:12] * 255).astype(np.uint8), 'maskD': np.round(np.concatenate(mk)[:, 12:] * 255).astype(np.uint8), 'kind': np.concatenate(kind).astype(np.uint8)[:, None], 'index': idxs.reshape(-1, 1)}
blob, meta = b'', {}
for k, a in bufs.items():
    blob += b'\0' * (-len(blob) % 4); meta[k] = dict(offset=len(blob), count=len(a), size=a.shape[1], type=a.dtype.name); blob += a.astype(a.dtype.newbyteorder('<')).tobytes()
g = lambda p: [round(float(x), 5) for x in p * S - np.array([0, floor, 0])]
y = lambda v_: round(float(v_ * S - floor), 4)
json.dump(dict(sex=SEX, data=base64.b64encode(blob).decode(), buffers=meta, min=lo.tolist(), max=hi.tolist(), bones=bones, joints={b: g(joints[b]) for b in bones}, points={k: g(p) for k, p in extra.items()}, masks=list(M),
    lines=dict(hip=y(hipY), shoulder=y(shY), neck=y(neckY), ankle=y(ankY), knee=y(knee[1]), sole=y(ground + .02), shoulderX=round(shX * S, 4))), open(f'{OUT}/{SEX}.json', 'w'))
print('verts', off, 'tris', len(idxs), 'bytes', len(blob), 'height', hi[1] - lo[1]); print({b: g(joints[b]) for b in ('upperleg.L', 'lowerleg.L', 'foot.L', 'upperarm.L', 'lowerarm01.L', 'wrist.L', 'head')})
