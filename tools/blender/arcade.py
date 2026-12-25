"""The arcade train on /play/: a carriage, one cabinet (copied six times in the browser) and the city outside.
usage: python arcade.py <outdir> [--render]
Moving parts, by name: cab__* (the cabinet at the origin), strap__* (sways about y=-1, z=2.2), city__* and near__* (slide past the windows)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Kit, export, render, MATS, TAU
from buildings import petronas, m118
MATS.update(shell=('#eef2f6', .55, 0, 0), floor=('#39485c', .8, 0, 0), stripe=('#1f5fc0', .6, 0, 0), cabside=('#e3b14e', .5, 0, 0), cabbody=('#141d2b', .6, 0, 0), chrome=('#dfe6ee', .25, .3, 0), seat=('#1f8f86', .7, 0, 0), light=('#fff6e0', .4, 0, 2), hold=('#f0c050', .5, 0, 0), knob=('#c8442b', .35, 0, 0), key=('#ffffff', .35, 0, 0), slot=('#ffb52e', .4, 0, 1))
STEP = 3.2; X = [(i - 2.5) * STEP for i in range(6)]; L = 26

def side(k, m, P, x0, x1):   # a side profile [(y, z)], extruded along x
    n = len(P); V = [(x0, y, z) for y, z in P] + [(x1, y, z) for y, z in P]
    k.add(m, V, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])

def cabinet(k):
    P = [(-.42, 0), (.38, 0), (.36, 2.06), (-.4, 2.06), (-.4, 1.76), (-.1, 1.7), (-.23, 1.14), (-.62, 1.02), (-.62, .9), (-.42, .82)]
    for sx in (-1, 1): side(k, 'cabside', P, *(sorted((sx * .47, sx * .53))))
    side(k, 'cabbody', [(-.36, .06), (.34, .06), (.33, 2.03), (-.37, 2.03), (-.37, 1.79), (-.06, 1.73), (-.19, 1.12), (-.59, 1.0), (-.59, .92), (-.36, .84)], -.47, .47)
    k.box('chrome', 0, -.6, .9, .94, .03, .03)
    k.cyl('chrome', -.24, -.42, 1.06, .055, .02, 14); k.beam('chrome', (-.24, -.42, 1.07), (-.24, -.44, 1.2), .012, 8); k.lathe('knob', [(0, -.04), (.03, -.028), (.04, 0), (.03, .028), (0, .04)], -.24, -.445, 1.22, 14)
    for i, m in enumerate(('knob', 'hold', 'key')): k.cyl(m, .06 + i * .13, -.43 + (i % 2) * .05, 1.06 + (i % 2) * .015, .042, .035, 14)
    k.box('chrome', 0, -.375, .3, .34, .03, .42); [k.box('slot', sx * .08, -.395, .54, .05, .02, .09) for sx in (-1, 1)]
    for sx in (-1, 1): k.cyl('dark', sx * .4, -.2, 0, .04, .06, 8)

def carriage(k):
    W = .62; F = -6
    k.box('floor', 0, (W + F) / 2, -.1, L, W - F, .1); k.box('hold', 0, -1.55, 0, L, .07, .006)
    k.box('shell', 0, W + .06, 0, L, .12, .92); k.box('shell', 0, W + .06, 2.02, L, .12, .5); k.box('stripe', 0, W - .005, .74, L, .02, .12); k.box('stripe', 0, W - .005, 2.06, L, .02, .05)
    xs = [-13] + X + [13]
    for x in X: k.box('shell', x, W + .06, .92, 1.0, .12, 1.1)
    for sx in (-1, 1): k.box('shell', sx * 11.6, W + .06, .92, 2.8, .12, 1.1)
    for i in range(-1, 6):   # benches under the windows, a pole in front of each
        c = -8 + STEP * (i + 0) + STEP / 2
        if i < 0 or i > 4: continue
        k.box('seat', c, .34, .4, 1.9, .46, .08); k.box('seat', c, .56, .48, 1.9, .07, .42); k.box('chrome', c, .4, 0, 1.6, .06, .4)
        k.beam('chrome', (c, -1.0, 0), (c, -1.0, 2.5), .022, 10)
        [k.box('chrome', c + sx * 1.04, W - .03, .9, .05, .06, 1.16) for sx in (-1, 1)]
    k.box('shell', 0, (W + F) / 2, 2.5, L, W - F, .08); k.box('light', 0, -.35, 2.47, L - 1, .2, .035); k.box("light", 0, -2.3, 2.47, L - 1, .2, .035); k.beam('chrome', (-L / 2, -1.0, 2.2), (L / 2, -1.0, 2.2), .02, 8)
    for sx in (-1, 1):   # end walls with a gangway door
        k.box('shell', sx * 13.05, -2.75, 0, .1, 1.3, 2.5); k.box('shell', sx * 13.05, .1, 0, .1, 1.3, 2.5); k.box('shell', sx * 13.05, -1.3, 2.05, .1, 1.7, .45); k.box('stripe', sx * 13.05, -1.3, 0, .06, 1.6, 1.0); k.box('chrome', sx * 13.0, -1.3, 1.0, .04, .05, 1.05)
    k.obj = 'strap'
    for i in range(38):
        x = -11.6 + i * .63
        if min(abs(x - c) for c in X) < .55: continue
        k.box('hold', x, -1.0, 1.98, .035, .012, .23); r = .075; Q = [(x + r * math.cos(TAU * j / 10), -1.0, 1.9 + r * math.sin(TAU * j / 10)) for j in range(11)]; [k.beam('key', Q[j], Q[j + 1], .011, 5) for j in range(10)]

def outside(k):
    random.seed(11); k.obj = 'city'
    with k.at(-52, 95, -22, 0, .16, .16, .16): petronas(k)
    with k.at(38, 105, -22, 0, .13, .13, .13): m118(k, False)
    k.cyl('conc', -8, 92, -22, 1.6, 46, 12, 1.1); k.lathe('rose2', [(1.2, 0), (4.2, 4), (4.2, 7), (2, 10), (.3, 11), (.15, 26)], -8, 92, 23, 0 or 18)
    for i in range(70):
        x = random.uniform(-90, 90); y = random.uniform(44, 86); h = random.uniform(16, 38) * (1.15 if y > 65 else .8); w = random.uniform(5, 9); k.box('city', x, y, -22, w, w, h); m = 'win%d' % (1 + i % 3)
        for f in range(int(h / 3)): k.box(m, x, y, -20.6 + f * 3, w + .12, w + .12, 1.2)
    k.box('grass', 0, 70, -23, 180, 80, 1); k.obj = 'near'
    for i in range(12): k.tree(-44 + i * 8 + random.uniform(-2, 2), random.uniform(9, 17), random.uniform(6.5, 8), -6.5, 'leaf' if i % 2 else 'leaf2')
    k.box('conc', 0, 3.2, -.7, 96, .3, 1.0)
    for i in range(6): x = -40 + i * 16; k.beam('steel', (x, 3.6, -.6), (x, 3.6, 5), .1, 6)

k = Kit(); k.obj = 'cab'; cabinet(k); k.obj = 'body'; carriage(k); outside(k); k.build(); out = sys.argv[1]; export(out + '/arcade.glb')
if '--render' in sys.argv: render(out + '/arcade.png', (0, 0, 1.3), 4.4, 0, 6, (900, 600), 24, fov=60)
