"""Buildings Alif loves, modelled by hand as code. usage: python buildings.py <name|all> <outdir> [--render]
Simplified models: proportions are read from photos and published sizes, not surveyed."""
import sys, os, math, json, random, base64, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Kit, export, render, TAU
import kit as K
from mathutils import Vector

def plate(k, w, d, m='pave', t=1.2, y=0): k.box('conc2', 0, y, -t - .3, w + 1.2, d + 1.2, t); k.box(m, 0, y, -.3, w, d, .3)

def sas(k):   # Bangunan Sultan Abdul Samad
    plate(k, 150, 78, 'pave', 2, -14); k.box('grass', 0, -39, 0, 146, 24, .12)
    for i in range(12): k.box('leaf2', -67 + i * 12.2, -39, .12, 6, 24, .04)
    k.box('road', 0, -21, 0, 150, 9, .1); [k.box('white', -70 + i * 8, -21, .1, 3.4, .22, .04) for i in range(18)]
    H1, H2 = 6.2, 5.2; top = H1 + H2
    def wing(x0, x1):
        n = round((x1 - x0) / 4.4); w = (x1 - x0) / n; cx = (x0 + x1) / 2; L = x1 - x0
        k.box('brick', cx, 6, 0, L, 9, top); k.box('band', cx, 0, 0, L, 3.6, .35); k.box('band', cx, 0, H1 - .3, L, 3.7, .35)
        for i in range(n):
            x = x0 + w * (i + .5)
            with k.at(x, -1.8, .3): k.arch('brick', w, H1 - .6, .7, w * .72, 2.6, 'point')
            with k.at(x, -1.95, .3): k.arch('band', w * .86, 5.35, .2, w * .72, 2.6, 'point')
            for q in (-.25, .25):
                with k.at(x + q * w, -1.8, H1): k.arch('brick', w / 2, H2 - .5, .6, w * .33, 2, 'point', 8)
                with k.at(x + q * w, -1.92, H1): k.arch('band', w * .42, 3.5, .14, w * .33, 2, 'point', 8)
            k.box('win', x, 1.45, .6, w * .5, .12, 3.6); k.box('win', x, 1.45, H1 + .5, w * .5, .12, 2.8); k.box('band', x, -1.9, H1 + .05, w, .16, .9)
            k.box('band', x, -1.7, top + .7, w * .42, .5, .7)
        for i in range(n):   # the river side has its windows too
            x = x0 + w * (i + .5)
            for z, h in ((1.2, 3.4), (H1 + .9, 2.8)): k.box('win', x, 10.52, z, w * .44, .12, h); k.box('band', x, 10.56, z + h, w * .62, .24, .4)
        k.box('band', cx, 10.4, H1 - .3, L, .5, .4)
        k.box('band', cx, -1.6, top - .5, L, .9, 1.2); k.gable('tile', cx, 4.6, top + .1, L, 12.4, 3.8, .2)
    wing(-66, -34); wing(-28, -10); wing(10, 28); wing(34, 66)
    for sx in (-1, 1):   # stair towers with copper domes, and the end pavilions
        x = 31 * sx; k.cyl('band', x, 0, 0, 4, 17, 28)
        for z in (3, 6.6, 10.2, 13.8):
            k.cyl('brick', x, 0, z, 4.1, 1.4, 28)
            for i in range(10): a = TAU * i / 10; k.box('win', x + 4.02 * math.cos(a), 4.02 * math.sin(a), z + 1.8, .9, .9, 1.4)
        k.cyl('band', x, 0, 17, 4.7, .6, 28); k.cyl('band', x, 0, 17.6, 3.6, 3, 20)
        for i in range(8):
            a = 360 * i / 8
            with k.at(x, 0, 17.6, a): k.box('dark', 0, -3.6, .4, 1.3, .2, 2)
        k.cyl('band', x, 0, 20.6, 4.5, .5, 28); k.onion('copper', x, 0, 21.1, 3.9, 6); k.cyl('gold', x, 0, 26.9, .16, 2.4, 6)
        x = 66 * sx; k.box('brick', x, 2, 0, 9, 13, 13.4)
        for z in (.3, 6.6):
            with k.at(x, -4.75, z): k.arch('band', 6, 5.4, .3, 3.6, 2.4, 'point')
            k.box('win', x, -4.5, z, 3.4, .1, 3.8)
        k.box('band', x, 2, 13.4, 9.8, 13.8, .7); k.hip('tile', x, 2, 14.1, 9, 13, 3.4)
        for q in (-4.2, 4.2): k.cyl('band', x + q, -4.2, 13.4, .6, 3, 8); k.onion('copper', x + q, -4.2, 16.4, .8, 1.5, 10)
    k.box('brick', 0, 3, 0, 20, 15, 14); k.box('band', 0, 3, 14, 21, 16, .8)   # the centre block and porch
    for x in (-6.4, 0, 6.4):
        w = 6.4
        with k.at(x, -9.5, 0): k.arch('brick', w, 7, 1, 4.6, 3, 'point', 14)
        with k.at(x, -9.75, 0): k.arch('band', 5.5, 6.6, .3, 4.6, 3, 'point', 14)
        with k.at(x, -4.8, 7.4): k.arch('band', w * .8, 5.8, .4, 3.2, 2.8, 'point')
        k.box('win', x, -4.55, 7.6, 3, .1, 4)
    k.box('brick', 0, -7, 6.2, 19.2, 5, .8); k.box('band', 0, -7, 7, 20, 6, .5); [k.box('brick', x, -6.9, 0, .8, 4.8, 6.2) for x in (-9.2, 9.2)]
    for i in range(13): k.box('band', -9.4 + i * 1.57, -9.8, 7.5, .5, .4, .9)
    k.box('brick', 0, 1, 14, 9, 9, 6.5); k.box('band', 0, 1, 20.5, 9.8, 9.8, .6)   # the clock tower, 41 m
    k.box('brick', 0, 1, 21.1, 7.8, 7.8, 9.5)
    for r in (0, 90, 180, 270):
        with k.at(0, 1, 0, r):
            for x in (-4.1, 4.1): k.box('band', x, -4.1, 14, 1.2, 1.2, 17)
            with k.at(0, -4.75, 14.3): k.arch('band', 5, 5.8, .3, 3, 2.8, 'point')
            k.box('win', 0, -4.56, 14.6, 2.6, .1, 3.4)
            for x in (-1.6, 1.6): k.box('win', x, -3.95, 21.8, 1.1, .12, 3.4); k.box('band', x, -4, 21.4, 1.6, .16, .3)
            with k.at(0, -4.1, 28.2): k.lathe('white', [(0, 0), (1.55, 0), (1.55, .14)], 0, 0, 0, 24) if 0 else None
            k.box('band', 0, -4, 25.9, 4.4, .25, 4.4)
            P = [(1.7 * math.cos(TAU*i/24), 1.7 * math.sin(TAU*i/24)) for i in range(24)]; k.add('dark', [(x, -4.14, 28.1 + z) for x, z in P], [tuple(range(24))]); k.add('lamp', [(x * .86, -4.17, 28.1 + z * .86) for x, z in P], [tuple(range(24))])
            k.beam('dark', (0, -4.22, 28.1), (.7, -4.22, 28.6), .08); k.beam('dark', (0, -4.22, 28.1), (-.15, -4.22, 29.3), .06)
    k.box('band', 0, 1, 30.6, 9.6, 9.6, .7); k.cyl('band', 0, 1, 31.3, 3.3, 2.6, 16); [k.box('dark', 2.95 * math.cos(a), 1 + 2.95 * math.sin(a), 31.6, .9, .9, 1.7) for a in [TAU*i/8 + .39 for i in range(8)]]
    for x in (-4, 4):
        for y in (-3, 5): k.cyl('band', x, y, 31.3, .6, 1.8, 8); k.onion('copper', x, y, 33.1, .85, 1.5, 10)
    k.cyl('band', 0, 1, 33.9, 3.9, .4, 24); k.onion('copper', 0, 1, 34.3, 3.5, 5.4); k.cyl('gold', 0, 1, 39.5, .14, 2.6, 6)
    for x in (-56, -46, -37, -20, 20, 37, 46, 56): k.palm(x, -14.5, 10 + (x % 3))
    k.cyl('white', -44, -40, 0, .3, 34, 8, .14); k.flag(-43.7, -40, 29.6, 7.2)
    for i in range(14): k.person(-60 + i * 9.1, -29 - (i * 7 % 5), ('red', 'navy', 'yellow', 'teal')[i % 4])
    return dict(t=(0, -8, 13), d=150, az=-24, el=11)

