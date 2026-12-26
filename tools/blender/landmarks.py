"""The buildings page's models, made light enough for the city's drone flight, plus the coast reactor (its outside; the lab has the cut-away one).
People, lamps and flags are left out, trees are written as points (the city plants its own), flat faces are merged. Colours become a few roles that scene.js tints for day, golden hour and night.
usage: python landmarks.py <out.json>     (metres, y up, fronts face +z, base64: Int16 positions in 1/40 m, Uint16 indices per role)"""
import sys, os, math, json, base64, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Kit, TAU
import bpy, bmesh
from mathutils import Vector
import buildings as B

class Lite(Kit):
    lite = 1
    def __init__(s): super().__init__(); s.trees = []
    def _pt(s, x, y, h): from mathutils import Vector; p = s.m[-1] @ Vector((x, y, 0)); s.trees.append([round(p.x, 1), round(-p.y, 1), round(h, 1)])
    def tree(s, x, y, h=8, z=0, m='leaf'): s._pt(x, y, h)
    def palm(s, x, y, h=9, z=0): s._pt(x, y, h * .8)
    def person(s, *a, **k): pass
    def lamp(s, *a, **k): pass
    def flag(s, *a, **k): pass

def plate(k, w, d, m='pave', t=1.2, y=0):   # in the city a block lies flat inside its own street (tools/plan-landmarks.py), with round corners, not on a slab
    r = 5.4; P = [(sx * (w/2 - r) + r * math.cos(a + i * math.pi / 8), y + sy * (d/2 - r) + r * math.sin(a + i * math.pi / 8)) for sx, sy, a in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, math.pi * 1.5)) for i in range(5)]
    k.prism(m, P, -1.2, 0)
B.plate = plate

ROLE = {}
for r, names in dict(wall='plaster cream band white rose2 stone conc', brick='brick conc2 city timber2 rod yellow', rose='rose', dome='teal', roof='tile thatch copper timber dark navy steel blue green red gold fuel',
                     win='win win1 win2 win3 lamp glow glass glass2 glass3', grass='grass leaf leaf2', plaza='pave path', road='road', water='water pool').items():
    for n in names.split(): ROLE[n] = r

def reactor(k):   # two units by the sea: domes, turbine halls, the stack, the cooling water's intake and outfall, the switchyard
    with k.at(0, 0, .2): plate(k, 300, 190)
    k.box('conc', 0, -44, -4, 288, 100, 4.1); k.box('grass', 0, 62, .2, 292, 50, .15); k.box('road', 0, 34, .2, 292, 9, .12)
    for s in (-1, 1):
        x = s * 62; R = 23; k.lathe('white', [(R, 0), (R, 40)] + [(R * math.cos(t), 40 + R * .92 * math.sin(t)) for t in [math.pi / 2 * i / 10 for i in range(1, 11)]], x, -14, .2, 40)
        k.lathe('blue', [(R + .25, 0), (R + .25, 3)], x, -14, 36, 40); k.lathe('conc2', [(R + 1.4, 0), (R + 1.4, 9), (R, 9)], x, -14, .2, 40)
        k.box('stone', x + s * 34, -14, .2, 24, 40, 22); k.box('win', x + s * 34, -34.1, 8, 20, .3, 3)
        k.box('plaster', x, 8 - 60, .2, 96, 30, 26); k.box('blue', x, 8 - 60, 20, 96.6, 30.6, 3.4); k.box('win', x, -67.2, 8, 84, .3, 5); k.box('conc2', x, -52, 26.2, 92, 8, 3)
    k.box('stone', 0, -14, .2, 40, 34, 18); k.box('win', 0, -31.2, 9, 32, .3, 3); k.cyl('white', 0, 4, .2, 3.2, 92, 16, 2); [k.cyl('red', 0, 4, z, 2.75, 6, 16, 2.65) for z in (62, 78)]
    k.box('stone', -120, 34 - 64, .2, 34, 24, 12); k.box('win', -120, -42.2, 5, 28, .3, 3)
    for x in (-34, 34): k.box('conc', x, -84, .2, 26, 12, 8); [k.box('dark', x - 9 + i * 6, -90.2, .4, 4, .4, 6) for i in range(4)]
    for s in (-1, 1):   # two arms of rock hold the intake basin
        P = [(s * 118, -92), (s * 122, -140), (s * 96, -178), (s * 40, -192)]
        for a, b in zip(P, P[1:]): k.beam('stone', (*a, -1), (*b, -1), 5.5, 6)
    k.cyl('white', s * 40, -192, 0, 2.2, 12, 10, 1.6); k.cyl('red', s * 40, -192, 12, 1.8, 3, 10, .4)
    for i in range(6): k.box('steel', -70 + i * 28, 62, .3, 14, 10, 6)
    k.box('wall' if False else 'stone', 96, 62, .2, 40, 16, 10)
    for i in range(18): k.tree(-138 + i * 16, 84, 9)
    for x, y in ((-216, 18), (-330, 30)): cooling(k, x, y)
    k.beam('road', (-140, 34, -1.3), (-272, 40, -1.3), 1.6); k.box('road', -206, 78, -.5, 150, 8, .7)
    for i in range(16): k.tree(-140 - i * 16, 92 + (i * 7 % 9), 9 + i % 4)
    for i in range(7): k.tree(-392 + (i * 5 % 7), -24 + i * 17, 10)

