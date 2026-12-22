"""Generate a LAMPIN modern cloth diaper (cover + insert + snaps + QR tag) as an OBJ.

Output: popok.obj (+ popok.mtl).  Pass --floor to also add a floor disc (own material)
for studio renders; the web version is written without it.
Units are metres, +Y up, diaper lies open on the XZ plane, back waist toward +Z.
"""
import math
import sys
from pathlib import Path

FLOOR = "--floor" in sys.argv
OUT = Path(__file__).with_name("popok-lantai.obj" if FLOOR else "popok.obj")
L_HALF = 0.17


class Part:
    def __init__(self, name):
        self.name = name
        self.v, self.n, self.t, self.f, self.chart, self.charts = [], [], [], [], [], []

    def add_chart(self, w, h):
        self.charts.append((max(w, 1e-4), max(h, 1e-4)))
        return len(self.charts) - 1

    def vert(self, p, uv, ch):
        self.v.append(p); self.t.append(uv); self.chart.append(ch)
        return len(self.v) - 1


def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def tri_out(part, a, b, c, want):
    n = cross(sub(part.v[b], part.v[a]), sub(part.v[c], part.v[a]))
    part.f.append((a, b, c) if dot(n, want) >= 0 else (a, c, b))


def finish(part):
    acc = [(0.0, 0.0, 0.0)] * len(part.v)
    for a, b, c in part.f:
        n = cross(sub(part.v[b], part.v[a]), sub(part.v[c], part.v[a]))
        for k in (a, b, c):
            acc[k] = tuple(x + y for x, y in zip(acc[k], n))
    part.n = []
    for n in acc:
        l = math.sqrt(dot(n, n))
        part.n.append(tuple(x / l for x in n) if l > 1e-12 else (0.0, 1.0, 0.0))


# ------------------------------------------------------------------ shapes
def cover_hw(u):
    a = abs(u)
    end = 0.100 if u < 0 else 0.112
    w = 0.052 + (end - 0.052) * a ** 2.2
    if u > 0.5:
        w += 0.045 * smooth((u - 0.5) / 0.4)
    return w * (1 - 0.22 * smooth((a - 0.9) / 0.1))


def base(x, z):
    return 0.004 + 0.042 * (x / 0.12) ** 2 + 0.022 * (z / L_HALF) ** 2


COVER_T = 0.005


def shell(top, side, bot, z0, z1, hwfn, ybot, ytop, nu=44, nv=22):
    """Closed thin shell over a [z0,z1] outline. `top`, `side`, `bot` are Parts (bot may be None)."""
    zc, hz = (z0 + z1) / 2, (z1 - z0) / 2
    maxhw = max(hwfn(-1 + 2 * i / 200) for i in range(201))
    charts = {}

    def chart_for(p):
        if id(p) not in charts:
            charts[id(p)] = p.add_chart(2 * maxhw, 2 * hz)
        return charts[id(p)]

    def pos(i, j, fy):
        u, t = -1 + 2 * i / nu, -1 + 2 * j / nv
        x, z = t * hwfn(u), zc + u * hz
        return (x, fy(x, z, t, u), z)

    def uv(p):
        return (p[0] + maxhw, p[2] - (zc - hz))

    grid_top = [[None] * (nv + 1) for _ in range(nu + 1)]
    grid_bot = [[None] * (nv + 1) for _ in range(nu + 1)]
    for i in range(nu + 1):
        for j in range(nv + 1):
            pt = pos(i, j, ytop)
            grid_top[i][j] = top.vert(pt, uv(pt), chart_for(top))
            if bot is not None:
                pb = pos(i, j, ybot)
                grid_bot[i][j] = bot.vert(pb, uv(pb), chart_for(bot))
    up, down = (0, 1, 0), (0, -1, 0)
    for i in range(nu):
        for j in range(nv):
            a, b, c, d = (grid_top[i][j], grid_top[i + 1][j], grid_top[i + 1][j + 1], grid_top[i][j + 1])
            tri_out(top, a, b, c, up); tri_out(top, a, c, d, up)
            if bot is not None:
                a, b, c, d = (grid_bot[i][j], grid_bot[i + 1][j], grid_bot[i + 1][j + 1], grid_bot[i][j + 1])
                tri_out(bot, a, b, c, down); tri_out(bot, a, c, d, down)
    # rim: its own vertices (hard edge) on `side`
    sc = chart_for(side)

    def rim(ring, want_fn):
        idx = []
        for (i, j) in ring:
            pt, pb = pos(i, j, ytop), pos(i, j, ybot)
            idx.append((side.vert(pt, uv(pt), sc), side.vert(pb, uv(pb), sc), (i, j)))
        for k in range(len(idx) - 1):
            t0, b0, (i0, j0) = idx[k]
            t1, b1, _ = idx[k + 1]
            want = want_fn(i0, j0)
            tri_out(side, t0, b0, b1, want); tri_out(side, t0, b1, t1, want)

    rim([(i, 0) for i in range(nu + 1)], lambda i, j: (-1, 0, 0))
    rim([(i, nv) for i in range(nu + 1)], lambda i, j: (1, 0, 0))
    rim([(0, j) for j in range(nv + 1)], lambda i, j: (0, 0, -1))
    rim([(nu, j) for j in range(nv + 1)], lambda i, j: (0, 0, 1))