COL = ['cream', 'blue', 'yellow', 'green', 'rose2', 'teal', 'plaster', 'brick']
def shophouse(k, w, i, fl=2):
    c = COL[i % len(COL)]; hh = 4.2; k.box(c, 0, 6, hh, w, 12, 3.8 * fl); k.box(c, 0, 7.6, 0, w, 9, hh)
    for x in (-w/2 + .3, w/2 - .3): k.box('plaster', x, .3, 0, .6, .6, hh)
    with k.at(0, 0, 0): k.arch('plaster', w, hh, .4, w - 1.3, 2.2 if i % 3 else 3.2, 'round' if i % 3 == 0 and 0 else 'flat')
    k.box('dark', 0, 3.05, 0, w - .5, .1, 3.2); k.box('lamp', 0, 3, 3.2, w - 1, .1, .5); k.box(['red', 'navy', 'teal', 'yellow'][i % 4], 0, -.6, 3.5, w - .3, 1.3, .16)
    for f in range(fl):
        z = hh + .5 + f * 3.8; k.box('plaster', 0, -.05, z - .5, w, .3, .25)
        for x in (-w*.3, 0, w*.3):
            k.box('win', x, -.04, z + .1, w*.17, .12, 2.1); k.box('plaster', x, -.1, z + 2.25, w*.22, .2, .2)
            for q in (-1, 1): k.box(['teal', 'navy', 'leaf', 'timber'][i % 4], x + q * w*.115, -.12, z + .1, w*.055, .14, 2.1)
            if i % 2 == 0: k.cyl('plaster', x, -.02, z + 2.4, w*.1, .5, 10)
    z = hh + 3.8 * fl; k.box('plaster', 0, 0, z, w, .5, .8)
    if i % 3 == 0: k.gable('plaster', 0, .05, z + .8, w * .62, .45, 1.5, 0, 'y')
    elif i % 3 == 1: k.box('plaster', 0, .05, z + .8, w * .5, .45, 1); k.box(c, 0, .02, z + 1.8, w * .3, .45, .6)
    else: [k.box('plaster', x, 0, z + .8, .5, .5, 1) for x in (-w/2 + .25, 0, w/2 - .25)]
    k.gable('tile', 0, 6.4, z + .1, w, 11.6, 2.6)
    for f in range(fl): [k.box('win', x, 12.05, hh + .6 + f * 3.8, w * .2, .12, 1.8) for x in (-w * .25, w * .25)]
    k.box('dark', 0, 12.12, .2, 1.3, .1, 2.4)

