"""Generate a simple, clean front-load washing machine mesh for LAMPIN.

Output: mesin-cuci.obj (one material, one non-overlapping UV layout, named parts
so TextureCraft can mask colours per part). Units are metres, +Y up, front = +Z.
"""
import math
from pathlib import Path

OUT = Path(__file__).with_name("mesin-cuci.obj")


class Part:
    def __init__(self, name):
        self.name = name
        self.v, self.n, self.t = [], [], []   # positions, normals, chart uv (metres)
        self.f = []                            # triangles of vertex indices (local)
        self.chart = []                        # per-vertex chart id inside this part
        self.charts = []                       # (w, h) per chart, in metres

    def add_chart(self, w, h):
        self.charts.append((w, h))
        return len(self.charts) - 1

    def vert(self, p, n, uv, chart):
        self.v.append(p); self.n.append(n); self.t.append(uv); self.chart.append(chart)
        return len(self.v) - 1


def norm(a):
    l = math.sqrt(sum(x * x for x in a)) or 1.0
    return tuple(x / l for x in a)


def add(a, b): return tuple(x + y for x, y in zip(a, b))
def mul(a, s): return tuple(x * s for x in a)


def _project(c, inner, r, q, fn):
    cl = tuple(max(-inner[k], min(inner[k], q[k])) for k in range(3))
    d = tuple(q[k] - cl[k] for k in range(3))
    nrm = norm(d) if math.sqrt(sum(x * x for x in d)) > 1e-9 else fn
    return add(c, add(cl, mul(nrm, r))), nrm


def _front_with_hole(part, c, h, r, inner, fn, fa, fb, ha, hb, hn, ch, n, hole, rings=14):
    """Front face whose outer edge matches the plain grid (watertight) with a round hole."""
    hx, hy, hr = hole
    s0, t0 = hx / ha, hy / hb
    border = []
    for i in range(n):
        border.append((-1 + 2 * i / n, -1))
    for j in range(n):
        border.append((1, -1 + 2 * j / n))
    for i in range(n):
        border.append((1 - 2 * i / n, 1))
    for j in range(n):
        border.append((-1, 1 - 2 * j / n))
    m = len(border)
    grid = []
    for k in range(rings + 1):
        lam = (k / rings) ** 1.4
        row = []
        for (bs, bt) in border:
            dx, dy = (bs - s0) * ha, (bt - t0) * hb
            l = math.hypot(dx, dy)
            is_, it = s0 + hr * dx / l / ha, t0 + hr * dy / l / hb
            s, t = is_ + lam * (bs - is_), it + lam * (bt - it)
            q = add(add(mul(fn, hn), mul(fa, s * ha)), mul(fb, t * hb))
            p, nrm = _project(c, inner, r, q, fn)
            row.append(part.vert(p, nrm, ((s + 1) * ha, (t + 1) * hb), ch))
        grid.append(row)
    for k in range(rings):
        for i in range(m):
            a, b = grid[k][i], grid[k + 1][i]
            cc, d = grid[k + 1][(i + 1) % m], grid[k][(i + 1) % m]
            part.f += [(a, b, cc), (a, cc, d)]


