"""The ground under the landmarks. 1. Putrajaya: reshapes its lake, streets and parks in the master plan (tools/plan-city.py), without moving anything else in the city.
Reads assets/city/plan-2-region.png and plan-2.json, writes plan-3-region.png and plan-3.json. The buildings on it are made by tools/blender/landmarks.py (pjaya).   
2. The other landmarks: a street round each block and nothing running under it (also in plan-3.png, the city's fine plan, from plan-2.png), and a coast road from the city to Ipoh, Penang and the reactor.   usage: python3 tools/plan-landmarks.py [preview.png]"""
import json, math, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
C = __file__.rsplit('/tools/', 1)[0] + '/assets/city/'
A = np.array(Image.open(C + 'plan-2-region.png')).astype(float); S = A.shape[0]; PX = 2000 / S; D = (A - 128) / 8
Z, X = np.mgrid[0:S, 0:S]; X = (X + .5) * PX - 1000; Z = (Z + .5) * PX - 1000
def ell(c, a, b, t=0):
    x, z = X - c[0], Z - c[1]; u, v = x * math.cos(t) + z * math.sin(t), -x * math.sin(t) + z * math.cos(t); k = np.hypot(u / a, v / b); return (k - 1) * min(a, b)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def box(c, w, d): q, r = abs(X - c[0]) - w, abs(Z - c[1]) - d; return np.hypot(np.maximum(q, 0), np.maximum(r, 0)) + np.minimum(np.maximum(q, r), 0)
