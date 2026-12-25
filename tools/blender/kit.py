"""A small modelling kit for Blender (bpy). Metres, z up, fronts face -y. Shapes are collected per material, then become one object per material."""
import bpy, bmesh, math, os, sys
from mathutils import Matrix, Vector
TAU = math.tau
# name: (colour, roughness, metal, night glow strength)
MATS = dict(brick=('#d9a58a', .85, 0, 0), band=('#f6ece0', .8, 0, 0), plaster=('#f4f1ea', .8, 0, 0), cream=('#efe2c4', .8, 0, 0), copper=('#6b4030', .45, .5, 0), tile=('#c9603c', .8, 0, 0), stone=('#b9b4aa', .9, 0, 0),
  conc=('#a8a398', .95, 0, 0), conc2=('#8d887e', .95, 0, 0), dark=('#2b3340', .6, 0, 0), glass=('#7fa9cc', .12, .3, 0), glass2=('#a9cbe4', .1, .3, 0), glass3=('#5f8db8', .12, .3, 0), win=('#4a6d8f', .15, .2, 1), lamp=('#fff2cf', .4, 0, 2), steel=('#cfd8e2', .3, .7, 0), gold=('#d9a52e', .3, .8, 0),
  rose=('#cf9186', .7, 0, 0), rose2=('#ead2c6', .7, 0, 0), grass=('#86b765', 1, 0, 0), leaf=('#3f8f52', 1, 0, 0), leaf2=('#5aa85c', 1, 0, 0), trunk=('#7a5a3e', 1, 0, 0), timber=('#8a5a34', .8, 0, 0), timber2=('#b67f4c', .8, 0, 0), thatch=('#6d5540', 1, 0, 0),
  road=('#59616e', .95, 0, 0), pave=('#d9d2c4', .95, 0, 0), white=('#ffffff', .7, 0, 0), path=('#e08a4f', .9, 0, 0), water=('#4b9fc9', .08, .1, 0), blue=('#7fb6d8', .8, 0, 0), teal=('#3f9d94', .8, 0, 0), yellow=('#f0c050', .8, 0, 0), red=('#c8442b', .8, 0, 0), navy=('#1f4fa3', .7, 0, 0), green=('#6fae8c', .8, 0, 0), skin=('#b9805a', .9, 0, 0),
  fuel=('#2c6bff', .4, 0, 0), rod=('#39424f', .4, .6, 0), pool=('#7fd8ff', .05, 0, 0), city=('#7d92b5', .7, 0, 0), win1=('#4a6d8f', .15, .2, 1), win2=('#4a6d8f', .15, .2, 1), win3=('#4a6d8f', .15, .2, 1), glow=('#7fd8ff', .2, 0, 0))