def medan(k):   # Medan Pasar, with Pasar Seni across the end
    plate(k, 92, 74); k.box('road', 0, 0, 0, 92, 6, .06); k.box('road', 0, -26, 0, 92, 8, .06); k.box('road', 20, -11, 0, 7, 22, .061)
    for i in range(20): k.box('stone', -44 + i * 4.6, -13, .02, .12, 18, .03)
    for i in range(9):
        with k.at(-40 + i * 6.3, 6, 0): shophouse(k, 6.2, i, 2 + (i % 4 == 1))
    for i in range(4):
        with k.at(-45 + 14, -9 - i * 6.3 + 0, 0, 90) if 0 else k.at(-45 + 14 - 14 + .5 + 12, -5 - i * 6, 0, 90): shophouse(k, 5.9, i + 3, 2)
    with k.at(28, 7, 0):   # Pasar Seni: pale blue Art Deco, stepped front, tall ribs of glass
        k.box('blue', 0, 12, 0, 30, 22, 8.5); k.box('white', 0, 12, 8.5, 30.8, 22.8, .7); k.box('blue', 0, .2, 0, 14, 3, 12); k.box('white', 0, .1, 12, 14.8, 3.6, .7); k.box('blue', 0, .3, 12.7, 9, 2.6, 2.6); k.box('white', 0, .3, 15.3, 9.8, 3, .6); k.box('blue', 0, .4, 15.9, 5, 2, 1.8); k.box('white', 0, .4, 17.7, 5.6, 2.4, .5)
        for x in range(-2, 3): k.box('win', x * 2.4, -1.35, 4.4, 1.5, .12, 6.4); k.box('white', x * 2.4 + 1.2, -1.5, 3.8, .35, .5, 7.8)
        for x in (-12.5, -9.9, 9.9, 12.5): k.box('win', x, .94, 3.6, 1.7, .14, 3.8); k.box('win', x, .94, .6, 1.7, .14, 2)
        for y in range(5): [k.box('win', x, 4 + y * 4.2, 3.6, .14, 2.6, 3.8) for x in (-15.03, 15.03)]
        k.box('white', 0, -2.4, 3.3, 15, 3.4, .35); k.box('dark', 0, -1.36, 0, 9, .1, 3.2); [k.box('white', x, .6, 3, 6.6, .9, .25) for x in (-11, 11)]; [k.box('glass2', 0, 6 + i * 4.4, 9.2, 24, 2.4, 1.1) for i in range(4)]
    k.box('stone', -6, -13, 0, 6, 6, .5); k.box('stone', -6, -13, .5, 4.6, 4.6, .5); k.box('cream', -6, -13, 1, 3, 3, 8, .86); k.box('white', -6, -13, 9, 3.5, 3.5, .4); k.box('cream', -6, -13, 9.4, 2.6, 2.6, 3); k.box('white', -6, -13, 12.4, 3, 3, .4); k.box('cream', -6, -13, 12.8, 1.8, 1.8, 1.2, .6)
    for r in range(4):
        with k.at(-6, -13, 0, r * 90): k.add('lamp', [(.95 * math.cos(TAU*i/20), -1.33, 10.9 + .95 * math.sin(TAU*i/20)) for i in range(20)], [tuple(range(20))]); k.beam('dark', (0, -1.38, 10.9), (.45, -1.38, 11.2), .06); k.beam('dark', (0, -1.38, 10.9), (0, -1.38, 11.6), .05); k.box('white', 0, -1.38, 2, .4, .2, 6.4); k.box('white', -.8, -1.4, 2, .2, .15, 5.6); k.box('white', .8, -1.4, 2, .2, .15, 5.6)
    for x, y in ((-20, -7), (-20, -19), (8, -7), (8, -19), (34, -9), (34, -18)): k.tree(x, y, 7.5)
    for x in (-26, -13, 1, 14, 30, 40): k.lamp(x, -4.2, 5); k.lamp(x, -21, 5)
    for i in range(26): k.person(-24 + (i * 37 % 66), -19 + (i * 53 % 15), ('red', 'navy', 'yellow', 'teal', 'white')[i % 5])
    return dict(t=(0, -2, 6), d=104, az=-16, el=24)

def classical(k, L, D, bays, h1, h2, porch, cols, style):
    top = h1 + h2; k.box('stone', 0, D/2, 0, L + 1, D + 1, .8); k.box('plaster', 0, D/2 + 1.6, .8, L, D - 3.2, top)
    w = L / bays
    for i in range(bays):
        x = -L/2 + w * (i + .5); mid = abs(x) < porch / 2
        with k.at(x, 0, .8): k.arch('plaster', w, h1 - .5, .8, w * .62, h1 * .5, 'round', 12)
        with k.at(x, -.12, .8): k.arch('white', w * .8, h1 - .9, .16, w * .62, h1 * .5, 'round', 12)
        k.box('win', x, 3.1, 1.2, w * .5, .1, h1 * .66)
        if style == 'ipoh':
            with k.at(x, 0, .8 + h1): k.arch('plaster', w, h2 - .6, .7, w * .56, h2 * .5, 'round', 12)
            for q in (-.46, .46): k.column('white', x + q * w, -.25, .8 + h1, .3, h2 - .5, 10)
            k.box('win', x, 3.1, 1.4 + h1, w * .46, .1, h2 * .64)
        else:
            k.box('plaster', x, .35, .8 + h1, w, .7, h2 - .5); k.box('win', x, -.04, 1.7 + h1, w * .42, .1, h2 * .56); k.box('white', x, -.08, 1.6 + h1 + h2 * .58, w * .56, .3, .25); (k.gable if i % 2 else k.box)('white', x, -.1, 1.85 + h1 + h2 * .58, w * .56, .3, .55)
            [k.box('white', x + q * w * .25, -.08, 1.6 + h1, .22, .2, h2 * .58) for q in (-1, 1)]; k.box('white', x - w/2, -.06, .8 + h1, .5, .3, h2 - .5)
        for q in range(5): k.box('white', x + (q - 2) * w * .18, -.1, .8 + h1, .18, .18, .9)
        k.box('white', x, -.1, 1.7 + h1, w, .3, .14)
    k.box('white', 0, D/2, .8 + h1 - .5, L + .8, D + .8, .5); k.box('white', 0, D/2, .3 + top, L + 1.4, D + 1.4, .7); k.box('plaster', 0, D/2, 1 + top, L + .2, D + .2, .5)
    for i in range(bays):   # the back and the ends are fronts too
        x = -L/2 + w * (i + .5)
        for z, h in ((.8, h1), (.8 + h1, h2)): k.box('win', x, D + .04, z + 1.3, w * .4, .12, h * .52); k.box('white', x, D + .1, z + 1.3 + h * .52, w * .54, .3, .3); k.box('white', x, D + .1, z + 1, w * .54, .3, .28)
    for s in (-1, 1):
        for j in range(3, int(D / 3.6)):
            for z, h in ((.8, h1), (.8 + h1, h2)): k.box('win', s * (L/2 + .04), 1 + j * 3.6, z + 1.3, .12, 1.7, h * .52); k.box('white', s * (L/2 + .1), 1 + j * 3.6, z + 1.3 + h * .52, .3, 2.3, .3)
    k.box('plaster', 0, D + 1.2, .4, porch * .7, 2.6, h1); k.box('white', 0, D + 1.2, .4 + h1, porch * .8, 3.2, .5); [k.box('win', x, D + 2.52, .9, porch * .14, .1, h1 * .6) for x in (-porch * .2, 0, porch * .2)]
    for i in range(0 if getattr(k, 'lite', 0) else int(L / 1.1)): k.box('white', -L/2 + .55 + i * 1.1, 0, 1.5 + top, .3, .3, .9)
    k.box('white', 0, 0, 2.4 + top, L + .3, .5, .22); k.hip('tile', 0, D/2 + .6, 1.4 + top, L - 2, D - 3, 3.2)
    for sx in (-1, 1):   # end pavilions
        x = sx * (L/2 - w * .75); k.box('plaster', x, .4, .8, w * 1.5, 2.8, top)
        for z, h in ((.9, h1), (.9 + h1, h2)):
            with k.at(x, -1.15, z): k.arch('white', w * .9, h * .86, .2, w * .56, h * .46, 'round', 12)
            k.box('win', x, -1.03, z + .3, w * .52, .1, h * .62)
        for q in (-.62, .62): k.column('white', x + q * w, -1.4, .8 + h1, .34, h2 - .3, 10); k.box('white', x + q * w, -1.4, .8, .9, .9, h1)
        k.box('white', x, .4, .8 + top - .5, w * 1.7, 3.6, .8); k.gable('white', x, .4, 1.1 + top, w * 1.6, 3.4, 1.9, 0, 'y')
    n = cols; k.box('stone', 0, -3, 0, porch + 2, 8, .5); k.box('stone', 0, -2.6, .5, porch + 1, 6.4, .4)   # the portico
    for i in range(n):
        x = -porch/2 + porch * i / (n - 1); k.box('plaster', x, -4.4, .9, 1.4, 1.4, h1 - .4); [k.column('white', x + q, -4.4, .5 + h1, .42, h2, 14) for q in ((0,) if style == 'ipoh' else (-.5, .5))]
        if i < n - 1:
            with k.at(x + porch / (n - 1) / 2, -4.9, .9): k.arch('plaster', porch / (n - 1) - 1.2, h1 - .4, .9, porch / (n - 1) - 2, h1 * .42, 'round', 12)
    k.box('white', 0, -2.4, .3 + h1, porch + 2, 5.4, .5); k.box('white', 0, -2.4, .5 + top, porch + 2.2, 5.6, 1); k.gable('white', 0, -2.4, 1.5 + top, porch + 2.4, 5.8, 3.4, 0, 'y'); k.gable('plaster', 0, -5.32, 1.75 + top, porch - .6, .1, 2.6, 0, 'y')
    for i in range(n * 3): k.box('white', -porch/2 + porch * i / (n*3 - 1), -4.9, .8 + h1, .2, .2, .9)
    k.box('white', 0, -4.9, 1.7 + h1, porch + 1, .4, .15)