def cooling(k, x, y, R=46, H=150):   # a natural-draught tower: a thin shell on slanted legs, open at the top. scene.js adds the steam
    r = lambda z: 27 * math.sqrt(1 + ((z - 112) / 74) ** 2) * (R / 27 / math.sqrt(1 + (112 / 74) ** 2)) ** max(0, 1 - z / 60)
    k.cyl('pave', x, y, -.6, R + 12, .9, 40); k.cyl('water', x, y, .2, R - 4, .4, 36); k.cyl('stone', x, y, .2, R - 7, 9, 36, R - 9)
    P = [(r(z), z) for z in [9 + (H - 9) * i / 16 for i in range(17)]]
    k.lathe('white', P, x, y, 0, 48); k.lathe('stone', [(P[-1][0] - 1.4, H - 34), (P[-1][0] - 1.2, H)], x, y, 0, 48); k.lathe('white', [(P[-1][0], H), (P[-1][0] + .9, H + .2), (P[-1][0] + .9, H + 2), (P[-1][0] - 1.2, H + 2)], x, y, 0, 48)
    k.lathe('conc2', [(P[0][0] + .5, 8.4), (P[0][0] + .5, 10.6)], x, y, 0, 48)
    n = 28
    for i in range(n):
        for q in (-.5, .5): a, b = TAU * i / n, TAU * (i + q) / n; k.beam('stone', (x + (R + 1.5) * math.cos(a), y + (R + 1.5) * math.sin(a), 0), (x + P[0][0] * math.cos(b), y + P[0][0] * math.sin(b), 9.2), .75)

def putra(k): B.putra(k, lake=False)

HUES = ['cream', 'rose', 'white', 'teal', 'brick', 'plaster', 'rose', 'cream', 'yellow']
def shop(k, w, i, fl=2, d=15):   # a shophouse, light enough to stand in rows
    c = HUES[i * 5 % 9]; h = 4.2; H = h + 3.7 * fl; k.box(c, 0, d/2 + 2.4, 0, w, d - 2.4, H); k.box(c, 0, 1.3, h - .5, w, 2.6, H - h + .5); k.box('dark', 0, 2.36, 0, w - .8, .1, 3.3)
    for x in (-w/2 + .35, w/2 - .35): k.box('white', x, .35, 0, .7, .7, h - .5)
    k.box('white', 0, -.04, h - .5, w, .24, .5); k.box('white', 0, 0, H, w, .6, .5); k.box(c, 0, .1, H + .5, w * (.5 if i % 2 else .8), .5, 1.1); k.gable('white', 0, .1, H + (1.6 if i % 2 else .5), w * .56, .5, 1.2, 0, 'y')
    for f in range(fl):
        z = h + .5 + f * 3.7
        for x in (-w * .29, 0, w * .29): k.box('win', x, -.03, z, w * .17, .14, 2.3); k.box('white', x, -.06, z + 2.3, w * .23, .22, .24)
        for x in (-w * .25, w * .25): k.box('win', x, d + 1.24, z + .3, w * .2, .12, 1.7)
    k.gable('tile', 0, d/2 + 1.4, H, w, d - .8, 2.8)