def rounded_box(part, c, h, r, n=20, hole=None):
    inner = tuple(hi - r for hi in h)
    faces = [((0, 0, 1), (1, 0, 0), (0, 1, 0)), ((0, 0, -1), (-1, 0, 0), (0, 1, 0)),
             ((1, 0, 0), (0, 0, -1), (0, 1, 0)), ((-1, 0, 0), (0, 0, 1), (0, 1, 0)),
             ((0, 1, 0), (1, 0, 0), (0, 0, -1)), ((0, -1, 0), (1, 0, 0), (0, 0, 1))]
    for fn, fa, fb in faces:
        ha = sum(abs(fa[i]) * h[i] for i in range(3))
        hb = sum(abs(fb[i]) * h[i] for i in range(3))
        hn = sum(abs(fn[i]) * h[i] for i in range(3))
        ch = part.add_chart(2 * ha, 2 * hb)
        if hole and fn == (0, 0, 1):
            _front_with_hole(part, c, h, r, inner, fn, fa, fb, ha, hb, hn, ch, n, hole)
            continue
        idx = [[0] * (n + 1) for _ in range(n + 1)]
        for i in range(n + 1):
            for j in range(n + 1):
                s, t = -1 + 2 * i / n, -1 + 2 * j / n
                q = add(add(mul(fn, hn), mul(fa, s * ha)), mul(fb, t * hb))
                cl = tuple(max(-inner[k], min(inner[k], q[k])) for k in range(3))
                d = tuple(q[k] - cl[k] for k in range(3))
                dl = math.sqrt(sum(x * x for x in d))
                nrm = norm(d) if dl > 1e-9 else fn
                p = add(c, add(cl, mul(nrm, r)))
                idx[i][j] = part.vert(p, nrm, ((s + 1) * ha, (t + 1) * hb), ch)
        for i in range(n):
            for j in range(n):
                a, b, cc, d = idx[i][j], idx[i + 1][j], idx[i + 1][j + 1], idx[i][j + 1]
                part.f += [(a, b, cc), (a, cc, d)]


def torus_z(part, c, R, r, rz, nu=96, nv=24):
    ch = part.add_chart(2 * math.pi * R, 2 * math.pi * r)
    idx = [[0] * (nv + 1) for _ in range(nu + 1)]
    for i in range(nu + 1):
        th = 2 * math.pi * i / nu
        for j in range(nv + 1):
            ph = 2 * math.pi * j / nv
            rr = R + r * math.cos(ph)
            p = add(c, (rr * math.cos(th), rr * math.sin(th), rz * math.sin(ph)))
            nrm = norm((math.cos(ph) * math.cos(th) / r, math.cos(ph) * math.sin(th) / r, math.sin(ph) / rz))
            idx[i][j] = part.vert(p, nrm, (i / nu * 2 * math.pi * R, j / nv * 2 * math.pi * r), ch)
    for i in range(nu):
        for j in range(nv):
            a, b, cc, d = idx[i][j], idx[i + 1][j], idx[i + 1][j + 1], idx[i][j + 1]
            part.f += [(a, b, cc), (a, cc, d)]


def dome_z(part, c, R, z0, depth, nr=16, nt=96):
    ch = part.add_chart(2 * R, 2 * R)
    def pt(rho, th):
        z = z0 + depth * (1 - (rho / R) ** 2)
        p = (c[0] + rho * math.cos(th), c[1] + rho * math.sin(th), z)
        slope = 2 * depth * rho / R ** 2
        nrm = norm((slope * math.cos(th), slope * math.sin(th), 1))
        return p, nrm, (rho * math.cos(th) + R, rho * math.sin(th) + R)
    p, nrm, uv = pt(0, 0)
    center = part.vert(p, nrm, uv, ch)
    rings = []
    for k in range(1, nr + 1):
        row = []
        for i in range(nt):
            p, nrm, uv = pt(R * k / nr, 2 * math.pi * i / nt)
            row.append(part.vert(p, nrm, uv, ch))
        rings.append(row)
    for i in range(nt):
        part.f.append((center, rings[0][i], rings[0][(i + 1) % nt]))
    for k in range(nr - 1):
        for i in range(nt):
            a, b = rings[k][i], rings[k + 1][i]
            cc, d = rings[k + 1][(i + 1) % nt], rings[k][(i + 1) % nt]
            part.f += [(a, b, cc), (a, cc, d)]