def ipoh(k):   # Ipoh Town Hall
    plate(k, 86, 56, 'pave', 1.4, -4); k.box('grass', 0, -23, 0, 80, 14, .12); k.box('pave', 0, -23, .1, 8, 14, .06); classical(k, 62, 20, 15, 6.4, 6.4, 17, 6, 'ipoh')
    for sx in (-1, 1):
        x = sx * 29; k.cyl('plaster', x, 3, 14, 3, 2.4, 20); [k.box('win', x + 3 * math.cos(a), 3 + 3 * math.sin(a), 14.5, .7, .7, 1.4) for a in [TAU*i/8 for i in range(8)]]; k.cyl('white', x, 3, 16.4, 3.5, .4, 20); k.onion('plaster', x, 3, 16.8, 3, 3.2, 24, fat=1); k.cyl('gold', x, 3, 19.9, .1, 1.6, 6)
    for x in (-34, -24, -14, 14, 24, 34): k.palm(x, -19 - abs(x) % 5, 9.5)
    for x in (-38, -8, 8, 38): k.lamp(x, -14, 5)
    for i in range(12): k.person(-30 + i * 5.3, -10 - (i * 5 % 7), ('red', 'navy', 'yellow', 'teal')[i % 4])
    return dict(t=(0, -2, 8), d=92, az=-26, el=14)

def penang(k):   # City Hall, George Town
    plate(k, 80, 62, 'pave', 1.4, -8); k.box('grass', 0, -28, 0, 76, 18, .12); k.box('road', 0, -14.5, 0, 80, 6, .06); classical(k, 48, 22, 11, 6, 7.4, 14, 4, 'penang')
    for q in (-1, 1): k.box('white', q * 23, 0, 15.6, 1.2, 1.2, 1.6); k.onion('white', q * 23, 0, 17.2, .7, 1.4, 10)
    k.box('white', 0, 2, 17, 6, 3, 1.4); k.cyl('white', 0, 2, 18.4, .1, 8, 6); k.flag(.1, 2, 24.2, 3.8)
    for x in (-34, -27, 27, 34): k.tree(x, -8, 10, 0, 'leaf2'); k.tree(x + 1, 8, 9)
    for x in (-24, -8, 8, 24): k.lamp(x, -10.6, 5); k.palm(x, -21, 8.5)
    for i in range(16): k.person(-32 + i * 4.2, -24 - (i * 7 % 9), ('red', 'navy', 'yellow', 'teal')[i % 4])
    return dict(t=(0, -4, 8), d=84, az=28, el=15)