def cylinder_y(part, c, r, y0, y1, nt=24):
    side = part.add_chart(2 * math.pi * r, y1 - y0)
    cap = part.add_chart(2 * r, 2 * r)
    lo, hi = [], []
    for i in range(nt):
        th = 2 * math.pi * i / nt
        x, z = c[0] + r * math.cos(th), c[1] + r * math.sin(th)
        lo.append(part.vert((x, y0, z), (i / nt * 2 * math.pi * r, 0), side))
        hi.append(part.vert((x, y1, z), (i / nt * 2 * math.pi * r, y1 - y0), side))
    for i in range(nt):
        j = (i + 1) % nt
        th = 2 * math.pi * (i + 0.5) / nt
        w = (math.cos(th), 0, math.sin(th))
        tri_out(part, lo[i], lo[j], hi[j], w); tri_out(part, lo[i], hi[j], hi[i], w)
    ctr = part.vert((c[0], y1, c[1]), (r, r), cap)
    ring = [part.vert((c[0] + r * math.cos(2 * math.pi * i / nt), y1, c[1] + r * math.sin(2 * math.pi * i / nt)),
                      (r + r * math.cos(2 * math.pi * i / nt), r + r * math.sin(2 * math.pi * i / nt)), cap)
            for i in range(nt)]
    for i in range(nt):
        tri_out(part, ctr, ring[i], ring[(i + 1) % nt], (0, 1, 0))


def disc_y(part, r, y, nt=96, rings=10):
    ch = part.add_chart(1, 1)
    ctr = part.vert((0, y, 0), (0.5, 0.5), ch)
    grid = []
    for k in range(1, rings + 1):
        rr = r * k / rings
        grid.append([part.vert((rr * math.cos(2 * math.pi * i / nt), y, -rr * math.sin(2 * math.pi * i / nt)),
                               (0.5 + 0.5 * rr / r * math.cos(2 * math.pi * i / nt),
                                0.5 + 0.5 * rr / r * math.sin(2 * math.pi * i / nt)), ch) for i in range(nt)])
    for i in range(nt):
        tri_out(part, ctr, grid[0][i], grid[0][(i + 1) % nt], (0, 1, 0))
    for k in range(rings - 1):
        for i in range(nt):
            a, b = grid[k][i], grid[k + 1][i]
            c, d = grid[k + 1][(i + 1) % nt], grid[k][(i + 1) % nt]
            tri_out(part, a, b, c, (0, 1, 0)); tri_out(part, a, c, d, (0, 1, 0))


# ------------------------------------------------------------------ build
cover_in, cover_out = Part("cover_in"), Part("cover_out")
shell(cover_in, cover_out, cover_out, -L_HALF, L_HALF, cover_hw,
      lambda x, z, t, u: base(x, z),
      lambda x, z, t, u: base(x, z) + COVER_T)

