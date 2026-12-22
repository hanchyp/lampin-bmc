"""LAMPIN modern cloth diaper v2, fastened (worn shape) like a product photo.

Reference anatomy (one-size pocket diaper): front panel with a waist snap row and
3 rows of rise snaps, back panel with wings that wrap to the front and snap on,
hip snaps on the wings, gathered leg elastic, lining inside, QR heat-transfer tag
inside the back waist.  A folded insert lies next to it (--floor version only also
adds a floor disc).

Units metres, +Y up, front of the diaper faces +Z.
"""
import math
import sys
from pathlib import Path

FLOOR = "--floor" in sys.argv
OUT = Path(__file__).with_name("popok2-lantai.obj" if FLOOR else "popok2.obj")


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


def add(a, b): return tuple(x + y for x, y in zip(a, b))
def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def mul(a, s): return tuple(x * s for x in a)
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def norm(a):
    l = math.sqrt(dot(a, a)) or 1.0
    return tuple(x / l for x in a)
def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)
def lerp(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))


def tri_out(part, a, b, c, want):
    n = cross(sub(part.v[b], part.v[a]), sub(part.v[c], part.v[a]))
    part.f.append((a, b, c) if dot(n, want) >= 0 else (a, c, b))


def finish(part):
    acc = [(0.0, 0.0, 0.0)] * len(part.v)
    for a, b, c in part.f:
        n = cross(sub(part.v[b], part.v[a]), sub(part.v[c], part.v[a]))
        for k in (a, b, c):
            acc[k] = add(acc[k], n)
    part.n = [norm(n) if dot(n, n) > 1e-20 else (0.0, 1.0, 0.0) for n in acc]


# ------------------------------------------------------------------ diaper surface
R = 0.072            # crotch radius (half front-back depth)
HF, HB = 0.115, 0.135  # straight heights of front / back panel above the crotch curve
LT = HF + math.pi * R + HB
PC = HF + math.pi * R / 2          # crotch centre along the path
A_X, B_Z, RHO = 0.118, R, 0.104     # waist ellipse and arc->angle radius
LIFT = 0.006                       # whole diaper sits on the floor
T = 0.0045                         # fabric thickness


def half_width(p):
    if p < PC:
        d, end = (PC - p) / PC, 0.106
    else:
        d, end = (p - PC) / (LT - PC), 0.128
    w = 0.058 + (end - 0.058) * d ** 1.7
    if p > LT - 0.085:                                   # wings near the back waist
        w += 0.14 * smooth((p - (LT - 0.085)) / 0.03) * (1 - 0.3 * smooth((p - (LT - 0.02)) / 0.02))
    w *= 1 - 0.06 * smooth((p - (LT - 0.01)) / 0.01) - 0.06 * smooth((0.01 - p) / 0.01)
    return w


def path(p):
    """Centre line of the U: returns (y, z, side) with side +1 front, -1 back, 0 crotch."""
    if p < HF:
        return R + HF - p, R, 1
    if p > HF + math.pi * R:
        return R + (p - HF - math.pi * R), -R, -1
    th = (p - HF) / R
    return R - R * math.sin(th), R * math.cos(th), 0


def surface(p, t, scale=1.0):
    """Outer surface point at path p, across-fraction t in [-1, 1]."""
    y, z, side = path(p)
    s = t * half_width(p)
    flat = (s, y, z)
    if side == 0:
        pos = flat
    else:
        dist = (HF - p) if side == 1 else (p - HF - math.pi * R)
        k = smooth(dist / 0.06)
        phi = s / RHO
        r = scale * (1.0 if side == 1 else 1.07)
        wrap = (r * A_X * math.sin(phi), y, side * r * B_Z * math.cos(phi))
        pos = lerp(flat, wrap, k)
    # gathered leg elastic: small ripples near the leg edges around the crotch
    leg = smooth((abs(t) - 0.78) / 0.22) * math.exp(-((p - PC) / 0.11) ** 2)
    if leg > 0:
        out = norm(sub(pos, (0, max(pos[1], R), 0)))
        pos = add(pos, mul(out, -0.010 * leg + 0.0022 * leg * math.sin(p * 2 * math.pi / 0.017)))
    return (pos[0], pos[1] + LIFT, pos[2])


def outward(pos):
    y = pos[1] - LIFT
    c = (0, max(y, R) + LIFT, 0)
    return norm(sub(pos, c))


NU, NV = 150, 44
out_p, in_p, rim_p = Part("luar"), Part("dalam"), Part("tepi")
WMAX = max(half_width(LT * i / 400) for i in range(401))
ch_out = out_p.add_chart(2 * WMAX, LT)
ch_in = in_p.add_chart(2 * WMAX, LT)
ch_rim = rim_p.add_chart(2 * WMAX, LT)

P = [[surface(LT * i / NU, -1 + 2 * j / NV) for j in range(NV + 1)] for i in range(NU + 1)]


