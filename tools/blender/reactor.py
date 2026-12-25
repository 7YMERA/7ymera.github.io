"""The toy reactor on /lab/: a cut-away reactor building, a turbine hall, a cooling tower, and Kuala Lumpur at the end of the wire.
Parts that move are named: rods, turbine, train. usage: python reactor.py <outdir> [--render]"""
import sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Kit, export, render, TAU
from buildings import petronas, m118

def reactor(k):
    random.seed(4); k.box('conc2', 8, 4, -2.4, 206, 84, 2); k.box('grass', 8, 4, -.4, 205, 83, .4); k.box('pave', -48, 2, 0, 84, 62, .12); k.box('road', 8, -29, 0, 204, 7, .14); [k.box('white', -88 + i * 9, -29, .14, 3.6, .25, .04) for i in range(22)]
    X, Y, R, H = -62, 4, 21, 30   # the reactor building: a dome with its front cut away
    a0, a1, n = math.radians(-8), math.radians(188), 36
    def shell(r0, r1, m, P):
        for q in range(len(P) - 1):
            for i in range(n):
                A, B = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n; f = lambda s, t, z: (X + s * math.cos(t), Y + s * math.sin(t), z); (s0, z0), (s1, z1) = P[q], P[q + 1]; w = r1 - r0
                V = [f(s0, A, z0), f(s0, B, z0), f(s1, B, z1), f(s1, A, z1)] + [f(max(.01, s0 - w), A, z0), f(max(.01, s0 - w), B, z0), f(max(.01, s1 - w), B, max(0, z1 - (w if q else 0))), f(max(.01, s1 - w), A, max(0, z1 - (w if q else 0)))]
                k.add(m, V[:4], [(0, 1, 2, 3)], True); k.add('band', V[4:], [(3, 2, 1, 0)], True)
                if i == 0: k.add('red', [V[0], V[3], V[7], V[4]], [(0, 1, 2, 3)])
                if i == n - 1: k.add('red', [V[1], V[5], V[6], V[2]], [(0, 1, 2, 3)])
    shell(0, 1.8, 'conc', [(R, 0), (R, H)] + [(R * math.cos(t), H + R * .82 * math.sin(t)) for t in [math.pi / 2 * i / 12 for i in range(1, 13)]])
    k.cyl('stone', X, Y, .1, R - 1.9, .5, 48)
    k.box('conc', X, Y + 4, .5, 27, 14, 15); k.box('steel', X, Y - 3.05, 13.6, 27, .3, 1.9)   # the pool block, with a window into the water
    PW, PD = 21, 10; px, py = X, Y - 4.6; k.box('conc2', px, py, .5, PW + 3, PD + 1, 1.4); [k.box('conc2', px + s * (PW/2 + .75), py, 1.9, 1.5, PD + 1, 13.6) for s in (-1, 1)]; k.box('navy', px, py + PD/2 - .1, 1.9, PW, .4, 13.4)
    for i in range(6):
        for j in range(3): x, y = px - 7.5 + i * 3, py - 2.8 + j * 2.8; k.box('steel', x, y, 2.2, 1.7, 1.7, .4); [k.box('fuel', x + a * .5, y + b * .5, 2.6, .36, .36, 6.2) for a in (-1, 0, 1) for b in (-1, 0, 1)]; k.box('steel', x, y, 8.8, 1.7, 1.7, .3)
    k.obj = 'rods'
    for i in range(5):
        for j in range(3): x, y = px - 6 + i * 3, py - 2.8 + j * 2.8; k.box('rod', x, y, 2.6, .8, .8, 6.6); k.cyl('steel', x, y, 9.2, .22, 10.5, 8); k.cyl('yellow', x, y, 19.4, .5, 1.2, 10)
    k.obj = 'body'; k.box('yellow', X, py, 22.6, 34, 1.6, 1.5); [k.box('yellow', X + s * 8, py, 21.4, 1.2, 9.5, 1.2) for s in (-1, 1)]; [k.box('steel', X + s * 16.6, py, 0.6, 1.2, 1.2, 22) for s in (-1, 1)]
    k.beam('red', (X + 10, Y + 6, 17), (X + 25, Y + 8, 10), .8, 12); k.beam('navy', (X + 10, Y + 6, 4), (X + 25, Y + 8, 4), .8, 12); k.person(X - 11, py - 1, 'yellow', 15.5); k.person(X - 15, Y - 8, 'yellow', .6)
    tx, ty = -24, 5   # the turbine hall, open at the front
    k.box('stone', tx, ty, 0, 32, 20, 1); k.box('blue', tx, ty + 9.6, 1, 32, .8, 15); [k.box('win', tx - 12 + i * 6, ty + 9.1, 7, 4.2, .3, 5) for i in range(5)]; [k.box('white', tx + s * 15.6, ty, 1, .8, 20, 15) for s in (-1, 1)]
    for i in range(8): k.beam('steel', (tx - 15.4 + i * 4.4, ty - 9.6, 16), (tx - 15.4 + i * 4.4, ty + 9.6, 18.5), .25)
    k.box('teal', tx, ty + 4.6, 16.6, 33, 11, .5); k.box('conc', tx - 2, ty, 1, 25, 5, 2); k.obj = 'turbine'
    for i, r in enumerate((2.2, 2.9, 3.7, 4.5, 4.5, 3.7)):
        x = tx - 11.4 + i * 2.2
        for b in range(14): a = TAU * b / 14; c, e = math.cos(a), math.sin(a); k.beam('steel' if b % 7 else 'gold', (x, ty + c * .7, 7.6 + e * .7), (x + .5, ty + c * r, 7.6 + e * r), .3)
    k.beam('gold', (tx - 13.4, ty, 7.6), (tx + 11, ty, 7.6), .7, 14); k.obj = 'body'; k.meta['turbine'] = [ty, 7.6]
    with k.at(tx + 7, ty, 7.6): k.beam('navy', (-3.4, 0, 0), (4.2, 0, 0), 3.5, 24); [k.beam('steel', (x, 0, 0), (x + .4, 0, 0), 3.7, 24) for x in (-3.2, 0, 3.6)]; k.box('steel', 0, 0, -5.6, 7, 6, 2.6)
    cx, cy = 8, 16   # the cooling tower: a hyperboloid
    P = [(13.5 * math.sqrt(1 + ((z - 31) / 24) ** 2) * .74, z) for z in [3 + 41 * i / 16 for i in range(17)]]; k.lathe('conc', P, cx, cy, 0, 48); k.lathe('band', [(r - .5, z) for r, z in P[::-1]], cx, cy, 0, 48); r0 = P[0][0]
    for i in range(24): a, b = TAU * i / 24, TAU * (i + 1) / 24; k.beam('conc2', (cx + r0 * 1.06 * math.cos(a), cy + r0 * 1.06 * math.sin(a), 0), (cx + r0 * math.cos(b), cy + r0 * math.sin(b), 3.2), .3); k.beam('conc2', (cx + r0 * 1.06 * math.cos(b), cy + r0 * 1.06 * math.sin(b), 0), (cx + r0 * math.cos(a), cy + r0 * math.sin(a), 3.2), .3)
    k.cyl('water', cx, cy, .1, r0 * 1.1, .5, 40); k.meta['tower'] = [cx, cy, 44, P[-1][0]]
    wires = []   # pylons
    for q, x in enumerate((-4, 18, 38)):
        y = -17
        for sx in (-1, 1):
            for sy in (-1, 1): k.beam('steel', (x + sx * 2, y + sy * 2, 0), (x + sx * .5, y + sy * .5, 20), .16)
        for z in range(3, 19, 4): t = z / 20; w = 2 - 1.5 * t; [k.beam('steel', (x - w, y + s * w, z), (x + w - .1, y + s * w, z + 3), .1) for s in (-1, 1)]
        for z in (15, 18.5): k.box('steel', x, y, z, .4, 9, .35)
        wires.append(x)
    for a, b in ((-12, -4), (-4, 18), (18, 38), (38, 58)):
        for y, z in ((-21, 15), (-13, 15), (-21, 18.5), (-13, 18.5)):
            f = lambda t: (a + (b - a) * t, y, z - 3 * math.sin(math.pi * t) * (abs(b - a) / 20)); [k.beam('dark', f(i / 6), f((i + 1) / 6), .07) for i in range(6)]
    k.meta['wire'] = [[-12, -17, 17], [-4, -17, 18.5], [18, -17, 18.5], [38, -17, 18.5], [58, -17, 14]]
    # Kuala Lumpur
    with k.at(74, 14, 0, 12, .15, .15, .15): petronas(k)
    with k.at(97, 20, 0, 0, .118, .118, .118): m118(k, False)
    with k.at(48, 24, 0): k.cyl('conc', 0, 0, 0, 1.7, 40, 14, 1.1); k.lathe('rose2', [(1.1, 0), (3.6, 3), (3.8, 5), (2, 7), (.6, 8)], 0, 0, 40, 20); k.lathe('win1', [(3.74, 3.2), (3.86, 4.7)], 0, 0, 40, 20); k.beam('steel', (0, 0, 48), (0, 0, 62), .3, 6)
    for i in range(44):
        x = random.uniform(42, 106); y = random.uniform(-10, 40)
        if math.hypot(x - 74, y - 14) < 12 or math.hypot(x - 97, y - 20) < 9 or math.hypot(x - 48, y - 24) < 6: continue
        h = random.uniform(5, 13) + (12 * random.random() if y > 8 else 0); w = random.uniform(4, 6.4); k.box(random.choice(['city', 'cream', 'plaster', 'rose2', 'city']), x, y, 0, w, w, h); m = random.choice(['win', 'win1', 'win2', 'win3'])
        for f in range(int(h / 2)): k.box(m, x, y, .9 + f * 2, w + .08, w + .08, 1)
        k.box('conc2', x, y, h, w * .5, w * .5, .8)
    for x in range(44, 110, 11): k.box('conc', x, -17, 0, 1.4, 1.4, 6)
    k.box('conc', 75, -17, 6, 70, 4, .9); k.obj = 'train'
    for i in range(3): x = 47 + i * 9.6; k.box('white', x, -17, 7.1, 9.2, 2.7, 3); k.box('win', x, -17, 8.3, 8.4, 2.78, 1.1); k.box('yellow', x, -17, 7.4, 9.24, 2.74, .35)
    k.obj = 'body'; k.meta['train'] = [40, 110]
    for i in range(34):
        x, y = random.uniform(-90, 108), random.choice([-35, -23.5, 40]) + random.uniform(-1.4, 1.4); k.tree(x, y, random.uniform(4, 7), 0, random.choice(['leaf', 'leaf2']))
    return dict(t=(2, 2, 17), d=205, az=-14, el=17)

if __name__ == '__main__':
    out = sys.argv[1]; k = Kit(); cam = reactor(k); obs = k.build(); export(f'{out}/reactor.glb'); json.dump(dict(cam=cam, **k.meta), open(f'{out}/reactor.json', 'w')); print('tris', sum(len(p.vertices) - 2 for o in obs for p in o.data.polygons), flush=True)
    if '--render' in sys.argv: render(f'{out}/reactor.png', cam['t'], cam['d'], cam['az'], cam['el'], (1200, 640), 20, True)