insert = Part("insert")
Z0, Z1 = -0.125, 0.115


def insert_hw(u):
    return (0.044 + 0.022 * abs(u) ** 2.5) * (1 - 0.25 * smooth((abs(u) - 0.85) / 0.15))


shell(insert, insert, None, Z0, Z1, insert_hw,
      lambda x, z, t, u: base(x, z) + COVER_T + 0.0012,
      lambda x, z, t, u: base(x, z) + COVER_T + 0.0012 + 0.0008
      + 0.012 * (1 - abs(t) ** 2.5) * (1 - abs(u) ** 3),
      nu=40, nv=20)

LABEL_Z, LABEL_HZ, LABEL_HX = 0.147, 0.021, 0.021
label = Part("label")
shell(label, label, None, LABEL_Z - LABEL_HZ, LABEL_Z + LABEL_HZ, lambda u: LABEL_HX,
      lambda x, z, t, u: base(x, z) + COVER_T + 0.0004,
      lambda x, z, t, u: base(x, z) + COVER_T + 0.0021, nu=10, nv=10)
LABEL_TOP_Y = base(0, LABEL_Z) + COVER_T + 0.0021

snaps = Part("snaps")
for u in (0.74, 0.88):                       # wing snaps (both wings)
    z = u * L_HALF
    for s in (-1, 1):
        x = s * (cover_hw(u) - 0.018)
        cylinder_y(snaps, (x, z), 0.0075, base(x, z) + COVER_T, base(x, z) + COVER_T + 0.0055)
for x in (-0.036, 0.0, 0.036):               # landing row on the front waist
    z = -0.146
    cylinder_y(snaps, (x, z), 0.0065, base(x, z) + COVER_T, base(x, z) + COVER_T + 0.0045)

parts = [cover_in, cover_out, insert, label, snaps]
floor = None
if FLOOR:
    floor = Part("lantai")
    disc_y(floor, 12.0, 0.0)
for p in parts + ([floor] if floor else []):
    finish(p)

# ------------------------------------------------------------------ UV packing
charts = [(w, h, pi, ci) for pi, p in enumerate(parts) for ci, (w, h) in enumerate(p.charts)]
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


lo, hi = 0.01, 40.0
for _ in range(60):
    mid = (lo + hi) / 2
    (lo, hi) = (mid, hi) if pack(mid) else (lo, mid)
scale, place = lo, pack(lo)
offset = {(charts[k][2], charts[k][3]): place[k] for k in place}

# ------------------------------------------------------------------ write
lines = ["# LAMPIN cloth diaper, generated by buat_popok.py", f"mtllib {OUT.stem}.mtl"]
base_i = 1
for pi, p in enumerate(parts + ([floor] if floor else [])):
    own = floor is not None and p is floor
    lines += [f"o {p.name}", f"g {p.name}", "usemtl " + ("lantai" if own else "lampin")]
    lines += [f"v {x:.6f} {y:.6f} {z:.6f}" for x, y, z in p.v]
    for k, (u, v) in enumerate(p.t):
        if own:
            lines.append(f"vt {u:.6f} {v:.6f}")
        else:
            ox, oy = offset[(pi, p.chart[k])]
            lines.append(f"vt {ox + u * scale:.6f} {oy + v * scale:.6f}")
    lines += [f"vn {x:.6f} {y:.6f} {z:.6f}" for x, y, z in p.n]
    for a, b, c in p.f:
        A, B, C = a + base_i, b + base_i, c + base_i
        lines.append(f"f {A}/{A}/{A} {B}/{B}/{B} {C}/{C}/{C}")
    base_i += len(p.v)
OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
mtl = "newmtl lampin\nKd 0.9 0.9 0.9\n" + ("newmtl lantai\nKd 0.8 0.8 0.8\n" if FLOOR else "")
OUT.with_suffix(".mtl").write_text(mtl, encoding="utf-8")
print(f"wrote {OUT.name}: {base_i - 1} vertices, uv scale {scale:.2f}, label top y={LABEL_TOP_Y:.4f}")
