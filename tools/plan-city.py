#!/usr/bin/env python3
"""The master plan of the 3D city: streets, parks, water, infill blocks, trees, traffic and the elevated rail, laid out round the real buildings.

  python3 tools/plan-city.py EXPORT.json [PHONE_EXPORT.json] [--debug plan.png]        (needs numpy, scipy, scikit-image, Pillow)

EXPORT.json is what the scene holds in the browser with ?dbg on /flight/: {ride:[[x,y,z]..], m:[{P:[flat positions], I:[indices]}..]} in world units
(every large mesh, landmarks included, terrain left out). Writes assets/city/plan-1.png (three distance fields, see FIELD) and assets/city/plan-1.json.
How the streets come about: every building footprint is a seed, empty ground gets seeds on a turned grid, and the streets are the lines half way between
seeds (a Voronoi diagram). So a street never runs through a building. The boulevards and the rail are shortest paths along those same lines.
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage.graph import route_through_array

args = [a for a in sys.argv[1:] if not a.startswith('--')]; DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
if DEBUG: args.remove(DEBUG)
OUT = __file__.rsplit('/tools/', 1)[0] + '/assets/city/plan-1'
R = 430.0; PX = 2; S = int(2 * R * PX); rng = np.random.default_rng(118)
KL, MER, EX, LAKE = (-134, 9), (-124, -83), (38, -129), (72, 62)
def g(v): return (np.asarray(v, float) + R) * PX
def w(v): return np.asarray(v, float) / PX - R
yy, xx = np.mgrid[0:S, 0:S]; X, Z = w(xx), w(yy); RAD = np.hypot(X, Z)
_a = np.arctan2(Z, X); EDGE = RAD + 20 * (1 + np.sin(3 * _a + 1)) + 11 * (1 + np.sin(7 * _a + 2)) + 6 * (1 + np.sin(13 * _a))   # distance from the middle with a wandering edge: the city thins out in lobes, not in a circle

# ---- what stands there now: a height map of every mesh
d = json.load(open(args[0])); H = np.zeros((S, S), np.float32); tris = []
for m in d['m']:
    P = np.array(m['P'], float).reshape(-1, 3)
    if np.abs(P[:, [0, 2]]).max() > 900: continue                      # the terrain
    I = np.array(m['I'] if m['I'] else range(len(P))).reshape(-1, 3); tris.append(P[I])
T = np.concatenate(tris); top = T[:, :, 1].max(1); o = np.argsort(top); T, top = T[o], top[o]; keep = top > 2.6; T, top = T[keep], top[keep]
im = Image.new('F', (S, S), 0); dr = ImageDraw.Draw(im)
for t, h in zip(T, top): dr.polygon([tuple(q) for q in g(t[:, [0, 2]])], fill=float(h), outline=float(h))
H = np.array(im); occ = H > 2.6; _rc = -78 + 26 * np.sin(Z * .0085) + 11 * np.cos(Z * .021); _l, _n = nd.label(occ)   # buildings standing in the river go (scene.js clears the same ones)
for k in np.unique(_l[occ & (np.abs(X - _rc) < 9) & (np.hypot(X - MER[0], Z - MER[1]) > 62)]): occ[_l == k] = False
H[~occ] = 0

# ---- fixed pieces: the river (same course as the flight follows), the lake, the parks
rc = -78 + 26 * np.sin(Z * .0085) + 11 * np.cos(Z * .021); slope = 26 * .0085 * np.cos(Z * .0085) - 11 * .021 * np.sin(Z * .021)
rd = np.abs(X - rc) / np.sqrt(1 + slope ** 2); RW = 9.5 + 1.6 * np.sin(Z * .031)
def ell(c, a, b, turn=0):
    ct, st = np.cos(turn), np.sin(turn); u, v = (X - c[0]) * ct + (Z - c[1]) * st, -(X - c[0]) * st + (Z - c[1]) * ct
    q = np.hypot(u / a, v / b); return (q - 1) * min(a, b)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
lake = smin(smin(ell((68, 58), 15, 10.5, .5), ell((84, 68), 10.5, 8, .2), 7), ell((64, 73), 7.5, 6, 0), 6)                    # Lake Symphony: three lobes
lake2 = smin(ell((52, -190), 17, 9, .35), ell((69, -181), 9, 7, 0), 6); lake3 = smin(ell((232, 132), 15, 22, .3), ell((222, 154), 12, 9, 0), 7)
parkC = ell((72, 62), 45, 36, .2); park2 = ell((58, -187), 36, 25, .3); park3 = ell((228, 138), 33, 40, .2); hill = ell(KL, 45, 39)
FIX = [(hill < 0, 'park'), ((parkC < 0) & ~nd.binary_dilation(occ, iterations=6), 'park'), ((park2 < 0) & ~nd.binary_dilation(occ, iterations=6), 'park'), ((park3 < 0) & ~nd.binary_dilation(occ, iterations=6), 'park'), (rd < RW + 6.5, 'river')]

# ---- seeds and streets
lab, n = nd.label(nd.binary_closing(np.pad(occ, 20), iterations=9)[20:-20, 20:-20] | occ); area = nd.sum_labels(np.ones_like(lab), lab, range(n + 1)); lab[(area < 60)[lab]] = 0
kind = {}
for mask, k in FIX: n += 1; lab[mask & ~(occ & (k == 'river'))] = n; kind[n] = k
far = nd.distance_transform_edt(lab == 0) / PX; A = np.radians(41.7); ca, sa = np.cos(A), np.sin(A); fills = []
for i in range(-22, 23):
    for j in range(-28, 29):
        u, v = i * 43 + (j % 2) * 9 + rng.uniform(-4, 4), j * 31 + rng.uniform(-3, 3); x, z = u * ca - v * sa, u * sa + v * ca
        a, b = int(g(z)), int(g(x))
        if not (30 < a < S - 30 and 40 < b < S - 40) or EDGE[a, b] > 404: continue
        if far[a, b] < 15: continue
        n += 1; fills.append(n); kind[n] = 'fill'
        q = np.abs((X[a-24:a+25, b-34:b+35] - x) * ca + (Z[a-24:a+25, b-34:b+35] - z) * sa) < 9
        q &= np.abs(-(X[a-24:a+25, b-34:b+35] - x) * sa + (Z[a-24:a+25, b-34:b+35] - z) * ca) < 4; lab[a-24:a+25, b-34:b+35][q] = n
gap, idx = nd.distance_transform_edt(lab == 0, return_indices=True); cell = lab[idx[0], idx[1]]
edge = np.zeros((S, S), bool); edge[:, :-1] |= cell[:, :-1] != cell[:, 1:]; edge[:-1] |= cell[:-1] != cell[1:]; edge &= (gap / PX > 1.7) & (EDGE < 405)
cost = np.where(edge, 1., 60.) + np.where(gap / PX < 5, 6., 0) + np.where(occ, 4000., 0) + np.where(rd < RW + 4, 30., 0) + np.where(hill < 0, 400., 0) + np.where((parkC < -4) | (park2 < -4) | (park3 < -4), 400., 0)
def route(pts, c=cost, sig=7):
    out = []
    for a, b in zip(pts, pts[1:]):
        q, _ = route_through_array(c, tuple(int(v) for v in g(a)[::-1]), tuple(int(v) for v in g(b)[::-1]), fully_connected=True, geometric=True); out += q if not out else q[1:]
    q = np.array(out, float)[:, ::-1]; closed = pts[0] == pts[-1]
    return w(nd.gaussian_filter1d(q, sig, axis=0, mode='wrap' if closed else 'nearest'))
BLVD = [[(-330, -190), (-60, -165), (120, -60), (330, 30)], [(-300, 150), (-45, 95), (30, 30), (150, -30), (260, -260)], [(-40, 380), (20, 130), (130, 100), (300, 200)],
        [(-120, -360), (-20, -120), (110, 30), (120, 240), (60, 390)], [(-370, 20), (-190, -30), (-175, 110), (-120, 330)]]
blvd = [route(b) for b in BLVD]
bl = Image.new('L', (S, S), 0); dr = ImageDraw.Draw(bl)
for q in blvd: dr.line([tuple(v) for v in g(q)], fill=255, width=2)
dStreet = nd.distance_transform_edt(~edge) / PX - 2.1; dBlvd = nd.distance_transform_edt(np.array(bl) == 0) / PX - 4.4
nearB = nd.distance_transform_edt(~occ) / PX                                                    # a street never touches a wall
road = np.minimum(np.maximum(dStreet, 2.4 - nearB), np.maximum(dBlvd, 1.2 - nearB)); road = np.maximum(road, hill * -1 + 1); road = np.maximum(road, EDGE - 402)
river = rd - RW; onRiver = (river < 5) & (dBlvd > .5); road = np.where(onRiver, np.maximum(road, 5 - river), road)   # only boulevards bridge the river
water = np.minimum(np.minimum(river, lake), np.minimum(lake2, lake3)); water = np.where(dBlvd < 1.2, np.maximum(water, 1.2 - dBlvd), water)

# ---- green: fixed parks, the river banks, and about one empty block in seven
green = np.full((S, S), 20.)
inner = {k: EDGE[cell == k].max() < 400 for k in fills}; pk = [k for k in fills if inner[k] and rng.random() < .13]; cellIn = nd.distance_transform_edt(~edge) / PX
isPark = np.isin(cell, pk + [k for k, v in kind.items() if v in ('park', 'river')]); green = np.where(isPark, 0, nd.distance_transform_edt(~isPark) / PX) - np.where(isPark, nd.distance_transform_edt(isPark) / PX, 0)
green = np.maximum(np.maximum(green, 1.5 - nearB), EDGE - 402)

# ---- the elevated lines run over the boulevards and streets, clear of every wall
rc2 = np.where(edge, 1., 9.) + np.where(np.minimum(nearB, 9) < 4.2, 60., 0) + np.where(occ, 9000., 0) + np.where(lake < 0, 90, 0) + np.where(ell(KL, 24, 24) < 0, 900, 0)
ride = [np.array(d['ride'], float)] + ([np.array(json.load(open(a))['ride'], float) for a in args[1:]]); ride = np.concatenate(ride)
gz, gx = np.gradient(nd.gaussian_filter(nearB, 3)); rideAll = np.concatenate([(a[:-1] * (1 - t) + a[1:] * t) for a in [ride] for t in (0, .33, .66)])
def line(pts, y, step, closed=False):
    nr = rideAll[np.abs(rideAll[:, 1] - y) < 12]; cam = np.ones((S, S), bool); cam[g(nr[:, 2]).astype(int).clip(0, S-1), g(nr[:, 0]).astype(int).clip(0, S-1)] = False
    q = route(pts, rc2 + 60. * (nd.distance_transform_edt(cam) / PX < 13), 24); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = int(seg[-1] // step); s_ = np.linspace(0, seg[-1], n + 1); q = np.c_[np.interp(s_, seg, q[:, 0]), np.interp(s_, seg, q[:, 1])]
    if closed: q = q[:-1]
    q0 = q
    for it in range(220):                                                                      # ease it off the walls and out of its own kinks
        a, b = g(q[:, 1]).astype(int).clip(0, S-1), g(q[:, 0]).astype(int).clip(0, S-1); push = np.clip(5.2 - nearB[a, b], 0, 1) * (H[a, b] < y + 4); v = np.c_[gx[a, b], gz[a, b]]; v /= np.hypot(*v.T)[:, None] + 1e-6
        q2 = q + v * push[:, None] * .9 + (q0 - q) * .07; sm = (np.roll(q2, 1, 0) + np.roll(q2, -1, 0)) / 2
        if not closed: sm[0], sm[-1] = q2[0], q2[-1]
        q = q2 + (sm - q2) * .3
    for it in range(60):                                                                       # no kinks: a train does not turn on the spot
        d1, d2 = q - np.roll(q, 1, 0), np.roll(q, -1, 0) - q; turn = np.abs((np.arctan2(d2[:, 1], d2[:, 0]) - np.arctan2(d1[:, 1], d1[:, 0]) + np.pi) % (2 * np.pi) - np.pi) > np.radians(24)
        if not closed: turn[0] = turn[-1] = False
        q = np.where(turn[:, None], q * .5 + (np.roll(q, 1, 0) + np.roll(q, -1, 0)) * .25, q)
    a, b = g(q[:, 1]).astype(int), g(q[:, 0]).astype(int); tall = nd.maximum_filter(H, size=11)[a, b]; dr_ = np.sqrt(((rideAll[None, :, [0, 2]] - q[:, None]) ** 2).sum(2) + (rideAll[None, :, 1] - y) ** 2)
    print('  line', len(q), 'points; walls higher than the deck within 2.7:', int((tall > y - 3.5).sum()), [f(p) for p, t in zip(q, tall) if t > y - 3.5][:6], 'nearest camera', round(float(dr_.min()), 1), f(q[dr_.min(1).argmin()]))
    return q
def f(v): return [round(float(x) * 10) / 10 for x in v]
rails = {'loop': line([(66, 22), (-14, 62), (-134, 54), (-190, 4), (-140, -52), (-62, -48), (-36, -118), (60, -76), (72, -10), (66, 22)], 22, 17, True),
         'east': line([(-20, 385), (0, 130), (60, 110), (140, 70), (190, -60), (290, -200)], 15, 17), 'west': line([(-385, 40), (-215, 60), (-215, -40), (-150, -190), (-20, -190), (40, -380)], 15, 17)}

under = np.full((S, S), 999.)                                                                   # what may stand under a line
for k, q in rails.items():
    li = Image.new('L', (S, S), 0); ImageDraw.Draw(li).line([tuple(v) for v in g(np.r_[q, q[:1]] if k == 'loop' else q)], fill=255, width=2); under[nd.distance_transform_edt(np.array(li) == 0) / PX < 4.6] = (17 if k == 'loop' else 9.5)

# ---- infill blocks: lots inside each empty block, clear of streets, rail and the camera
low = np.full((S, S), 999.); a, b = g(ride[:, 2]).astype(int).clip(0, S-1), g(ride[:, 0]).astype(int).clip(0, S-1); np.minimum.at(low, (a, b), ride[:, 1])
low = nd.grey_erosion(low, footprint=np.hypot(*np.mgrid[-20:21, -20:21]) <= 20)                    # the lowest the camera flies within 10 units
free = (road > 1.2) & (water > 3) & (green > 1) & (nearB > 2.5) & (EDGE < 396); inside = nd.distance_transform_edt(free) / PX
def fits(x, z, bw, bd, t):
    u, v = np.meshgrid(np.linspace(-bw/2, bw/2, 9), np.linspace(-bd/2, bd/2, 9)); a, b = g(x + u * np.cos(t) - v * np.sin(t)).astype(int), g(z + u * np.sin(t) + v * np.cos(t)).astype(int)
    return (a.min() > 0 and b.min() > 0 and a.max() < S and b.max() < S and free[b, a].all()), b, a
blocks = []; taken = free.copy()
order = [k for k in np.unique(cell) if k not in pk and kind.get(k) not in ('park', 'river')]
sl = nd.find_objects(cell)
for k in order:
    s = sl[k - 1]; m = (cell[s] == k) & free[s]
    if m.sum() < 260: continue
    zz, xq = np.nonzero(m); xq, zz = w(xq + s[1].start), w(zz + s[0].start); c = np.cov(xq, zz); ev, vec = np.linalg.eigh(c); t = np.arctan2(vec[1, 1], vec[0, 1]) if kind.get(k) != 'fill' else A + (rng.uniform(-.05, .05))
    ct, st = np.cos(t), np.sin(t); u, v = xq * ct + zz * st, -xq * st + zz * ct; r0 = np.hypot(xq.mean(), zz.mean())
    core = np.exp(-(r0 / 210) ** 2); style = rng.random(); bw, bd = rng.uniform(10, 16), rng.uniform(9, 13)
    for cu in np.arange(u.min() + bw / 2, u.max(), bw + 1.5):
        for cv in np.arange(v.min() + bd / 2, v.max(), bd + 1.5):
            x, z = cu * ct - cv * st, cu * st + cv * ct
            for k_ in (1, .78, .58):
                w0, d0 = bw * k_ * rng.uniform(.88, 1), bd * k_ * rng.uniform(.88, 1); ok, b, a = fits(x, z, w0, d0, t)
                if ok: break
            if not ok or rng.random() < .04: continue
            h = 3.2 + rng.gamma(2.2, 1.8) * (.8 + 2.1 * core)
            if style < .3 and rng.random() < .34: h = 16 + rng.gamma(2.5, 5.2) * (.5 + core)
            h = min(h, 58, low[b, a].min() - 9, under[b, a].min())
            if h < 2.6: continue
            blocks.append([x, z, w0, d0, h, t]); free[b.min()-1:b.max()+2, a.min()-1:a.max()+2] &= True
print('infill', len(blocks), 'over 16:', sum(b[4] > 16 for b in blocks))

# ---- trees: thick on the hill, groves and edges in the parks, rows along boulevards and the river
bimg = Image.new('L', (S, S), 0); dr = ImageDraw.Draw(bimg)
for x, z, bw, bd, h, t in blocks:
    c, s_ = np.cos(t), np.sin(t); dr.polygon([tuple(g([x + u * c - v * s_, z + u * s_ + v * c])) for u, v in ((-bw/2, -bd/2), (bw/2, -bd/2), (bw/2, bd/2), (-bw/2, bd/2))], fill=255)
bocc = np.array(bimg) > 0; nearAny = np.minimum(nearB, nd.distance_transform_edt(~bocc) / PX); trees = []; used = np.zeros((S, S), bool)
def tree(x, z, r, sp):
    a, b = int(g(z)), int(g(x))
    if not (0 < a < S and 0 < b < S) or nearAny[a, b] < r * .75 or road[a, b] < r * .5 or water[a, b] < 1.3 or low[a, b] < 9: return
    q = int(sp * PX)
    if used[max(0, a-q):a+q+1, max(0, b-q):b+q+1].any(): return
    used[a, b] = True; trees.append([x, z, r])
grove = nd.gaussian_filter(rng.standard_normal((S, S)), 16); grove /= grove.std()
def scatter(n, mask, r0, r1, sp):
    a, b = np.nonzero(mask); k = rng.integers(0, len(a), n)
    for i in k: tree(w(b[i]), w(a[i]), rng.uniform(r0, r1), sp)
scatter(1500, (hill < -1) & (np.hypot(X - KL[0], Z - KL[1]) > 11), 2.2, 3.6, 2.7)
scatter(2600, ((parkC < 6) | (park2 < 5) | (park3 < 5)) & (green < -1) & (water > 2) & (grove > .35), 1.7, 3.0, 2.6)
scatter(1600, np.isin(cell, pk) & (green < -1.5) & (grove > .1), 1.6, 2.8, 3.0)
for q in blvd:
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    for s_ in np.arange(4, seg[-1], 8.5):
        i = np.searchsorted(seg, s_).clip(4, len(q) - 5); tg = q[i + 4] - q[i - 4]; tg /= np.hypot(*tg) + 1e-6
        for sd in (-6.1, 6.1): tree(q[i][0] - tg[1] * sd, q[i][1] + tg[0] * sd, 1.35, 3)
for z in np.arange(-385, 385, 7.0):
    c = -78 + 26 * np.sin(z * .0085) + 11 * np.cos(z * .021)
    for sd in (-1, 1): tree(c + sd * (14.6 + 1.6 * np.sin(z * .031)), z + rng.uniform(-1.5, 1.5), rng.uniform(1.4, 2.1), 3)
print('trees', len(trees))

# ---- FIELD: R street, G water, B green, each a distance in world units: value = 128 + 12 * distance (negative inside), 0.82 units a pixel
def enc(f): return np.clip(128 + 12 * np.asarray(Image.fromarray(nd.gaussian_filter(f, 1.1).astype(np.float32)).resize((1024, 1024), Image.BILINEAR)), 0, 255).round().astype(np.uint8)
Image.fromarray(np.dstack([enc(road), enc(water), enc(green)])).save(OUT + '.png', optimize=True)
json.dump({'r': R, 'blocks': [f(b[:5]) + [round(float(b[5]), 2)] for b in blocks], 'trees': [f(t) for t in trees], 'roads': [[f(p) for p in q[::16]] for q in blvd]}, open(OUT + '.json', 'w'), separators=(',', ':'))
print('RAILS for scene.js:', json.dumps({k: [round(float(v)) for p in q for v in p] for k, q in rails.items()}, separators=(',', ':')))

if DEBUG:
    c = np.zeros((S, S, 3), np.uint8); c[:] = (205, 220, 242); c[green < 0] = (150, 185, 225); c[water < 0] = (45, 105, 205); c[road < 0] = (245, 249, 255); c[bocc] = (120, 150, 200); c[occ] = (30, 60, 130); im = Image.fromarray(c); dr = ImageDraw.Draw(im)
    for x, z, r in trees: a, b = g([x, z]); dr.ellipse([a - r*2, b - r*2, a + r*2, b + r*2], fill=(60, 115, 180))
    for k, q in rails.items(): dr.line([tuple(v) for v in g(np.r_[q, q[:1]] if k == 'loop' else q)], fill=(255, 140, 0), width=4)
    dr.line([tuple(v) for v in g(np.array(d['ride'])[:, [0, 2]])], fill=(220, 0, 60), width=1); im.resize((1300, 1300), Image.LANCZOS).save(DEBUG)
