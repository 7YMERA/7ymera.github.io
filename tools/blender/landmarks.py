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
    def __init__(s): super().__init__(); s.trees = []
    def _pt(s, x, y, h): from mathutils import Vector; p = s.m[-1] @ Vector((x, y, 0)); s.trees.append([round(p.x, 1), round(-p.y, 1), round(h, 1)])
    def tree(s, x, y, h=8, z=0, m='leaf'): s._pt(x, y, h)
    def palm(s, x, y, h=9, z=0): s._pt(x, y, h * .8)
    def person(s, *a, **k): pass
    def lamp(s, *a, **k): pass
    def flag(s, *a, **k): pass

ROLE = {}
for r, names in dict(wall='plaster cream band white rose2 stone conc', brick='brick conc2 city timber2 rod yellow', rose='rose', dome='teal', roof='tile thatch copper timber dark navy steel blue green red gold fuel',
                     win='win win1 win2 win3 lamp glow glass glass2 glass3', grass='grass leaf leaf2', plaza='pave path', road='road', water='water pool').items():
    for n in names.split(): ROLE[n] = r

def reactor(k):   # two units by the sea: domes, turbine halls, the stack, the cooling water's intake and outfall, the switchyard
    k.box('conc', 0, 0, -3, 300, 190, 3.2); k.box('grass', 0, 62, .2, 292, 50, .15); k.box('road', 0, 34, .2, 292, 9, .12)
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

def putra(k): B.putra(k, lake=False)

SC = 132 / 444.138   # scene.js: SC
def pjaya(k):   # the rest of Putrajaya, on the ground tools/putrajaya.py draws; world units in, Dataran Putra (384, 505) is the origin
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
    for n, f, q in (('sas', B.sas, .6), ('medan', B.medan, .8), ('bnm', B.bnm, 1), ('putra', putra, 1), ('pjaya', pjaya, 1), ('rumpun', B.rumpun, .45), ('rumah', B.rumah, .6), ('ipoh', B.ipoh, .6), ('penang', B.penang, .7), ('reactor', reactor, 1)):
        if len(sys.argv) > 2 and n not in sys.argv[2:]: continue
        k = Lite(); f(k); out[n], t = light(k, q); print(n, t, 'tris', len(out[n]['p']) // 1000, 'KB', flush=True)
    json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':'))