class Kit:
    def __init__(s): s.p = {}; s.m = [Matrix.Identity(4)]; s.meta = {}; s.obj = 'body'
    class _At:
        def __init__(a, k, m): a.k, a.m = k, m
        def __enter__(a): a.k.m.append(a.k.m[-1] @ a.m)
        def __exit__(a, *e): a.k.m.pop()
    def at(s, x=0, y=0, z=0, r=0, sx=1, sy=1, sz=1): return Kit._At(s, Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(r), 4, 'Z') @ Matrix.Diagonal((sx, sy, sz, 1)))
    def add(s, m, V, F, smooth=False):
        v, f, sm = s.p.setdefault((s.obj, m), ([], [], [])); o = len(v); M = s.m[-1]; flip = M.determinant() < 0
        v.extend((M @ Vector(q))[:] for q in V)
        for q in F: f.append(tuple(o + i for i in (reversed(q) if flip else q))); sm.append(smooth)
    def box(s, m, x, y, z, w, d, h, top=1.0):
        a, b, t = w / 2, d / 2, top
        s.add(m, [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x-a*t, y-b*t, z+h), (x+a*t, y-b*t, z+h), (x+a*t, y+b*t, z+h), (x-a*t, y+b*t, z+h)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    def prism(s, m, P, z0, z1, k=1.0, cx=0, cy=0, smooth=False):
        n = len(P); V = [(x, y, z0) for x, y in P] + [(cx + (x-cx)*k, cy + (y-cy)*k, z1) for x, y in P]
        s.add(m, V, [tuple(reversed(range(n))), tuple(range(n, 2*n))]); s.add(m, V, [(i, (i+1) % n, n + (i+1) % n, n + i) for i in range(n)], smooth)
    def ngon(s, r, n, a0=0, x=0, y=0): return [(x + r * math.cos(a0 + TAU*i/n), y + r * math.sin(a0 + TAU*i/n)) for i in range(n)]
    def cyl(s, m, x, y, z, r, h, n=20, r2=None): s.prism(m, s.ngon(r, n, 0, x, y), z, z + h, 1 if r2 is None else r2 / r, x, y, n > 7)
    def lathe(s, m, P, x=0, y=0, z=0, n=32, m2=None, pat=None):
        """profile [(r, z)] bottom to top; m2 + pat(i, j) puts a second material in a pattern"""
        V = [(x + r * math.cos(TAU*i/n), y + r * math.sin(TAU*i/n), z + h) for r, h in P for i in range(n)]; A, B = [], []
        for j in range(len(P) - 1):
            for i in range(n):
                q = [j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i]
                if P[j+1][0] < 1e-4: q = q[:3]
                if P[j][0] < 1e-4: q = [q[0], q[2], q[3]]
                (B if m2 and pat(i, j) else A).append(tuple(q))
        s.add(m, V, A, True)
        if B: s.add(m2, V, B, True)
    def onion(s, m, x, y, z, r, h, n=28, m2=None, pat=None, fat=1.08, seg=14):
        P = [(r * (1 + (fat - 1) * math.sin(min(1, t * 2.4) * math.pi)) * math.cos(t * math.pi / 2) ** .94 if t < 1 else 0, h * (.84 * math.sin(t * math.pi / 2) + .16 * t ** 5)) for t in [i / seg for i in range(seg + 1)]]
        s.lathe(m, P, x, y, z, n, m2, pat)
    def beam(s, m, p, q, r, n=4):
        p, q = Vector(p), Vector(q); d = (q - p); u = d.cross(Vector((0, 0, 1)) if abs(d.normalized().z) < .95 else Vector((1, 0, 0))).normalized(); w = d.cross(u).normalized()
        V = [tuple(o + (u * math.cos(TAU*(i+.5)/n) + w * math.sin(TAU*(i+.5)/n)) * r) for o in (p, q) for i in range(n)]
        s.add(m, V, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2*n))])
    def arch(s, m, w, h, t, ow, sp, kind='round', n=10):
        """wall panel in the xz plane (front at y=0, back at y=t) with an arched opening ow wide, springing at sp"""
        a = ow / 2
        if kind == 'round': C = [(-a * math.cos(math.pi*i/n), sp + a * math.sin(math.pi*i/n)) for i in range(n + 1)]
        elif kind == 'flat': C = [(-a, sp), (a, sp)]
        else:   # pointed: two arcs of radius R
            R = a * 1.35; c = R - a; e = math.acos(c / R); L = [(c - R * math.cos(e*i/(n//2)), sp + R * math.sin(e*i/(n//2))) for i in range(n//2 + 1)]; C = L + [(-x, z) for x, z in reversed(L[:-1])]
        C = [(-a, 0)] + C + [(a, 0)]; k = len(C)
        V = [(x, 0, z) for x, z in C] + [(x, 0, h) for x, _ in C] + [(x, t, z) for x, z in C] + [(x, t, h) for x, _ in C]; F = []
        for i in range(1, k - 2): F += [(i, i+1, k+i+1, k+i), (3*k+i, 3*k+i+1, 2*k+i+1, 2*k+i)]
        for i in range(1, k - 2): F.append((i, 2*k+i, 2*k+i+1, i+1))   # the jambs are the side boxes below
        s.add(m, V, F); g = (w - ow) / 2
        if g > .01: s.box(m, -a - g/2, t/2, 0, g, t, h); s.box(m, a + g/2, t/2, 0, g, t, h)
        s.add(m, [(-a, 0, h), (a, 0, h), (a, t, h), (-a, t, h)], [(0, 1, 2, 3)])
    def gable(s, m, x, y, z, w, d, h, over=0, axis='x'):
        """ridge along axis"""
        a, b = w/2 + over, d/2 + over
        if axis == 'x': V = [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x-a, y, z+h), (x+a, y, z+h)]; F = [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)]
        else: V = [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x, y-b, z+h), (x, y+b, z+h)]; F = [(0, 1, 4), (1, 2, 5, 4), (2, 3, 5), (3, 0, 4, 5), (3, 2, 1, 0)]
        s.add(m, V, F)
    def hip(s, m, x, y, z, w, d, h, over=0):
        a, b = w/2 + over, d/2 + over; r = max(0, a - b); q = max(0, b - a)
        s.add(m, [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x-r, y-q, z+h), (x+r, y-q, z+h), (x+r, y+q, z+h), (x-r, y+q, z+h)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)])
    def column(s, m, x, y, z, r, h, n=12): s.box(m, x, y, z, r*2.7, r*2.7, r*.6); s.cyl(m, x, y, z + r*.6, r, h - r*1.8, n, r*.86); s.cyl(m, x, y, z + h - r*1.2, r*.9, r*.6, n, r*1.35); s.box(m, x, y, z + h - r*.6, r*2.8, r*2.8, r*.6)
    def palm(s, x, y, h=9, z=0):
        s.cyl('trunk', x, y, z, h*.028, h, 7, h*.018)
        for i in range(9):
            a = TAU*i/9 + x; c, e = math.cos(a), math.sin(a); L = h*.34; px, py = -e*h*.045, c*h*.045; V = []
            for u, dz in ((0, 0), (.5, .1), (1, -.16)): V += [(x+c*L*u-px*(1.1-u), y+e*L*u-py*(1.1-u), z+h+dz*h-.02*h), (x+c*L*u, y+e*L*u, z+h+dz*h+.02*h), (x+c*L*u+px*(1.1-u), y+e*L*u+py*(1.1-u), z+h+dz*h-.02*h)]
            F = []; 
            for j in (0, 3): F += [(j, j+3, j+4, j+1), (j+1, j+4, j+5, j+2), (j+1, j+4, j+3, j), (j+2, j+5, j+4, j+1)]
            s.add('leaf', V, F)
    def tree(s, x, y, h=8, z=0, m='leaf'):
        s.cyl('trunk', x, y, z, h*.04, h*.5, 6); 
        for dx, dy, dz, r in ((0, 0, .68, .3), (.2, .08, .56, .22), (-.18, -.1, .58, .23), (0, .2, .54, .2)): s.lathe(m, [(0, -r*h), (r*h*.72, -r*h*.7), (r*h, 0), (r*h*.72, r*h*.7), (0, r*h)], x+dx*h, y+dy*h, z+dz*h, 9)
    def person(s, x, y, m='red', z=0): s.cyl(m, x, y, z + .2, .26, 1.1, 7, .2); s.lathe('skin', [(0, 0), (.2, .2), (0, .42)], x, y, z + 1.3, 7)
    def flag(s, x, y, z, w):   # Jalur Gemilang: 14 stripes, blue canton, yellow crescent and star
        h = w / 2
        for i in range(14): s.box('red' if i % 2 else 'white', x + w/2, y, z + h * i / 14, w, .1, h / 14)
        s.box('navy', x + w/4, y, z + h * 6 / 14, w / 2, .14, h * 8 / 14)
        C = [(math.cos(a) * h*.2, math.sin(a) * h*.2) for a in [math.radians(50 + 260 * i / 12) for i in range(13)]]; C += [(math.cos(a) * h*.165 + h*.05, math.sin(a) * h*.165) for a in [math.radians(300 - 240 * i / 12) for i in range(13)]]
        cx, cz = x + w * .19, z + h * 10 / 14
        for sg in (-1, 1): P = [(cx + a, y + sg * .09, cz + b) for a, b in C]; s.add('yellow', P, [((i, i+1, 24-i, 25-i) if sg < 0 else (25-i, 24-i, i+1, i)) for i in range(12)]); s.add('yellow', [(cx + h*.16 + (h*.12 if q % 2 == 0 else h*.055) * math.cos(TAU*q/28), y + sg * .09, cz + (h*.12 if q % 2 == 0 else h*.055) * math.sin(TAU*q/28)) for q in range(28)], [tuple(range(28)) if sg < 0 else tuple(range(28))[::-1]])
    def lamp(s, x, y, h=6, z=0): s.cyl('dark', x, y, z, .09, h, 6); s.lathe('lamp', [(0, 0), (.32, .3), (0, .62)], x, y, z + h, 8)
    # -- out to Blender
    def build(s):
        bpy.ops.wm.read_factory_settings(use_empty=True); out = []
        for (o, m), (V, F, S) in s.p.items():
            me = bpy.data.meshes.new(o + '_' + m); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', S); b = bmesh.new(); b.from_mesh(me)
            for e in b.edges:
                if len(e.link_faces) == 2 and e.calc_face_angle(0) > .75: e.smooth = False
            b.to_mesh(me); b.free(); me.materials.append(mat(m)); ob = bpy.data.objects.new(o + '__' + m, me); bpy.context.scene.collection.objects.link(ob); out.append(ob)
        return out