def row(k, x, y, r, n, s=0, w=6.6):
    with k.at(x, y, 0, r):
        for i in range(n):
            with k.at((i - (n - 1) / 2) * w, 0, 0): shop(k, w, i + s, 2 + ((i + s) % 4 == 1))

def station(k):   # Ipoh railway station: the long white arcade and its domes, facing the Town Hall across the square
    k.box('stone', 0, 6, 0, 122, 26, .8); k.box('white', 0, 8.6, .8, 118, 16, 11.4)
    for i in range(27):
        x = -52 + i * 4
        if abs(x) < 15: continue
        for z, h in ((.8, 6.2), (7, 4.8)):
            with k.at(x, -3, z): k.arch('white', 4, h - .5, .7, 2.9, h * .46, 'round', 8)
            k.box('win', x, .5, z + .3, 2.2, .1, h * .6)
        for z, h in ((1.8, 3), (7.6, 2.5)): k.box('win', x, 16.64, z, 1.7, .12, h)
    for s in (-1, 1):
        k.box('white', s * 34.5, -1.2, 6.5, 40, 4.4, .6); k.box('white', s * 34.5, -1.2, 11.6, 40, 4.6, .8); x = s * 56; k.box('white', x, 5, .8, 11, 19, 13.6); k.box('white', x, 5, 14.4, 12.4, 20.4, .8)
        for z in (.9, 7.6):
            with k.at(x, -4.8, z): k.arch('cream', 6.4, 5.4, .4, 4, 2.6, 'round', 10)
            k.box('win', x, -4.56, z + .2, 3.6, .1, 4.2)
        k.cyl('white', x, 3, 15.2, 4, 3, 20); [k.box('win', x + 4 * math.cos(a), 3 + 4 * math.sin(a), 15.8, .9, .9, 1.7) for a in [TAU * i / 8 for i in range(8)]]; k.onion('white', x, 3, 18.2, 4.2, 5, 24, None, None, 1.05, 10); k.cyl('gold', x, 3, 23.2, .15, 2.4, 6)
    k.box('white', 0, 5, .8, 30, 21, 16.5); k.box('white', 0, 5, 17.3, 32, 23, 1); k.box('white', 0, -9.6, 5.8, 32, 9, 1)      # the middle, with the porch cars drive under
    for x in (-10, 0, 10):
        with k.at(x, -14, .3): k.arch('white', 10, 5.8, .9, 7, 2, 'round', 12)
        with k.at(x, -5.9, 7.4): k.arch('cream', 8, 8.6, .5, 5.4, 4, 'round', 12)
        k.box('win', x, -5.56, 7.6, 5, .1, 6.6)
    for x in (-13, 13):
        for y in (-3.4, 13): k.box('white', x, y, 18.3, 3.4, 3.4, 3); k.onion('white', x, y, 21.3, 1.9, 2.8, 16, None, None, 1.05, 8)
    k.cyl('white', 0, 5, 18.3, 8.6, 5, 28); [k.box('win', 8.6 * math.cos(a), 5 + 8.6 * math.sin(a), 19.4, 1.3, 1.3, 2.8) for a in [TAU * i / 12 for i in range(12)]]; k.cyl('white', 0, 5, 23.3, 9.4, .7, 28); k.onion('white', 0, 5, 24, 8.8, 9.6, 32, None, None, 1.05, 12); k.cyl('gold', 0, 5, 33.4, .22, 4, 6)
    for y in (22, 30): k.box('steel', 0, y, 5.4, 112, 6, .4); [k.box('dark', -50 + i * 12.5, y, 0, .5, .5, 5.4) for i in range(9)]       # platforms and the train
    k.box('dark', 0, 26, 0, 150, 2.4, .25); k.box('white', -8, 26, .5, 88, 2.7, 3.4); k.box('win', -8, 26, 1.9, 87, 2.8, 1.1); k.box('blue', -8, 26, .9, 88.1, 2.82, .5)