def cylinder_z(part, c, r, z0, z1, nt=48, cap=True):
    side = part.add_chart(2 * math.pi * r, z1 - z0)
    ring0, ring1 = [], []
    for i in range(nt + 1):
        th = 2 * math.pi * i / nt
        nrm = (math.cos(th), math.sin(th), 0)
        ring0.append(part.vert((c[0] + r * nrm[0], c[1] + r * nrm[1], z0), nrm, (i / nt * 2 * math.pi * r, 0), side))
        ring1.append(part.vert((c[0] + r * nrm[0], c[1] + r * nrm[1], z1), nrm, (i / nt * 2 * math.pi * r, z1 - z0), side))
    for i in range(nt):
        part.f += [(ring0[i], ring0[i + 1], ring1[i + 1]), (ring0[i], ring1[i + 1], ring1[i])]
    if cap:
        capc = part.add_chart(2 * r, 2 * r)
        ctr = part.vert((c[0], c[1], z1), (0, 0, 1), (r, r), capc)
        rim = [part.vert((c[0] + r * math.cos(2 * math.pi * i / nt), c[1] + r * math.sin(2 * math.pi * i / nt), z1),
                         (0, 0, 1), (r + r * math.cos(2 * math.pi * i / nt), r + r * math.sin(2 * math.pi * i / nt)), capc)
               for i in range(nt)]
        for i in range(nt):
            part.f.append((ctr, rim[i], rim[(i + 1) % nt]))


def cylinder_y(part, c, r, y0, y1, nt=32):
    ch = part.add_chart(2 * math.pi * r, y1 - y0)
    r0, r1 = [], []
    for i in range(nt + 1):
        th = 2 * math.pi * i / nt
        nrm = (math.cos(th), 0, math.sin(th))
        r0.append(part.vert((c[0] + r * nrm[0], y0, c[2] + r * nrm[2]), nrm, (i / nt * 2 * math.pi * r, 0), ch))
        r1.append(part.vert((c[0] + r * nrm[0], y1, c[2] + r * nrm[2]), nrm, (i / nt * 2 * math.pi * r, y1 - y0), ch))
    for i in range(nt):
        part.f += [(r0[i], r1[i + 1], r0[i + 1]), (r0[i], r1[i], r1[i + 1])]


def drum_z(part, c, r, z_front, z_back, nt=96, nz=8):
    """Open drum seen from the front: inward-facing wall and a back plate facing +Z."""
    wall = part.add_chart(2 * math.pi * r, z_front - z_back)
    rows = []
    for j in range(nz + 1):
        z = z_back + (z_front - z_back) * j / nz
        row = []
        for i in range(nt + 1):
            th = 2 * math.pi * i / nt
            nrm = (-math.cos(th), -math.sin(th), 0)
            row.append(part.vert((c[0] + r * math.cos(th), c[1] + r * math.sin(th), z), nrm,
                                 (i / nt * 2 * math.pi * r, z - z_back), wall))
        rows.append(row)
    for j in range(nz):
        for i in range(nt):
            a, b, cc, d = rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]
            part.f += [(a, cc, b), (a, d, cc)]
    back = part.add_chart(2 * r, 2 * r)
    ctr = part.vert((c[0], c[1], z_back), (0, 0, 1), (r, r), back)
    rim = [part.vert((c[0] + r * math.cos(2 * math.pi * i / nt), c[1] + r * math.sin(2 * math.pi * i / nt), z_back),
                     (0, 0, 1), (r + r * math.cos(2 * math.pi * i / nt), r + r * math.sin(2 * math.pi * i / nt)), back)
           for i in range(nt)]
    for i in range(nt):
        part.f.append((ctr, rim[i], rim[(i + 1) % nt]))


def rotate(part, start, pivot, rx=0.0, ry=0.0, rz=0.0):
    """Rotate vertices from index `start` (degrees, X then Y then Z) about `pivot`."""
    ax, ay, az = (math.radians(a) for a in (rx, ry, rz))
    def rot(v):
        x, y, z = v
        y, z = y * math.cos(ax) - z * math.sin(ax), y * math.sin(ax) + z * math.cos(ax)
        x, z = x * math.cos(ay) + z * math.sin(ay), -x * math.sin(ay) + z * math.cos(ay)
        x, y = x * math.cos(az) - y * math.sin(az), x * math.sin(az) + y * math.cos(az)
        return (x, y, z)
    for k in range(start, len(part.v)):
        part.v[k] = add(rot(tuple(part.v[k][i] - pivot[i] for i in range(3))), pivot)
        part.n[k] = rot(part.n[k])


