"""The buildings page's models, made light enough for the city's drone flight, plus the coast reactor (its outside; the lab has the cut-away one).
People, lamps and flags are left out, trees are written as points (the city plants its own), flat faces are merged. Colours become a few roles that scene.js tints for day, golden hour and night.
usage: python landmarks.py <out.json>     (metres, y up, fronts face +z, base64: Int16 positions in 1/40 m, Uint16 indices per role)"""
import sys, os, math, json, base64, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Kit, TAU
import bpy, bmesh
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
for r, names in dict(wall='plaster cream band white rose2 stone conc', brick='brick rose conc2 city timber2 rod yellow', roof='tile thatch copper timber dark navy steel teal blue green red gold fuel',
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
    out = {}
    for n, f, q in (('sas', B.sas, .6), ('medan', B.medan, .8), ('bnm', B.bnm, 1), ('putra', B.putra, .5), ('rumpun', B.rumpun, .45), ('rumah', B.rumah, .6), ('ipoh', B.ipoh, .6), ('penang', B.penang, .7), ('reactor', reactor, 1)):
        k = Lite(); f(k); out[n], t = light(k, q); print(n, t, 'tris', len(out[n]['p']) // 1000, 'KB', flush=True)
    json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':'))