def ipoh(k):
    plate(k, 156, 176, 'pave', y=-39); B.classical(k, 62, 20, 15, 6.4, 6.4, 17, 6, 'ipoh')
    for sx in (-1, 1): x = sx * 29; k.cyl('plaster', x, 3, 14, 3, 2.4, 20); [k.box('win', x + 3 * math.cos(a), 3 + 3 * math.sin(a), 14.5, .7, .7, 1.4) for a in [TAU * i / 8 for i in range(8)]]; k.cyl('white', x, 3, 16.4, 3.5, .4, 20); k.onion('plaster', x, 3, 16.8, 3, 3.2, 24, fat=1); k.cyl('gold', x, 3, 19.9, .1, 1.6, 6)
    k.box('road', 0, -14, 0, 132, 7, .1); k.box('road', 0, -70, 0, 132, 7, .1); [k.box('road', s * 62, -42, 0, 7, 49.4, .1) for s in (-1, 1)]
    for s in (-1, 1):                                                 # the square: lawns, a round pool on the axis, rain trees
        k.box('grass', s * 32, -42, 0, 46, 44, .14); k.box('pave', s * 32, -42, .1, 46, 4, .08)
        for x in (12, 26, 40, 52): k.tree(s * x, -23, 10 + x % 3); k.tree(s * x, -61, 10 + x % 4)
    k.cyl('stone', 0, -42, 0, 8, .8, 28); k.cyl('water', 0, -42, .3, 7.2, .62, 28); k.cyl('white', 0, -42, .5, 1.2, 3, 12, .6)
    with k.at(0, -92, 0, 180): station(k)
    row(k, -52, 8, 0, 4, 2); row(k, 52, 8, 0, 4, 7)
    row(k, 0, 46, 180, 20, 1)
    with k.at(48, -42, 0):                                           # the Birch clock tower
        k.box('stone', 0, 0, 0, 7, 7, .8); k.box('white', 0, 0, .8, 4, 4, 14); k.box('cream', 0, 0, 14.8, 5, 5, .7); k.box('white', 0, 0, 15.5, 3.4, 3.4, 4.6); k.onion('white', 0, 0, 20.1, 1.9, 3, 16, None, None, 1.05, 8)
        for r in range(4):
            with k.at(0, 0, 0, r * 90): k.box('win', 0, -1.72, 16.4, 1.7, .1, 2.4); k.box('win', 0, -2.02, 4, 1, .1, 6)

