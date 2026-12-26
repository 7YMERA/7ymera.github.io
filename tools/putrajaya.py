"""Putrajaya: reshapes its lake, streets and parks in the master plan (tools/plan-city.py), without moving anything else in the city.
Reads assets/city/plan-2-region.png and plan-2.json, writes plan-3-region.png and plan-3.json. The buildings on it are made by tools/blender/landmarks.py (pjaya).   usage: python3 tools/putrajaya.py [preview.png]"""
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
out = np.dstack([road, water, green]); Image.fromarray(np.clip(np.where(zone[..., None] | near[..., None], np.round(128 + 8 * out), A), 0, 255).astype(np.uint8)).save(C + 'plan-3-region.png', optimize=True)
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
d['motor'].append([[round(v, 1) for v in p] for p in P])               # cars: round the square, over the bridge, down the boulevard
json.dump(d, open(C + 'plan-3.json', 'w'), separators=(',', ':')); print('trees', len(d['trees']), 'new', len(new))
if len(sys.argv) > 1:
    c = np.zeros((S, S, 3), np.uint8); c[:] = (225, 235, 248); c[green < 0] = (160, 205, 165); c[water < 0] = (50, 110, 210); c[road < 0] = (255, 255, 255)
    q = lambda v: int((v + 1000) / PX); Image.fromarray(c).crop((q(220), q(400), q(560), q(790))).resize((1020, 1170), 0).save(sys.argv[1])