def bnm(k):   # Bank Negara Malaysia: raw concrete, ribbon windows, bold curved stair cores
    plate(k, 104, 84, 'pave', 1.6); k.box('grass', 0, -33, 0, 100, 12, .12); random.seed(3)
    def tower(x, y, w, d, fl, r=0):
        with k.at(x, y, 0, r):
            fh = 3.55
            for f in range(fl): z = 9 + f * fh; k.box('win', 0, 0, z, w - 1.6, d - 1.6, 1.75); k.box('conc', 0, 0, z + 1.75, w, d, 1.8)
            H = 9 + fl * fh; k.box('conc', 0, 0, H, w - 3, d - 3, 2.6); k.box('conc2', 0, 0, H + 2.6, w - 1, d - 1, .8); k.box('conc', 0, 0, 0, w - 2, d - 2, 9)
            for sx in (-1, 1):
                k.cyl('conc', sx * (w/2 + 1.4), 0, 0, 4.4, H + 4, 32)
                for f in range(fl): k.box('win', sx * (w/2 + 1.4), -4.36, 10.4 + f * fh, .5, .2, 1.9)
                for a in range(12): k.box('conc2', sx * (w/2 + 1.4) + 4.42 * math.cos(TAU*a/12), 4.42 * math.sin(TAU*a/12), 0, .12, .12, H + 4)
    tower(0, 14, 30, 15, 16); tower(-33, 18, 20, 13, 11); tower(33, 18, 20, 13, 11)
    k.box('conc2', 0, 2, 0, 58, 22, 6.4); k.box('conc', 0, 0, 6.4, 72, 28, 6.6); k.box('conc2', 0, 0, 13, 69, 25, .6)   # the lifted banking hall
    for i in range(35): k.box('conc2', -35 + i * 2.06, -14.02, 6.4, .16, .16, 6.6)
    for x in (-28, -21, 21, 28): k.box('conc', x, -9, 0, 1.6, 5, 6.4)
    for sx in (-1, 1): k.cyl('conc', sx * 11.4, -14, 0, 4.2, 22, 32); [k.box('win', sx * 11.4, -18.15, z, .7, .2, 4.4) for z in (4, 10.4, 16.4)]; k.cyl('conc2', sx * 11.4, -14, 22, 4.4, .4, 32)
    k.box('white', 0, -20, 7.2, 21, 6, 4.2); [k.box('stone', -10 + i * .84, -23.04, 7.3, .08, .1, 4) for i in range(25)]; k.box('dark', 0, -13.9, 0, 15, .4, 6.6); k.box('lamp', 0, -20, 7.1, 16, 3, .1)
    for i in range(7): k.box('stone', 0, -19 - i * .8 + 0, 0, 20 + i * .8, 1.6, 1.8 - i * .26)
    for i in range(12): x = -8.8 + i * 1.6; k.cyl('steel', x, -21.6, 11.4, .06, 4.8, 5); k.box(('red', 'yellow', 'navy', 'white', 'leaf')[i % 5], x + .45, -21.6, 14.4, .8, .06, 1.6)
    for x in (-42, -34, -26, -17, 17, 26, 34, 42): k.palm(x, -27 + (x % 4), 11 + x % 3)
    for i in range(18): k.lathe('leaf2', [(1.2, 0), (1.4, .8), (0, 1.6)], -44 + i * 5.2 + (0 if abs(-44 + i * 5.2) > 13 else 60), -24, 0, 8) if abs(-44 + i * 5.2) > 13 else None
    for i in range(9): k.person(-14 + i * 3.4, -30 + (i * 5 % 4), ('red', 'navy', 'yellow', 'teal')[i % 4])
    return dict(t=(0, -2, 28), d=168, az=-26, el=10)

def putra(k, lake=True):   # Masjid Putra on its lake (lake=False: the city has a real one)
    if lake: k.box('conc2', 0, -4, -4.5, 172, 170, 1); k.box('water', 0, -4, -3.5, 170, 168, 1.2)
    k.box('rose2', 0, 2, -3 if lake else -6, 104, 118, 3 if lake else 6); k.box('pave', 0, 2, -.2, 102, 116, .3)
    def arc(x, y, r, n, w, h, m='rose', o=.66, th=.9, win=False, deep=0):
        with k.at(x, y, 0, r):
            for i in range(n):
                with k.at((i - (n - 1) / 2) * w, 0, .1): k.arch(m, w, h, th, w * o, h * .42, 'point', 12)
                with k.at((i - (n - 1) / 2) * w, -.16, .1): k.arch('rose2', w * .84, h * .9, .18, w * o, h * .42, 'point', 12)
                if win: k.box('win', (i - (n - 1) / 2) * w, 1.2, .1, w * .6, .1, h * .74)
    k.box('rose2', 0, 26, 0, 64, 64, 15); k.box('rose2', 0, 26, 15, 66, 66, .8); k.box('rose', 0, 26, 15.8, 54, 54, 4); k.box('rose2', 0, 26, 19.8, 56, 56, .8)
    for r in range(4):
        with k.at(0, 26, 0, r * 90): arc(0, -33.2, 0, 9, 7.1, 13.6, win=True); [k.box('rose', -31 + i * 3.1, -32.6, 15.8, 1.4, .6, 1.5) for i in range(21)]
    pat = lambda i, j: (i + j) % 4 in (0,) or (i - j) % 4 == 0
    k.cyl('rose', 0, 26, 20.6, 20, 6, 48)
    for i in range(24):
        a = 360 * i / 24
        with k.at(0, 26, 20.9, a, 1): k.box('win', 0, -19.95, .4, 2.4, .3, 4.2); k.box('rose2', 2.62, -20.1, 0, .7, .7, 5.7)
    k.cyl('rose2', 0, 26, 26.6, 20.8, 1, 48); k.onion('rose', 0, 26, 27.6, 18, 23, 96, 'rose2', lambda i, j: (i + j) % 8 == 0 or (i - j) % 8 == 0, 1.05, 32); k.lathe('gold', [(1.1, 0), (.5, 1), (.9, 1.8), (.25, 2.8), (.12, 6.5), (0, 7)], 0, 26, 50, 0 + 12)
    for x, y in ((-26, 0), (26, 0), (-26, 52), (26, 52), (0, 0), (-26, 26), (26, 26), (0, 52)): k.cyl('rose2', x, y, 15.8, 5.2, 5.4, 20); k.onion('rose', x, y, 21.2, 4.8, 6.2, 32, 'rose2', pat, 1.05, 12); k.cyl('gold', x, y, 27.2, .16, 2.4, 6)
    for sx in (-1, 1):   # the courtyard
        with k.at(0, -28, 0): arc(sx * 33, 0, 90, 6, 7.4, 9); arc(sx * 40, 0, -90, 6, 7.4, 9); k.box('rose2', sx * 36.5, 0, 9, 9, 46, .8)
        k.box('rose2', sx * 27, -52, 9, 28, 8, .8); arc(sx * 27, -56, 0, 3, 7.4, 9); arc(sx * 27, -48.6, 0, 3, 7.4, 9)
    k.box('rose', 0, -52, 0, 20, 9, 21); k.box('rose2', 0, -52, 21, 21.6, 10.6, 1); [k.box('rose', -9.6 + i * 2.13, -52, 22, 1.1, 8.6, 1.3) for i in range(10)]
    with k.at(0, -57.4, 0): k.arch('rose2', 16, 19.4, 1, 10, 8, 'point', 18)
    with k.at(0, -57, 0): k.arch('rose', 13, 17.6, .6, 8.6, 7.4, 'point', 18)
    with k.at(0, -46.6, 0, 180): k.arch('rose2', 16, 19.4, 1, 10, 8, 'point', 18); k.box('dark', 0, .9, 0, 8.4, .2, 12); k.box('lamp', 0, .7, 9.4, 5, .1, .6)
    k.box('dark', 0, -56.4, 0, 8.4, .2, 12); k.box('lamp', 0, -56.5, 9.4, 5, .1, .6); k.cyl('water', 0, -28, .1, 7, .4, 32); k.cyl('rose2', 0, -28, .1, 1.6, 2, 12)
    x, y = 45, -44; r, z = 5.4, 0   # the minaret, 116 m, five tiers
    for i, h in enumerate((24, 21, 19, 16, 13)):
        S = [(x + (r if q % 2 == 0 else r * .84) * math.cos(TAU*q/16), y + (r if q % 2 == 0 else r * .84) * math.sin(TAU*q/16)) for q in range(16)]; k.prism('rose2' if i % 2 else 'rose', S, z, z + h, .95, x, y)
        for q in range(8): a = TAU * (q + .5) / 8; k.box('win', x + r*.84*math.cos(a), y + r*.84*math.sin(a), z + h * .3, .8, .8, h * .5)
        z += h; k.cyl('rose2', x, y, z, r * 1.0, 1.2, 16, r * 1.32); k.cyl('rose', x, y, z + 1.2, r * 1.32, .9, 16); z += 2.1; r *= .83
    k.cyl('rose2', x, y, z, r, 3.4, 12); z += 3.4; k.onion('rose', x, y, z, r * 1.05, 5, 24, 'rose2', pat); k.cyl('gold', x, y, z + 4.8, .15, 116 - z - 4.8, 6)
    for i in range(7):
        for sx in (-1, 1): k.palm(sx * 48, 52 - i * 9 if sx < 0 or i < 7 else 0, 9)
    for i in range(14): k.person(-14 + i * 2.2, -36 + (i * 7 % 14), ('white', 'navy', 'teal', 'yellow')[i % 4])
    return dict(t=(4, 0, 34), d=250, az=-34, el=15)