def disc_y(part, r, y, nt=96, rings=6):
    """Floor disc facing +Y, UV 0..1 (own material)."""
    ch = part.add_chart(1, 1)
    ctr = part.vert((0, y, 0), (0, 1, 0), (0.5, 0.5), ch)
    grid = []
    for k in range(1, rings + 1):
        rr = r * k / rings
        grid.append([part.vert((rr * math.cos(2 * math.pi * i / nt), y, -rr * math.sin(2 * math.pi * i / nt)), (0, 1, 0),
                               (0.5 + 0.5 * rr / r * math.cos(2 * math.pi * i / nt), 0.5 + 0.5 * rr / r * math.sin(2 * math.pi * i / nt)), ch)
                     for i in range(nt)])
    for i in range(nt):
        part.f.append((ctr, grid[0][i], grid[0][(i + 1) % nt]))
    for k in range(rings - 1):
        for i in range(nt):
            a, b = grid[k][i], grid[k + 1][i]
            cc, d = grid[k + 1][(i + 1) % nt], grid[k][(i + 1) % nt]
            part.f += [(a, b, cc), (a, cc, d)]


# ---------------------------------------------------------------- build parts
FRONT = 0.30
DOOR = (0.0, 0.40)
parts = []

body = Part("body")
rounded_box(body, (0, 0.445, 0), (0.30, 0.415, 0.30), 0.045, n=24, hole=(DOOR[0], DOOR[1] - 0.445, 0.172))
parts.append(body)
panel = Part("panel"); rounded_box(panel, (0, 0.77, FRONT + 0.002), (0.275, 0.05, 0.008), 0.007, n=8); parts.append(panel)
drawer = Part("drawer"); rounded_box(drawer, (-0.175, 0.77, FRONT + 0.012), (0.075, 0.03, 0.006), 0.005, n=8); parts.append(drawer)
drawer_grip = Part("drawer_grip"); rounded_box(drawer_grip, (-0.175, 0.752, FRONT + 0.0185), (0.04, 0.004, 0.0012), 0.0011, n=4); parts.append(drawer_grip)
display = Part("display"); rounded_box(display, (0.035, 0.778, FRONT + 0.011), (0.055, 0.019, 0.002), 0.002, n=6); parts.append(display)
buttons = Part("buttons")
for x in (-0.005, 0.035, 0.075):
    cylinder_z(buttons, (x, 0.742), 0.008, FRONT + 0.006, FRONT + 0.014, nt=24)
parts.append(buttons)
knob = Part("knob"); cylinder_z(knob, (0.205, 0.77), 0.03, FRONT + 0.006, FRONT + 0.03); parts.append(knob)
knob_mark = Part("knob_mark"); rounded_box(knob_mark, (0.205, 0.788, FRONT + 0.0305), (0.0025, 0.009, 0.001), 0.0009, n=4); parts.append(knob_mark)
drum = Part("drum"); drum_z(drum, DOOR, 0.16, FRONT - 0.004, FRONT - 0.40); parts.append(drum)
gasket = Part("gasket"); torus_z(gasket, (DOOR[0], DOOR[1], FRONT + 0.002), 0.168, 0.016, 0.03); parts.append(gasket)
ring = Part("door_ring"); torus_z(ring, (DOOR[0], DOOR[1], FRONT + 0.035), 0.19, 0.028, 0.02); parts.append(ring)
glass = Part("door_glass"); dome_z(glass, DOOR, 0.168, FRONT + 0.030, 0.022); parts.append(glass)
handle = Part("handle"); rounded_box(handle, (0.212, DOOR[1], FRONT + 0.045), (0.012, 0.048, 0.012), 0.008, n=8); parts.append(handle)
hinge = Part("hinge")
for y in (0.47, 0.33):
    rounded_box(hinge, (-0.215, y, FRONT + 0.02), (0.016, 0.022, 0.014), 0.006, n=6)
parts.append(hinge)
feet = Part("feet")
for x in (-0.24, 0.24):
    for z in (-0.24, 0.24):
        cylinder_y(feet, (x, 0, z), 0.022, 0.0, 0.05)
parts.append(feet)