def line(P):
    o = np.full(X.shape, 1e3)
    for a, b in zip(P, P[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]; t = np.clip(((X - a[0]) * dx + (Z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); o = np.minimum(o, np.hypot(X - a[0] - t * dx, Z - a[1] - t * dz))
    return o
PZ = (384, 505)                                                       # Dataran Putra
lake = smin(smin(smin(ell((318, 512), 50, 46), ell((345, 557), 66, 21, .05), 16), ell((425, 557), 62, 19, -.08), 14), ell((494, 540), 24, 32, .35), 16)
land = np.minimum(smin(ell(PZ, 25, 25), ell((424, 468), 42, 38), 14), box((358, 508), 14, 9))
lake = np.maximum(lake, -land)
ring = abs(ell(PZ, 21, 21)) - 1.7
BLV = [(384, 588), (384, 716)]
streets = np.minimum.reduce([ring, line(BLV) - 4.6, line([(384, 484), (376, 466), (362, 452), (350, 443), (336, 442)]) - 2.4, line([(404, 498), (446, 508)]) - 2.2, line([(470, 596), (464, 612), (384, 634)]) - 2.4, line([(346, 634), (384, 634)]) - 2.4, line([(330, 684), (438, 684)]) - 2.2, abs(ell((384, 734), 24, 24)) - 1.8])
zone = (X > 246) & (X < 545) & (Z > 440) & (Z < 775)
ow, og = D[..., 1].copy(), D[..., 2].copy()
road = np.where(zone, np.minimum(D[..., 0], streets), D[..., 0]); water = np.where(zone, lake, ow); water = np.where(zone, np.maximum(water, 1.2 - road), water)
g = ((og < 0) & ~((ow < 9.5) & zone)) | (zone & (lake < 8) & (streets > .8)) | (zone & (np.minimum.reduce([box((384, 652), 60, 62), ell((424, 468), 40, 36), ell((384, 734), 40, 34)]) < 0))
g &= ~(zone & (ell(PZ, 19, 19) < 0)); near = (X > 226) & (X < 565) & (Z > 420) & (Z < 795)
sd = (nd.distance_transform_edt(~g) - nd.distance_transform_edt(g)) * PX; green = np.where(near, sd, og)
out = np.dstack([road, water, green]); REG = np.where(zone[..., None] | near[..., None], out, D)
d = json.load(open(C + 'plan-2.json'))
at = lambda F, x, z: float(F[min(S - 1, max(0, int((z + 1000) / PX))), min(S - 1, max(0, int((x + 1000) / PX)))])
zin = lambda x, z: 246 < x < 545 and 440 < z < 775
clear = lambda x, z: (abs(x - 384) < 13 and 519 < z < 592) or math.hypot(x - 420, z - 466) < 31 or math.hypot(x - 406, z - 481) < 16 or (abs(z - 508) < 11 and 340 < x < 366)      # the bridge, the palace and its steps, the mosque's gate
d['trees'] = [t for t in d['trees'] if not zin(t[0], t[1]) or (not clear(*t[:2]) and at(water, *t[:2]) > 2 and at(road, *t[:2]) > 1.5 and at(green, *t[:2]) < -.5)]
new = []
for z in range(596, 712, 7): new += [(384 - 7.4, z, 1.9), (384 + 7.4, z, 1.9)] if abs(z - 634) > 5 and abs(z - 684) > 5 else []      # the boulevard's rain trees
for i in range(26):                                                    # round the square
    a = math.tau * i / 26
    if abs(math.sin(a)) < .93 and not (abs(math.sin(a)) < .3 and math.cos(a) < 0): new.append((PZ[0] + 16.6 * math.cos(a), PZ[1] + 16.6 * math.sin(a), 1.6))
rng = np.random.default_rng(7)
from_shore = [(x, z) for x, z in rng.uniform((250, 445), (540, 770), (2600, 2))]
for x, z in from_shore:
    w = at(water, x, z)
    if len(new) < 250 and 2.2 < w < 7.4 and at(road, x, z) > 2.2 and at(green, x, z) < -.8 and math.hypot(x - PZ[0], z - PZ[1]) > 27 and not clear(x, z) and all(math.hypot(x - q[0], z - q[1]) > 4.6 for q in new): new.append((x, z, 1.5 + rng.random() * .9))
new = [t for t in new if not clear(t[0], t[1])]
d['trees'] += [[round(float(v), 1) for v in t] for t in new]
P = [(336, 442, 0), (350, 443, 0), (362, 452, 0), (376, 466, 0), (384, 484, 0)] + [(PZ[0] + 21 * math.sin(a), PZ[1] - 21 * math.cos(a), 0) for a in [math.pi * i / 10 for i in range(1, 10)]] + [(384, 526, 0), (384, 535, 2.5), (384, 556, 2.9), (384, 577, 2.5), (384, 588, 0), (384, 716, 0)]
d['streets'] = [[[round(v, 1) for v in p] for p in P]]               # cars: round the square, over the bridge, down the boulevard

# ---- 2. the blocks: name: x, z, turn (as MARKS in scene.js), then the block in the model's metres: middle x, y, half width, half depth
SC = 132 / 444.138
BLK = dict(sas=(-91, 210, math.pi / 2, 0, -14, 75, 39), medan=(-32, 216, -math.pi / 2, 0, 0, 46, 37), bnm=(-100, 163, math.pi / 2, 0, 0, 52, 42), rumpun=(232, 452, .35, 0, -2, 62, 58), ipoh=(-528, -686, -2.97, 0, -39, 78, 88), penang=(-538, -807, -2.0944, 0, 2, 90, 58))
def world(b, a, y): x, z, t = b[:3]; a *= SC; q = -y * SC; return x + a * math.cos(t) + q * math.sin(t), z - a * math.sin(t) + q * math.cos(t)
def dist(b, X, Z):    # to the edge of the block (rounded corners), world units, negative inside
    x, z, t, cx, cy, hw, hd = b; u, v = X - x, Z - z; a = u * math.cos(t) - v * math.sin(t) - cx * SC; q = u * math.sin(t) + v * math.cos(t) + cy * SC
    r = 1.6; e, f = abs(a) - hw * SC + r, abs(q) - hd * SC + r; return np.hypot(np.maximum(e, 0), np.maximum(f, 0)) + np.minimum(np.maximum(e, f), 0) - r
def coast(X, Z): q = X * .5 - Z * .866; return -.866 * X - .5 * Z - 905 + 14 * np.sin(q * .011 + 1) + 6 * np.sin(q * .031)
def curve(P, n=14):
    P = [P[0]] + P + [P[-1]]; o = []
    for a, b, c, e in zip(P, P[1:], P[2:], P[3:]): o += [tuple(.5 * (2*b[i] + (c[i]-a[i])*t + (2*a[i]-5*b[i]+4*c[i]-e[i])*t*t + (3*b[i]-a[i]-3*c[i]+e[i])*t**3) for i in (0, 1)) for t in [j / n for j in range(n)]]
    return o + [P[-1]]
W, HALF = 3.1, 2.3                                                     # the street's middle from the block's edge, and half its width
gate = lambda n, a, y: world(BLK[n], a, y)
COAST = [curve([(-260.5, -408.7), (-292, -452), (-350, -512), (-420, -578), (-470, -640), gate('ipoh', -78 - W / SC, -6)]),
         curve([gate('ipoh', 30, 49 + W / SC), (-548, -652), (-590, -606), (-622, -583), (-640, -574)]),
         curve([gate('ipoh', 78 + W / SC, -90), (-566, -738), (-548, -762), gate('penang', -30, 60 + W / SC)])]
def dress(F, X, Z, sea=False):
    road, water, green = F[..., 0].copy(), F[..., 1].copy(), F[..., 2].copy()
    lim = np.maximum(1.4 - water, coast(X, Z) + 13) if sea else 1.4 - water          # no street in the river or on the sand
    if sea:
        for P in COAST: road = np.minimum(road, np.maximum(line(P) - HALF, lim))
    for b in BLK.values():
        q = dist(b, X, Z)
        if q.min() > 0: continue
        inn = q < W - HALF; road = np.where(inn, np.maximum(road, .8 - q), road); green = np.where(q < W, np.maximum(green, 1.5), green)      # nothing runs under the block
        road = np.minimum(road, np.maximum(abs(q - W) - HALF, lim))
    return np.dstack([road, water, np.maximum(green, np.where(road < .6, .6 - road, -99))])
REG = dress(REG, X, Z, True); Image.fromarray(np.clip(np.round(128 + 8 * REG), 0, 255).astype(np.uint8)).save(C + 'plan-3-region.png', optimize=True)
f = np.array(Image.open(C + 'plan-2.png')).astype(float); n = f.shape[0]; fz, fx = np.mgrid[0:n, 0:n]; fx = (fx + .5) * 860 / n - 430; fz = (fz + .5) * 860 / n - 430
FINE = dress((f - 128) / 12, fx, fz); Image.fromarray(np.clip(np.round(128 + 12 * FINE), 0, 255).astype(np.uint8)).save(C + 'plan-3.png', optimize=True)
look = lambda c, x, z: min(at(REG[..., c], x, z), FINE[min(n - 1, int((z + 430) / 860 * n)), min(n - 1, int((x + 430) / 860 * n)), c] if max(abs(x), abs(z)) < 428 else 99)
off = lambda x, z: min(float(dist(b, np.array([x]), np.array([z]))[0]) for b in BLK.values())
d['blocks'] = [b for b in d['blocks'] if off(b[0], b[1]) > 5.4 + max(b[2], b[3]) * .55]
d['trees'] = [t for t in d['trees'] if off(t[0], t[1]) > 6 or (off(t[0], t[1]) > 5.6 and look(0, *t[:2]) > .8)]
def verge(x, z, s):                                                    # a street tree, if there is room for one
    if look(0, x, z) > .9 and look(1, x, z) > 2 and coast(x, z) < -16 and all(math.hypot(x - t[0], z - t[1]) > 3.4 for t in d['trees'][-400:]) and all(math.hypot(x - q[0], z - q[1]) > 2 + max(q[2], q[3]) * .7 for q in d['blocks']): d['trees'].append([round(x, 1), round(z, 1), round(s, 1)])
for b in BLK.values():
    x, z, t, cx, cy, hw, hd = b; e = (W + HALF + 1.5) / SC
    for i in range(int(2 * hw / 17) + 1): [verge(*world(b, cx - hw + i * 17, cy + s * (hd + e)), 1.5 + (i * 7 % 5) * .12) for s in (-1, 1)]
    for i in range(int(2 * hd / 17) + 1): [verge(*world(b, cx + s * (hw + e), cy - hd + i * 17), 1.5 + (i * 5 % 5) * .12) for s in (-1, 1)]
for P in COAST:
    for i in range(3, len(P) - 3, 3):
        (x0, z0), (x1, z1) = P[i], P[i + 1]; l = math.hypot(x1 - x0, z1 - z0) or 1
        for s in (-1, 1): verge(x0 - (z1 - z0) / l * 4.6 * s, z0 + (x1 - x0) / l * 4.6 * s, 1.5 + (i % 4) * .2)
d['streets'] += [[[round(x, 1), round(z, 1), 0] for x, z in P] for P in COAST]
for k in ('ipoh', 'penang', 'rumpun'):                                 # cars go round the blocks
    b = BLK[k]; hw, hd = b[5] + W / SC, b[6] + W / SC; c = 6; Q = [(-hw + c, -hd), (hw - c, -hd), (hw, -hd + c), (hw, hd - c), (hw - c, hd), (-hw + c, hd), (-hw, hd - c), (-hw, -hd + c), (-hw + c, -hd)]
    L = [world(b, b[3] + a, b[4] + y) for a, y in Q]; run = []
    for q in L + L[:1]: (run.append(q) if coast(*q) < -14 else None)
    if len(run) > 3: d['streets'].append([[round(x, 1), round(z, 1), 0] for x, z in run])
json.dump(d, open(C + 'plan-3.json', 'w'), separators=(',', ':')); print('trees', len(d['trees']), 'blocks', len(d['blocks']), 'streets', len(d['streets']))
if len(sys.argv) > 1:
    road, water, green = np.moveaxis(REG, 2, 0); c = np.zeros((S, S, 3), np.uint8); c[:] = (225, 235, 248); c[green < 0] = (160, 205, 165); c[water < 0] = (50, 110, 210); c[road < 0] = (255, 255, 255)
    q = lambda v: int((v + 1000) / PX); Image.fromarray(c).resize((S * 2, S * 2), 0).save(sys.argv[1])