def m118(k, base=True, detail=True):   # Merdeka 118: facets of glass, 678.9 m
    if base:
        plate(k, 420, 400, 'pave', 6); k.box('grass', -150, 0, 0, 100, 380, .4)
        k.lathe('stone', [(36, 0), (40, 9), (42, 9), (42, 0)], -156, -90, 0, 40); k.lathe('grass', [(0, .8), (30, .8)][::-1], -156, -90, 0, 40)   # Stadium Merdeka at its foot
        random.seed(5)
        for i in range(34): k.tree(random.uniform(-198, -108), random.uniform(-20, 190), random.uniform(12, 20))
        for i in range(12): x, y = random.uniform(130, 200), -185 + i * 33; h = random.uniform(16, 60); k.box('city', x, y, 0, 20, 18, h); [k.box('win', x, y, 4 + f * 5, 20.3, 18.3, 2) for f in range(int(h / 5) - 1)]
    # the tower is the one the city flight uses (assets/city/merdeka118.json, y up, 644 units tall), brought to its real 678.9 m
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/city/merdeka118.json'))); P = struct.unpack('<%df' % (len(base64.b64decode(d['positions'])) // 4), base64.b64decode(d['positions'])); f = 678.9 / d['height']
    V = [(-P[i] * f, P[i+2] * f, P[i+1] * f) for i in range(0, len(P), 3)]   # turned half round, so its two neighbours stand behind
    for part in ('body', 'glass'):
        b = base64.b64decode(d[part]); I = struct.unpack('<%dH' % (len(b) // 2), b); by = {}
        for q in range(0, len(I), 3):
            T = tuple(I[q:q+3]); a, b2, c = (Vector(V[i]) for i in T); n = (b2 - a).cross(c - a); z = (a.z + b2.z + c.z) / 3
            if n.length < 1e-6: continue
            n.normalize(); h = max(a.z, b2.z, c.z) - min(a.z, b2.z, c.z)
            m = 'steel' if z > 560 or (abs(n.z) > .8 and part == 'body') else ('glass', 'glass2', 'glass3')[int((math.atan2(n.y, n.x) + math.pi) / TAU * 12) % 3]
            by.setdefault(m, []).append(T)
            if detail and abs(n.z) < .5 and h > 6 and z < 575:   # a lit line on every third floor, cut from the facet itself
                lv = 12.0 * math.ceil(min(a.z, b2.z, c.z) / 12)
                while lv < max(a.z, b2.z, c.z):
                    X = []
                    for p, q2 in ((a, b2), (b2, c), (c, a)):
                        if (p.z - lv) * (q2.z - lv) < 0: X.append(p.lerp(q2, (lv - p.z) / (q2.z - p.z)))
                    if len(X) == 2 and (X[0] - X[1]).length > .5: o1, o2 = X[0] + n * .35, X[1] + n * .35; k.add('win', [o1[:], o2[:], (o2.x, o2.y, lv + 3.2), (o1.x, o1.y, lv + 3.2)], [(0, 1, 2, 3)])
                    lv += 12
        for m, F in by.items():
            u = sorted({i for t in F for i in t}); w = {o: r for r, o in enumerate(u)}; k.add(m, [V[i] for i in u], [tuple(w[i] for i in t) for t in F])
    return dict(t=(0, 0, 315), d=1420, az=-28, el=6)

def petronas(k):   # used for the skyline behind the reactor
    def star(r, a=0): return [((r if i % 2 == 0 else r * .8) * math.cos(TAU*i/16 + a), (r if i % 2 == 0 else r * .8) * math.sin(TAU*i/16 + a)) for i in range(16)]
    for sx in (-1, 1):
        with k.at(sx * 29, 0, 0):
            z = 0
            for r, h in ((23, 220), (20.5, 55), (17.5, 40), (13.5, 25), (9, 20)):
                k.prism('steel', star(r), z, z + h); q = z + 3
                while q < z + h - 3: k.prism('win', star(r * 1.012), q, q + 2.4); q += 7
                z += h
            k.cyl('steel', 0, 0, z, 7, 26, 12, 1.6); k.lathe('steel', [(0, 0), (3, 3), (0, 6)], 0, 0, z + 26, 10); k.beam('steel', (0, 0, z + 28), (0, 0, 452), 1, 6)
    k.box('steel', 0, 0, 168, 36, 6, 8); [k.beam('steel', (0, 0, 168), (sx * 17, 0, 120), 1.2, 6) for sx in (-1, 1)]

def rumah(k):   # rumah Melayu: on stilts, no two carvings the same
    plate(k, 40, 34, 'grass', 1); k.box('path', 0, -11.5, 0, 2.4, 10, .05)
    def house(x, y, w, d, fz, wh, rh, steep=1):
        with k.at(x, y, 0):
            for i in range(int(w // 2.4) + 1):
                for j in range(int(d // 2.6) + 1): px, py = -w/2 + .3 + i * (w - .6) / (w // 2.4), -d/2 + .3 + j * (d - .6) / (d // 2.6); k.box('stone', px, py, 0, .55, .55, .4); k.box('timber', px, py, .4, .26, .26, fz + wh - .4)
            k.box('timber2', 0, 0, fz - .25, w + .4, d + .4, .25); k.box('timber', 0, 0, fz, w - .1, d - .1, wh)
            for r, L, D in ((0, w, d), (180, w, d), (90, d, w), (270, d, w)):
                with k.at(0, 0, 0, r):
                    n = max(2, int(L // 1.7)); s = L / n
                    for i in range(n):
                        cx = -L/2 + s * (i + .5); k.box('timber2', cx, -D/2, fz + .1, s * .84, .1, .75); [k.box('timber', cx + (q - 1.5) * s * .2, -D/2 - .06, fz + .15, .07, .06, .65) for q in range(4)]
                        k.box('win', cx, -D/2, fz + .95, s * .62, .12, 1.15); [k.box('timber2', cx + q * s * .4, -D/2 - .08, fz + .95, s * .14, .1, 1.15) for q in (-1, 1)]
                        for q in range(5): k.box('gold', cx + (q - 2) * s * .17, -D/2 - .04, fz + 2.2, s * .07, .08, .32)
                    k.box('timber2', 0, -D/2 - .02, fz + wh - .16, L + .2, .16, .16)
            z = fz + wh; a, b = w/2 + .7, d/2 + 1   # the long roof: steep above, shallow at the eaves, boards at the ends (tebar layar)
            V = [(-a, -b, z - .25), (a, -b, z - .25), (a + .15, -b * .5, z + rh * .42), (-a - .15, -b * .5, z + rh * .42), (-a - .5, 0, z + rh), (a + .5, 0, z + rh), (a + .15, b * .5, z + rh * .42), (-a - .15, b * .5, z + rh * .42), (a, b, z - .25), (-a, b, z - .25)]
            F = [(0, 1, 2, 3), (3, 2, 5, 4), (4, 5, 6, 7), (7, 6, 8, 9)]; k.add('thatch', V, F); k.add('timber', [(x_, y_, z_ - .16) for x_, y_, z_ in V], [f[::-1] for f in F])
            for q in range(9): t = q / 8; [k.beam('tile', (-a - .1 - .4*t, s_ * b * (1 - t) , z + .02 + (rh * (.84 * t if t < .5 else .42 + (t - .5) * 1.16))), (a + .1 + .4*t, s_ * b * (1 - t), z + .02 + (rh * (.84 * t if t < .5 else .42 + (t - .5) * 1.16))), .05) for s_ in (-1, 1)]
            for sx in (-1, 1):
                e = sx * (a - .5); k.add('timber2', [(e, -b * .82, z), (e, b * .82, z), (e, b * .45, z + rh * .42), (e, 0, z + rh * .94), (e, -b * .45, z + rh * .42)], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)])
                for q in range(7): k.box('gold', e + sx * .06, (q - 3) * b * .15, z + .3, .06, .12, rh * (.75 - abs(q - 3) * .17))
                for p, q in (((sx * a, -b, z - .25), (sx * (a + .15), -b * .5, z + rh * .42)), ((sx * (a + .15), -b * .5, z + rh * .42), (sx * (a + .5), 0, z + rh + .3)), ((sx * (a + .5), 0, z + rh + .3), (sx * (a + .15), b * .5, z + rh * .42)), ((sx * (a + .15), b * .5, z + rh * .42), (sx * a, b, z - .25))): k.beam('timber2', p, q, .14)
                k.beam('gold', (sx * (a + .5), 0, z + rh + .1), (sx * (a + 1), 0, z + rh + 1.3), .1)
    house(0, 3, 13, 7, 2.2, 3, 4.2); house(0, -3.6, 8, 4.6, 1.8, 2.7, 2.9); house(-10.4, 6.4, 5.4, 5, 1.5, 2.5, 2.6)
    for i in range(8): k.box('stone' if i < 2 else 'timber2', 0, -6.4 - (7 - i) * .42, i * .23, 2.3 + (7 - i) * .16, .5, .24)
    for q in (-1.3, 1.3): k.beam('timber', (q * 1.3, -9.6, .9), (q, -6, 2.9), .07)
    k.palm(-15, -8, 10); k.palm(15, 8, 11); k.palm(16.5, -4, 9); k.palm(-16, 1, 8.4); k.tree(13, 13, 7); k.tree(-3, 14, 8, 0, 'leaf2')
    k.cyl('stone', 12, -7, 0, 1.1, .9, 14); k.cyl('water', 12, -7, .82, .85, .12, 14); [k.lathe('leaf2', [(.7, 0), (.8, .5), (0, 1)], x, y, 0, 7) for x, y in ((-6, -9), (6, -9), (-9, -6), (9, -5.4))]
    for x, y, m in ((2.6, -11, 'red'), (-3, -12, 'navy'), (10.6, -8, 'yellow')): k.person(x, y, m)
    return dict(t=(0, -.5, 4), d=42, az=-30, el=15)

def rumpun(k):   # an idea of his own kind: a vertical kampung with a street that climbs to the roof
    random.seed(11); plate(k, 124, 116, 'pave', 1.6, -2); A, R = 40, 15; N = 88; D = 12
    def pt(u):   # rounded square loop, u 0..1, starting at the front left corner
        P = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; s = (u % 1) * 4; i = int(s); f = s - i; a = A - R; st = 2 * a; arcl = R * math.pi / 2; L = st + arcl; q = f * L; x0, y0 = P[i]; dx, dy = [(1, 0), (0, 1), (-1, 0), (0, -1)][i]; nx, ny = -dy, dx
        cx, cy = [(-a, -A), (A, -a), (a, A), (-A, a)][i]
        if q <= st: return cx + dx * q, cy + dy * q, -nx, -ny
        t = (q - st) / R; ex, ey = cx + dx * st + nx * R, cy + dy * st + ny * R; ox, oy = -nx * math.cos(t) + dx * math.sin(t), -ny * math.cos(t) + dy * math.sin(t); return ex + ox * R, ey + oy * R, ox, oy
    top = lambda u: 3.6 + 31 * u; fh = 3.1; path = []; hues = ['plaster', 'cream', 'timber2', 'plaster', 'brick', 'plaster', 'blue', 'cream', 'green']
    for i in range(N):
        u0, u1 = i / N, (i + 1) / N; x0, y0, a0, b0 = pt(u0); x1, y1, a1, b1 = pt(u1 - 1e-6)
        q = lambda off, e: ((x0 + a0 * off, y0 + b0 * off) if e == 0 else (x1 + a1 * off, y1 + b1 * off)); z0, z1 = top(u0), top(u1); fl = int(z0 // fh)
        for f in range(fl + 1):
            zb = f * fh; zt = min(zb + fh, z0); c = hues[(i // 2 * 5 + f * 3) % len(hues)]
            if zt - zb < .5: continue
            O, I = D/2 - 1.5, -D/2 + 1.2; poly = [q(O, 0), q(O, 1), q(I, 1), q(I, 0)]; k.prism(c, poly, zb, zt)
            if zt - zb > 2.4:
                for off, s in ((O + .06, 1), (I - .06, -1)):
                    a, b = q(off, 0), q(off, 1); g = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (.14, .86)]; V = [(g[0][0], g[0][1], zb + .35), (g[1][0], g[1][1], zb + .35), (g[1][0], g[1][1], zb + 2.55), (g[0][0], g[0][1], zb + 2.55)]; k.add('win', V, [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)])
                k.prism('conc', [q(D/2, 0), q(D/2, 1), q(O, 1), q(O, 0)], zb - .12, zb + .12)
                if i % 2 == f % 2 and f: k.prism('timber', [q(D/2, 0), q(D/2, 1), q(D/2 - .25, 1), q(D/2 - .25, 0)], zb + .12, zb + .8); k.prism('leaf2' if (i + f) % 4 else 'leaf', [q(D/2 - .05, 0), q(D/2 - .05, 1), q(D/2 - .6, 1), q(D/2 - .6, 0)], zb + .8, zb + 1.25)
                k.prism('steel', [q(I - 1.2, 0), q(I - 1.2, 1), q(I, 1), q(I, 0)], zb - .1, zb + .06) if f else None
        def strip(m, o0, o1, h):
            p = [q(o0, 0), q(o0, 1), q(o1, 1), q(o1, 0)]; V = [(p[0][0], p[0][1], z0 + h), (p[1][0], p[1][1], z1 + h), (p[2][0], p[2][1], z1 + h), (p[3][0], p[3][1], z0 + h)]; k.add(m, V + [(x, y, z - .7) for x, y, z in V], [(0, 1, 2, 3), (4, 0, 3, 7), (0, 4, 5, 1), (2, 6, 7, 3), (1, 5, 6, 2), (7, 6, 5, 4)])
        strip('path', D/2, 1.6, .1); strip('grass', 1.6, -D/2 + .2, .18); strip('white', 4, 3.8, .13); strip('steel', D/2 + .05, D/2 - .1, 1)
        mx, my = q(2.7, 0); path.append([round(mx, 2), round(my, 2), round(z0 + .1, 2)])
        if i % 3 == 1: tx, ty = q(-1.6 - (i % 2) * 1.6, 0); k.tree(tx, ty, 4 + i % 3, z0 + .15, 'leaf' if i % 2 else 'leaf2')
        if i % 5 == 2: tx, ty = q(3.2, 0); k.person(tx, ty, ('red', 'navy', 'yellow', 'teal')[i // 5 % 4], z0 + .1)
        if i % 7 == 3: tx, ty = q(-3.4, 0); k.box('timber', tx, ty, z0 + .1, 2, 2, .5); k.box('leaf2', tx, ty, z0 + .6, 1.7, 1.7, .4)
    k.meta['path'] = path
    # the courtyard: a pond, a futsal court, a wakaf, and shade
    k.lathe('water', [(12, .14), (0, .14)], 11, 8, 0, 30); k.lathe('stone', [(13, 0), (13, .3), (12, .3)], 11, 8, 0, 30); k.box('teal', -14, -8, 0, 17, 26, .12); k.box('white', -14, -8, .12, 17, .25, .03); k.lathe('white', [(3, .15), (2.7, .15)], -14, -8, 0, 24)
    for y in (-20.5, 4.5): k.box('white', -14, y, .1, 5, .3, 2.2)
    for x in (12, 18): [k.box('timber', x + dx, -14 + dy, 0, .3, .3, 3) for dx in (-2, 2) for dy in (-2, 2)]; k.hip('tile', x, -14, 3, 4, 4, 2.4, .8)
    for i in range(20): a = TAU * i / 20; k.tree(25 * math.cos(a), 25 * math.sin(a), 7 + i % 4, 0, 'leaf' if i % 2 else 'leaf2')
    for i in range(16): k.person(-22 + (i * 17 % 44), -20 + (i * 23 % 40), ('red', 'navy', 'yellow', 'teal', 'white')[i % 5])
    k.box('road', 0, -54, 0, 124, 8, .06); k.box('teal', 0, -49, 0, 124, 2.4, .1); [k.box('white', -58 + i * 8, -54, .06, 3.4, .25, .03) for i in range(15)]   # the street, the bike lane, and the LRT at the door
    for x in range(-54, 60, 18): k.box('conc', x, -58.4, 0, 1.6, 1.6, 7)
    k.box('conc', 0, -58.4, 7, 124, 4.4, 1); 
    for i in range(4): x = -16 + i * 12.4; k.box('white', x, -58.4, 8.3, 12, 2.9, 3.1); k.box('win', x, -58.4, 9.3, 11, 3, 1.3); k.box('navy', x, -58.4, 8.5, 12.04, 2.96, .4)
    for i in range(12): k.tree(-56 + i * 10.2, -46.6, 6)
    return dict(t=(0, -4, 13), d=190, az=-38, el=27)

ALL = dict(sas=sas, medan=medan, ipoh=ipoh, penang=penang, bnm=bnm, putra=putra, m118=m118, rumah=rumah, rumpun=rumpun)
if __name__ == '__main__':
    names = list(ALL) if sys.argv[1] == 'all' else sys.argv[1].split(','); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    for n in names:
        k = Kit(); cam = ALL[n](k); obs = k.build(); tri = sum(len(p.vertices) - 2 for o in obs for p in o.data.polygons); export(f'{out}/{n}.glb'); json.dump(dict(cam=cam, tris=tri, **k.meta), open(f'{out}/{n}.json', 'w')); print(n, 'tris', tri, flush=True)
        if '--render' in sys.argv: render(f'{out}/{n}.png', cam['t'], cam['d'] * 1.14, cam['az'], cam['el'], (1200, 800), 20)