def lin(h): return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))) + (1,)
def mat(n):
    if n in bpy.data.materials: return bpy.data.materials[n]
    c, r, me, em = MATS[n]; k = bpy.data.materials.new(n); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me; k.use_backface_culling = True; return k

def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=True, export_texcoords=False, export_animations=False)

def render(path, target, dist, az=-32, el=16, res=(1200, 800), samples=48, night=False, fov=30, threads=2):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.render.threads_mode = 'FIXED'; s.render.threads = threads
    s.render.resolution_x, s.render.resolution_y = res; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .1
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = lin('#0b1c40' if night else '#bfdcf5'); bg.inputs[1].default_value = .5 if night else .95
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = .5 if night else 4.2; L.angle = .02; L.color = (.6, .75, 1) if night else (1, .9, .76); o = bpy.data.objects.new('sun', L); o.rotation_euler = (math.radians(52), 0, math.radians(-52)); s.collection.objects.link(o)
    if night:
        for m, (c, r, me, em) in MATS.items():
            if (em or m == 'glow') and m in bpy.data.materials: b = bpy.data.materials[m].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = lin('#2f9bff' if m == 'glow' else '#ffcf7d'); b.inputs['Emission Strength'].default_value = 5 if m == 'glow' else em * 2.4
    cd = bpy.data.cameras.new('c'); cd.angle = math.radians(fov); cd.clip_end = 9999; c = bpy.data.objects.new('c', cd); s.collection.objects.link(c); s.camera = c; T = Vector(target); a, e = math.radians(az - 90), math.radians(el)
    c.location = T + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * dist; c.rotation_euler = (T - c.location).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