# folded cloth diapers lying in the drum (visible through the glass), softly bent like fabric
def bend(part, start, ctr, k):
    for i in range(start, len(part.v)):
        x, y, z = part.v[i]
        dx, dz = x - ctr[0], z - ctr[2]
        part.v[i] = (x, y + k * (dx * dx + 0.6 * dz * dz), z)

pads = {"popok_a": [((-0.055, 0.252, 0.17), (0.07, 0.009, 0.05), (0, 20, 0), 3.0),
                    ((0.06, 0.256, 0.04), (0.065, 0.009, 0.045), (0, -35, 8), 3.0)],
        "popok_b": [((0.05, 0.254, 0.15), (0.068, 0.009, 0.047), (0, -25, 6), 3.0),
                    ((-0.06, 0.256, 0.03), (0.06, 0.009, 0.045), (0, 40, -8), 3.0)],
        "popok_c": [((0.0, 0.268, 0.21), (0.064, 0.009, 0.044), (10, 5, 0), 3.0),
                    ((0.0, 0.245, 0.09), (0.07, 0.009, 0.05), (0, 80, 0), 3.0)]}
for name, items in pads.items():
    p = Part(name)
    for ctr, half, rot, k in items:
        start = len(p.v)
        rounded_box(p, ctr, half, 0.0075, n=10)
        bend(p, start, ctr, k)
        rotate(p, start, ctr, *rot)
    parts.append(p)

floor = Part("lantai"); disc_y(floor, 12.0, 0.0, rings=10); floor.own_uv = True

# ---------------------------------------------------------------- UV packing
charts = []  # (w, h, part index, chart index)
for pi, p in enumerate(parts):
    for ci, (w, h) in enumerate(p.charts):
        charts.append((w, h, pi, ci))
PAD = 0.005


def pack(scale):
    order = sorted(range(len(charts)), key=lambda k: -charts[k][1])
    x = y = shelf = 0.0
    place = {}
    for k in order:
        w, h = charts[k][0] * scale, charts[k][1] * scale
        if w + 2 * PAD > 1.0:
            return None
        if x + w + PAD > 1.0:
            x, y, shelf = 0.0, y + shelf + PAD, 0.0
        place[k] = (x + PAD, y + PAD)
        x += w + PAD
        shelf = max(shelf, h)
    return place if y + shelf + 2 * PAD <= 1.0 else None


lo, hi = 0.01, 10.0
for _ in range(60):
    mid = (lo + hi) / 2
    (lo, hi) = (mid, hi) if pack(mid) else (lo, mid)
scale, place = lo, pack(lo)
offset = {(charts[k][2], charts[k][3]): place[k] for k in place}

# ---------------------------------------------------------------- write OBJ
lines = ["# LAMPIN washing machine, generated by buat_mesin_cuci.py", "mtllib mesin-cuci.mtl"]
base = 1
for pi, p in enumerate(parts + [floor]):
    own = getattr(p, "own_uv", False)
    lines += [f"o {p.name}", f"g {p.name}", "usemtl " + ("lantai" if own else "lampin")]
    for (x, y, z) in p.v:
        lines.append(f"v {x:.6f} {y:.6f} {z:.6f}")
    for k, (u, v) in enumerate(p.t):
        if own:
            lines.append(f"vt {u:.6f} {v:.6f}")
        else:
            ox, oy = offset[(pi, p.chart[k])]
            lines.append(f"vt {ox + u * scale:.6f} {oy + v * scale:.6f}")
    for (x, y, z) in p.n:
        lines.append(f"vn {x:.6f} {y:.6f} {z:.6f}")
    for a, b, c in p.f:
        A, B, C = a + base, b + base, c + base
        lines.append(f"f {A}/{A}/{A} {B}/{B}/{B} {C}/{C}/{C}")
    base += len(p.v)
OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
OUT.with_suffix(".mtl").write_text("newmtl lampin\nKd 0.9 0.9 0.9\nnewmtl lantai\nKd 0.8 0.8 0.8\n", encoding="utf-8")
print(f"wrote {OUT.name}: {base - 1} vertices, uv scale {scale:.3f}")