def normal_at(i, j):
    i0, i1 = max(i - 1, 0), min(i + 1, NU)
    j0, j1 = max(j - 1, 0), min(j + 1, NV)
    n = norm(cross(sub(P[i1][j], P[i0][j]), sub(P[i][j1], P[i][j0])))
    return n if dot(n, outward(P[i][j])) >= 0 else mul(n, -1)


N = [[normal_at(i, j) for j in range(NV + 1)] for i in range(NU + 1)]
INNER = [[sub(P[i][j], mul(N[i][j], T)) for j in range(NV + 1)] for i in range(NU + 1)]


def uv(i, j):
    return ((-1 + 2 * j / NV) * half_width(LT * i / NU) + WMAX, LT * i / NU)


go = [[out_p.vert(P[i][j], uv(i, j), ch_out) for j in range(NV + 1)] for i in range(NU + 1)]
gi = [[in_p.vert(INNER[i][j], uv(i, j), ch_in) for j in range(NV + 1)] for i in range(NU + 1)]
for i in range(NU):
    for j in range(NV):
        w = N[i][j]
        tri_out(out_p, go[i][j], go[i+1][j], go[i+1][j+1], w); tri_out(out_p, go[i][j], go[i+1][j+1], go[i][j+1], w)
        wi = mul(w, -1)
        tri_out(in_p, gi[i][j], gi[i+1][j], gi[i+1][j+1], wi); tri_out(in_p, gi[i][j], gi[i+1][j+1], gi[i][j+1], wi)


def rim(cells, side_dir):
    idx = [(rim_p.vert(P[i][j], uv(i, j), ch_rim), rim_p.vert(INNER[i][j], uv(i, j), ch_rim), (i, j)) for i, j in cells]
    for k in range(len(idx) - 1):
        o0, n0, (i, j) = idx[k]
        o1, n1, (i2, j2) = idx[k + 1]
        tang = sub(P[i2][j2], P[i][j])
        want = side_dir(i, j, tang)
        tri_out(rim_p, o0, n0, n1, want); tri_out(rim_p, o0, n1, o1, want)


rim([(i, 0) for i in range(NU + 1)], lambda i, j, tg: norm(cross(tg, N[i][j])) if True else None)
rim([(i, NV) for i in range(NU + 1)], lambda i, j, tg: norm(cross(N[i][j], tg)))
rim([(0, j) for j in range(NV + 1)], lambda i, j, tg: norm(cross(N[i][j], tg)))
rim([(NU, j) for j in range(NV + 1)], lambda i, j, tg: norm(cross(tg, N[i][j])))


# ------------------------------------------------------------------ snaps (oriented)
def frame(n):
    a = (0, 1, 0) if abs(n[1]) < 0.9 else (1, 0, 0)
    u = norm(cross(a, n))
    return u, cross(n, u)


def snap(part, centre, n, r=0.0062, h=0.0042, nt=20):
    u, v = frame(n)
    side = part.add_chart(2 * math.pi * r, h)
    cap = part.add_chart(2 * r, 2 * r)
    lo, hi, ring = [], [], []
    top = add(centre, mul(n, h))
    for k in range(nt):
        a = 2 * math.pi * k / nt
        d = add(mul(u, math.cos(a) * r), mul(v, math.sin(a) * r))
        lo.append(part.vert(add(centre, d), (k / nt * 2 * math.pi * r, 0), side))
        hi.append(part.vert(add(top, d), (k / nt * 2 * math.pi * r, h), side))
        ring.append(part.vert(add(top, mul(d, 0.92)), (r + r * math.cos(a), r + r * math.sin(a)), cap))
    for k in range(nt):
        m = (k + 1) % nt
        a = 2 * math.pi * (k + 0.5) / nt
        w = add(mul(u, math.cos(a)), mul(v, math.sin(a)))
        tri_out(part, lo[k], lo[m], hi[m], w); tri_out(part, lo[k], hi[m], hi[k], w)
        tri_out(part, hi[k], hi[m], ring[m], n); tri_out(part, hi[k], ring[m], ring[k], n)
    c = part.vert(add(top, mul(n, h * 0.35)), (r, r), cap)
    for k in range(nt):
        tri_out(part, c, ring[k], ring[(k + 1) % nt], n)


def on_surface(p, t, lift=0.0):
    i = min(NU, max(0, round(p / LT * NU)))
    pos = surface(p, t)
    n = N[i][min(NV, max(0, round((t + 1) / 2 * NV)))]
    return add(pos, mul(n, lift)), n


snaps = Part("kancing")
# front waist row + 3 rise rows (two columns)
for t in (-0.62, -0.40, -0.19, 0.19, 0.40, 0.62):
    pos, n = on_surface(0.018, t); snap(snaps, pos, n)
for p in (0.045, 0.068, 0.091):
    for t in (-0.30, 0.30):
        pos, n = on_surface(p, t); snap(snaps, pos, n, r=0.0055)