def penang(k):
    plate(k, 180, 116, 'pave', y=2)
    with k.at(30, 4, 0): B.classical(k, 48, 22, 11, 6, 7.4, 14, 4, 'penang'); k.box('white', 0, 2, 17, 6, 3, 1.4); k.cyl('white', 0, 2, 18.4, .14, 8, 6); [k.onion('white', q * 23, 0, 16.4, .9, 1.8, 10) for q in (-1, 1)]
    with k.at(-28, 6, 0): B.classical(k, 36, 18, 8, 5.4, 5.4, 12, 4, 'penang')
    k.box('road', 0, -11, 0, 176, 7, .1); k.box('grass', 14, -29, 0, 118, 25, .14); k.box('road', 0, -47, 0, 176, 6, .1)      # the Padang, then the Esplanade and its sea wall
    k.box('stone', 0, -54.6, -1.5, 170, 1.4, 2.6); [k.box('white', -80 + i * 10, -54.6, 1.1, 1.2, 1.6, .7) for i in range(17)]
    for i in range(9): k.tree(-36 + i * 13, -14.8, 9 + i % 3)
    for i in range(11): k.tree(-74 + i * 15, -51.6, 8 + i % 3)
    with k.at(-68, -29, 0):                                          # Fort Cornwallis: low brick walls, its corners pushed out
        a = 13
        for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1)): k.prism('brick', [(sx * a + 4.4 * math.cos(t), sy * a * .82 + 4.4 * math.sin(t)) for t in [TAU * i / 5 + math.atan2(sy, sx) for i in range(5)]], 0, 4)
        for r, l, o in ((0, 22, a * .82), (180, 22, a * .82), (90, 18, a), (270, 18, a)):
            with k.at(0, 0, 0, r): k.box('brick', 0, -o, 0, l, 2.4, 3.6)
        k.box('grass', 0, 0, 0, 23, 19, .4); k.box('white', 3, 2, 0, 7, 4, 3); k.gable('tile', 3, 2, 3, 7.6, 4.8, 1.8)
        for x, y in ((1.6, 1.6), (-1.6, 1.6), (1.6, -1.6), (-1.6, -1.6)): k.beam('white', (-9 + x, y - 4, 0), (-9 + x * .3, y * .3 - 4, 19), .22)
        k.cyl('white', -9, -4, 0, .7, 19, 8); k.cyl('win', -9, -4, 19, 1.3, 2.2, 10); k.cyl('white', -9, -4, 21.2, 1.7, 1.4, 10, .1); [k.box('white', -9, -4, z, 3.6 - z * .13, 3.6 - z * .13, .25) for z in (5, 10, 15)]
    with k.at(-70, 6, 0):                                            # the Victoria Memorial clock tower, 60 ft
        k.prism('cream', k.ngon(3.4, 8, math.pi / 8), 0, 5); k.prism('white', k.ngon(3.7, 8, math.pi / 8), 5, 5.5); k.box('cream', 0, 0, 5.5, 4.2, 4.2, 9); k.box('white', 0, 0, 14.5, 5, 5, .5); k.prism('cream', k.ngon(1.9, 8, math.pi / 8), 15, 17.4); k.onion('gold', 0, 0, 17.4, 1.9, 2.8, 16, None, None, 1.06, 8)
        for r in range(4):
            with k.at(0, 0, 0, r * 90): k.box('win', 0, -2.12, 6.4, 1.8, .1, 3); k.box('win', 0, -2.12, 11, 1.7, .1, 1.7)
    row(k, -14, 58, 180, 21, 3); row(k, 74, 14, 0, 4, 5)