# wing snaps: two per wing (waist + hip)
for p in (LT - 0.018, LT - 0.045):
    for t in (-0.95, 0.95):
        pos, n = on_surface(p, t); snap(snaps, pos, n, r=0.0068)


# ------------------------------------------------------------------ folded insert
def rounded_slab(part, c, hx, hy, hz, r, n=14):
    """Rounded box (pillow) by projecting a cube grid onto a rounded box."""
    inner = (hx - r, hy - r, hz - r)
    faces = [((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((-1, 0, 0), (0, 0, 1), (0, 1, 0)),
             ((0, 1, 0), (0, 0, 1), (1, 0, 0)), ((0, -1, 0), (1, 0, 0), (0, 0, 1)),
             ((0, 0, 1), (1, 0, 0), (0, 1, 0)), ((0, 0, -1), (0, 1, 0), (1, 0, 0))]
    h = (hx, hy, hz)
    for fn, fa, fb in faces:
        ha, hb = abs(dot(fa, h)), abs(dot(fb, h))
        hn = abs(dot(fn, h))
        ch = part.add_chart(2 * ha, 2 * hb)
        idx = [[0] * (n + 1) for _ in range(n + 1)]
        for i in range(n + 1):
            for j in range(n + 1):
                s, t = -1 + 2 * i / n, -1 + 2 * j / n
                q = add(add(mul(fn, hn), mul(fa, s * ha)), mul(fb, t * hb))
                cl = tuple(max(-inner[k], min(inner[k], q[k])) for k in range(3))
                d = sub(q, cl)
                nn = norm(d) if dot(d, d) > 1e-18 else fn
                p = add(c, add(cl, mul(nn, r)))
                # pillow: bulge the top a little
                if fn == (0, 1, 0):
                    p = add(p, (0, 0.006 * (1 - s * s) * (1 - t * t), 0))
                idx[i][j] = part.vert(p, ((s + 1) * ha, (t + 1) * hb), ch)
        for i in range(n):
            for j in range(n):
                a, b, cc, d = idx[i][j], idx[i + 1][j], idx[i + 1][j + 1], idx[i][j + 1]
                tri_out(part, a, b, cc, fn); tri_out(part, a, cc, d, fn)


insert = Part("insert")
INS_C = (0.215, 0.0095, 0.035)
rounded_slab(insert, INS_C, 0.062, 0.0095, 0.115, 0.008)

parts = [out_p, in_p, rim_p, snaps, insert]
floor = None
if FLOOR:
    floor = Part("lantai")
    ch = floor.add_chart(1, 1)
    nt, rings, rad = 96, 10, 12.0
    ctr = floor.vert((0, 0, 0), (0.5, 0.5), ch)
    grid = [[floor.vert((rad * k / rings * math.cos(2 * math.pi * i / nt), 0, -rad * k / rings * math.sin(2 * math.pi * i / nt)),
                        (0.5 + 0.5 * k / rings * math.cos(2 * math.pi * i / nt), 0.5 + 0.5 * k / rings * math.sin(2 * math.pi * i / nt)), ch)
             for i in range(nt)] for k in range(1, rings + 1)]
    for i in range(nt):
        tri_out(floor, ctr, grid[0][i], grid[0][(i + 1) % nt], (0, 1, 0))
    for k in range(rings - 1):
        for i in range(nt):
            a, b, c2, d = grid[k][i], grid[k + 1][i], grid[k + 1][(i + 1) % nt], grid[k][(i + 1) % nt]
            tri_out(floor, a, b, c2, (0, 1, 0)); tri_out(floor, a, c2, d, (0, 1, 0))
for p in parts + ([floor] if floor else []):
    finish(p)

# ------------------------------------------------------------------ UV packing + write
charts = [(w, h, pi, ci) for pi, p in enumerate(parts) for ci, (w, h) in enumerate(p.charts)]
PAD = 0.004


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

lines = ["# LAMPIN cloth diaper v2, generated by buat_popok_v2.py", f"mtllib {OUT.stem}.mtl"]
bi = 1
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
        A, B, C = a + bi, b + bi, c + bi
        lines.append(f"f {A}/{A}/{A} {B}/{B}/{B} {C}/{C}/{C}")
    bi += len(p.v)
OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
OUT.with_suffix(".mtl").write_text("newmtl lampin\nKd 0.9 0.9 0.9\n" + ("newmtl lantai\nKd 0.8 0.8 0.8\n" if FLOOR else ""), encoding="utf-8")
qr_y = R + HB * 0.72 + LIFT
print(f"wrote {OUT.name}: {bi - 1} verts, uv scale {scale:.2f}, LT={LT:.3f}, outer uv chart {2*WMAX:.3f}x{LT:.3f} m, "
      f"QR tag at y={qr_y:.3f} z={-R + T + 0.0005:.4f}")