SC = 132 / 444.138   # scene.js: SC
def pjaya(k):   # the rest of Putrajaya, on the ground tools/plan-landmarks.py draws; world units in, Dataran Putra (384, 505) is the origin
    W = lambda x, z: ((x - 384) / SC, (505 - z) / SC)
    def facade(w, d, h, n, m='cream', fh=4.2):   # a block with a lit band on every floor, piers down the front and a cornice
        k.box(m, 0, 0, 0, w, d, h); fl = int((h - 3) / fh)
        for f in range(fl): k.box('win', 0, 0, 3.4 + f * fh, w + .5, d + .5, 1.9)
        for sy in (-1, 1): [k.box(m, (i / n - .5) * (w - 1.6), sy * (d / 2 + .5), 0, 1.6, 1.4, h) for i in range(n + 1)]
        k.box('white', 0, 0, h, w + 3, d + 3, 1.5)
    # Dataran Putra: the round square, its star of paths and the flags of the states
    k.cyl('pave', 0, 0, -.6, 47, 1.1, 48); k.cyl('grass', 0, 0, .4, 40, .4, 48)
    for i in range(11): 
        with k.at(0, 0, 0, i * 360 / 11): k.box('pave', 0, 20, .5, 3.4, 40, .5); k.cyl('white', 0, 43, .4, .3, 16, 6); k.box(('red', 'yellow', 'navy')[i % 3], 2.6, 43, 12.6, 4.6, .2, 3)
    k.cyl('pave', 0, 0, .5, 15, 1, 22); k.cyl('rose2', 0, 0, 1.4, 9, 1.2, 22); k.cyl('white', 0, 0, 2.6, .6, 30, 8); k.box('red', 5, 0, 24, 9, .3, 6)
    # Perdana Putra, the Prime Minister's office: a long palace under a green onion dome, on its hill above the square
    with k.at(*W(420, 466), 0, -43):
        k.box('stone', 0, 0, -1, 176, 78, 4, .97); k.box('stone', 0, -2, 3, 164, 64, 3, .98)
        for i in range(8): k.box('white', 0, -36 - i * 1.7, 0, 44, 1.8, 6 - i * .75)
        with k.at(0, 0, 6):
            for sx in (-1, 1):
                with k.at(sx * 41, 4): facade(42, 30, 25, 9)
                with k.at(sx * 72, 0): facade(22, 42, 30, 5); k.hip('teal', 0, 0, 31.5, 24, 44, 7)
                with k.at(sx * 41, 4): k.hip('teal', 0, 0, 26.5, 40, 30, 6)
            facade(44, 44, 36, 7)
            for i in range(5):   # the tall pointed porch
                with k.at((i - 2) * 8.4, -27.5): k.arch('white', 8.4, 27, 2, 5.6, 17, 'point', 10); k.box('win', 0, 3.4, 2, 5, .3, 20)
            k.box('white', 0, -25, 27, 44, 8, 2)
            for x, y in ((-18, -18), (18, -18), (-18, 18), (18, 18)): k.cyl('cream', x, y, 37, 4.6, 6, 14); k.onion('teal', x, y, 43, 4.7, 7, 18); k.cyl('gold', x, y, 49.6, .2, 3, 5)
            k.cyl('cream', 0, 0, 37, 15, 9, 32); [k.box('win', 14.8 * math.cos(TAU*i/16), 14.8 * math.sin(TAU*i/16), 39, 2, 2, 5) for i in range(16)]; k.cyl('white', 0, 0, 46, 16, 1.2, 32)
            k.onion('teal', 0, 0, 47, 15, 21, 40, None, None, 1.1, 14); k.cyl('gold', 0, 0, 67, .5, 8, 6)
    # Putra Bridge: arches, and an eight-sided pavilion at every pier (after the Khaju bridge in Isfahan)
    z0, z1 = 535, 577; hy = lambda z: 7.6 + 1.6 * math.sin(math.pi * (z - z0) / (z1 - z0))
    N = 12; Q = [z0 + (z1 - z0) * i / N for i in range(N + 1)]; Y = lambda z: (505 - z) / SC
    for a, b in list(zip(Q, Q[1:])) + [(526, z0), (z1, 588)]:
        ha, hb = (0.2 if a == 526 else hy(max(a, z0))), (0.2 if b == 588 else hy(min(b, z1)))
        for m, w, t0, t1 in (('cream', 37, -2.4, 0), ('road', 29, 0, .25)):
            V = [(-w/2, Y(a), ha + t0), (w/2, Y(a), ha + t0), (w/2, Y(b), hb + t0), (-w/2, Y(b), hb + t0), (-w/2, Y(a), ha + t1), (w/2, Y(a), ha + t1), (w/2, Y(b), hb + t1), (-w/2, Y(b), hb + t1)]
            k.add(m, V, [(4, 5, 6, 7), (3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
        for sx in (-1, 1): k.beam('white', (sx * 18, Y(a), ha + .9), (sx * 18, Y(b), hb + .9), .9, 4)
    P = [z0 + (z1 - z0) * i / 6 for i in range(7)]
    for i, z in enumerate(P):
        k.box('stone', 0, Y(z), -4, 38, 5, hy(z) + 1.8)
        for sx in (-1, 1):
            with k.at(sx * 21, Y(z), 0):
                k.cyl('stone', 0, 0, -4, 6.6, hy(z) + 4.2, 8)
                for j in range(8):
                    with k.at(0, 0, hy(z) + .2, j * 45 + 22.5): k.box('cream', 2.3, -5.6, 0, .9, .9, 9); k.box('cream', 0, -5.6, 6.6, 4.8, .8, 2.4)
                k.cyl('white', 0, 0, hy(z) + 9.2, 7, .8, 8); k.lathe('teal', [(6, 0), (4.6, 2), (1.6, 4.4), (0, 6.6)], 0, 0, hy(z) + 10, 8); k.box('lamp', 0, 0, hy(z) + 6, 2, 2, 1.6)
        if i < 6:
            for sx in (-1, 1):
                L = (Y(P[i]) - Y(P[i + 1]))
                with k.at(sx * 18.2, Y((z + P[i + 1]) / 2), -1, 90): k.arch('cream', L, 7.4, 1.2, L - 7, 1.2, 'flat', 8)
    # Seri Wawasan Bridge: one leaning pylon, a fan of stays like a ship's sail
    A, C = Vector(W(446, 508)), Vector(W(470, 596)); d = C - A; Ln = d.length; u = d / Ln; n = Vector((-u.y, u.x)); at = lambda t, o, z: (A.x + u.x * t * Ln + n.x * o, A.y + u.y * t * Ln + n.y * o, z)
    dk = lambda t: 10 * min(1, t / .22, (1 - t) / .22)
    T = [0, .22, .4, .6, .78, 1]
    for a, b in zip(T, T[1:]):
        for m, w, t0, t1 in (('white', 28, -2, 0), ('road', 23, 0, .25)):
            V = [at(a, -w/2, dk(a) + t0), at(a, w/2, dk(a) + t0), at(b, w/2, dk(b) + t0), at(b, -w/2, dk(b) + t0), at(a, -w/2, dk(a) + t1), at(a, w/2, dk(a) + t1), at(b, w/2, dk(b) + t1), at(b, -w/2, dk(b) + t1)]
            k.add(m, V, [(4, 7, 6, 5), (0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
    top = at(.2, 0, 86)
    for s in (-1, 1): k.beam('white', at(.34, s * 15, -4), at(.27, s * 7, 46), 2.4, 6)
    k.beam('white', at(.27, 0, 45), top, 2.6, 6); k.beam('white', at(.27, -8, 46), at(.27, 8, 46), 1.4, 6)
    for i in range(11):
        f = i / 10; h = tuple(Vector(at(.27, 0, 45)).lerp(Vector(top), .2 + .78 * f)); [k.beam('white', h, at(.42 + .45 * f, s * 13, dk(.42 + .45 * f)), .3, 3) for s in (-1, 1)]
        if i % 2: [k.beam('white', h, at(.24 - .2 * f, s * 13, dk(.24 - .2 * f)), .3, 3) for s in (-1, 1)]
    # Persiaran Perdana: ministries either side of the boulevard, the Palace of Justice first on the left
    def ministry(x, z, w, h, r, kind):
        with k.at(*W(x, z), 0, r):
            k.box('pave', 0, 0, -.6, w + 14, 56, .9)
            if kind == 0: facade(w, 24, h, 10); [facade_side(sx, w, h) for sx in (-1, 1)]
            elif kind == 1:   # two slabs and a bridge of glass between them, under one floating roof
                for sx in (-1, 1):
                    with k.at(sx * w * .32, 0): facade(w * .34, 34, h, 5, 'white')
                k.box('win', 0, 4, h * .3, w * .34, 12, h * .5); k.box('white', 0, 0, h + 4, w + 6, 42, 1.6); [k.box('white', q * w * .3, -16, h, 1.2, 1.2, 4) for q in (-1, 1)]
            else:   # a stepped block round a tall pointed arch
                facade(w, 30, h * .72, 9); 
                with k.at(0, -4): facade(w * .4, 30, h, 4, 'rose2')
                with k.at(0, -21): k.arch('white', w * .3, h * .82, 2, w * .2, h * .5, 'point', 12)
    def facade_side(sx, w, h):
        with k.at(sx * (w / 2 - 9), -8): facade(18, 40, h + 6, 4)
    for x, z, h, kd in ((409, 611, 44, 1), (409, 659, 52, 2), (409, 702, 46, 0), (359, 659, 48, 0), (359, 702, 54, 1)): ministry(x, z, 100 if z != 611 else 96, h, -90 if x > 384 else 90, kd)
    with k.at(*W(357, 611), 0, 90):   # Palace of Justice: one great dome, two lower ones, a front of high arches
        k.box('pave', 0, 0, -.6, 118, 66, 1.2); facade(104, 38, 28, 13)
        for i in range(9):
            with k.at((i - 4) * 9.4, -22.5): k.arch('cream', 9.4, 26, 2, 6.4, 15, 'point', 10)
        k.box('white', 0, -20.5, 26, 88, 6, 2.4); k.cyl('cream', 0, 0, 29, 17, 9, 32); k.cyl('white', 0, 0, 38, 18, 1.2, 32); k.onion('teal', 0, 0, 39, 16.6, 19, 36, None, None, 1.04, 12); k.cyl('gold', 0, 0, 57, .4, 7, 6)
        for sx in (-1, 1): k.cyl('cream', sx * 40, 0, 29, 8, 5, 20); k.onion('teal', sx * 40, 0, 34, 8.2, 9, 24, None, None, 1.04, 10); k.cyl('gold', sx * 40, 0, 42, .25, 4, 5)
    # the convention centre closes the axis: a wide roof like a belt buckle on its hill
    with k.at(*W(384, 734)):
        k.cyl('grass', 0, 0, -1, 74, 9, 40, 48); k.cyl('stone', 0, 0, 8, 40, 9, 32); k.cyl('win', 0, 0, 12, 40.4, 4, 32)
        with k.at(0, 0, 17, 0, 1.35): k.lathe('white', [(38, 0), (52, 3), (53, 4.4), (40, 8), (20, 10.6), (0, 11.4)], 0, 0, 0, 40); k.lathe('steel', [(20.4, 10.7), (17, 13), (0, 14)], 0, 0, 0, 24)

def light(k, keep=1.0):
    V, IDX = [], {}
    bpy.ops.wm.read_factory_settings(use_empty=True); acc = {}
    for (o, m), (v, f, s) in k.p.items():
        r = ROLE.get(m)
        if not r: continue
        a = acc.setdefault(r, ([], [])); n = len(a[0]); a[0].extend(v); a[1].extend(tuple(n + i for i in q) for q in f)
    for r, (v, f) in acc.items():
        me = bpy.data.meshes.new(r); me.from_pydata(v, [], f); b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.03)
        small = [fc for fc in b.faces if fc.calc_area() < .012]; bmesh.ops.delete(b, geom=small, context='FACES')
        bmesh.ops.dissolve_limit(b, angle_limit=math.radians(4), verts=b.verts, edges=b.edges); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(me); b.free()
        if keep < 1 and r in ('wall', 'brick', 'roof', 'win'):
            ob = bpy.data.objects.new(r, me); bpy.context.scene.collection.objects.link(ob); d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = keep; me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        me.calc_loop_triangles(); o = len(V); V += [(q.co.x, q.co.z, -q.co.y) for q in me.vertices]; IDX[r] = [o + i for t in me.loop_triangles for i in t.vertices]
    assert len(V) < 65536, len(V)
    e = lambda t, x: base64.b64encode(struct.pack(f'<{len(x)}{t}', *x)).decode()
    return dict(p=e('h', [max(-32767, min(32767, round(c * 40))) for v in V for c in v]), i={r: e('H', x) for r, x in IDX.items()}, t=k.trees), sum(len(x) for x in IDX.values()) // 3

if __name__ == '__main__':
    out = json.load(open(sys.argv[1])) if len(sys.argv) > 2 else {}   # python landmarks.py <out.json> [names to rebuild]
    for n, f, q in (('sas', B.sas, .6), ('medan', B.medan, .8), ('bnm', B.bnm, 1), ('putra', putra, 1), ('pjaya', pjaya, 1), ('rumpun', B.rumpun, .45), ('rumah', B.rumah, .6), ('ipoh', ipoh, 1), ('penang', penang, 1), ('reactor', reactor, 1)):
        if len(sys.argv) > 2 and n not in sys.argv[2:]: continue
        k = Lite(); f(k); out[n], t = light(k, q); print(n, t, 'tris', len(out[n]['p']) // 1000, 'KB', flush=True)
    json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':'))
