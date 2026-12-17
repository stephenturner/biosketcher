import math, random, os, json
OUT = '/home/user/biosketcher/library/original'
REG = []
SW = 3.5

def f(x):
    s = '%.1f' % x
    if s.endswith('.0'): s = s[:-2]
    if s == '-0': s = '0'
    return s

def pt(p): return f(p[0]) + ',' + f(p[1])

def save(cat, slug, name, tags, w, h, body):
    d = os.path.join(OUT, cat)
    os.makedirs(d, exist_ok=True)
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{f(w)}" height="{f(h)}" viewBox="0 0 {f(w)} {f(h)}">'
         f'<g stroke-linejoin="round" stroke-linecap="round">{body}</g></svg>\n')
    with open(os.path.join(d, slug + '.svg'), 'w') as fh:
        fh.write(s)
    REG[:] = [r for r in REG if r['file'] != f'{cat}/{slug}.svg']
    REG.append({'file': f'{cat}/{slug}.svg', 'name': name, 'category': cat, 'tags': tags})

def attrs(fill=None, stroke=None, sw=SW, extra=''):
    a = ''
    a += f' fill="{fill}"' if fill else ' fill="none"'
    if stroke:
        a += f' stroke="{stroke}" stroke-width="{f(sw)}"'
    if extra: a += ' ' + extra
    return a

def P(d, fill=None, stroke=None, sw=SW, extra=''):
    return f'<path d="{d}"{attrs(fill, stroke, sw, extra)}/>'

def C(cx, cy, r, fill=None, stroke=None, sw=SW, extra=''):
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}"{attrs(fill, stroke, sw, extra)}/>'

def E(cx, cy, rx, ry, fill=None, stroke=None, sw=SW, rot=0, extra=''):
    t = f' transform="rotate({f(rot)} {f(cx)} {f(cy)})"' if rot else ''
    return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}"{attrs(fill, stroke, sw, extra)}{t}/>'

def R(x, y, w, h, rx, fill=None, stroke=None, sw=SW, rot=0, extra=''):
    t = f' transform="rotate({f(rot)} {f(x+w/2)} {f(y+h/2)})"' if rot else ''
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}"{attrs(fill, stroke, sw, extra)}{t}/>'

def L(x1, y1, x2, y2, stroke, sw=SW, extra=''):
    return P(f'M{f(x1)},{f(y1)}L{f(x2)},{f(y2)}', None, stroke, sw, extra)

def poly(pts, closed=True):
    return 'M' + 'L'.join(pt(p) for p in pts) + ('Z' if closed else '')

def smooth_closed(pts, t=1.0):
    n = len(pts)
    d = 'M' + pt(pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i-1], pts[i], pts[(i+1) % n], pts[(i+2) % n]
        c1 = (p1[0] + (p2[0]-p0[0])/6*t, p1[1] + (p2[1]-p0[1])/6*t)
        c2 = (p2[0] - (p3[0]-p1[0])/6*t, p2[1] - (p3[1]-p1[1])/6*t)
        d += 'C' + pt(c1) + ' ' + pt(c2) + ' ' + pt(p2)
    return d + 'Z'

def smooth_open(pts, t=1.0):
    n = len(pts)
    d = 'M' + pt(pts[0])
    for i in range(n-1):
        p0 = pts[i-1] if i > 0 else pts[i]
        p1, p2 = pts[i], pts[i+1]
        p3 = pts[i+2] if i+2 < n else pts[i+1]
        c1 = (p1[0] + (p2[0]-p0[0])/6*t, p1[1] + (p2[1]-p0[1])/6*t)
        c2 = (p2[0] - (p3[0]-p1[0])/6*t, p2[1] - (p3[1]-p1[1])/6*t)
        d += 'C' + pt(c1) + ' ' + pt(c2) + ' ' + pt(p2)
    return d

def blob_pts(cx, cy, rx, ry, n=12, amp=0.06, seed=1, phase=0.0):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = phase + 2*math.pi*i/n
        k = 1 + rnd.uniform(-amp, amp)
        out.append((cx + rx*k*math.cos(a), cy + ry*k*math.sin(a)))
    return out

def blob(cx, cy, rx, ry, n=12, amp=0.06, seed=1, phase=0.0):
    return smooth_closed(blob_pts(cx, cy, rx, ry, n, amp, seed, phase))

def star_pts(cx, cy, r_out, r_in, n, seed=1, jitter=0.1, phase=0.0, steps_in=1):
    rnd = random.Random(seed)
    pts = []
    for i in range(n):
        a = phase + 2*math.pi*i/n
        ro = r_out * (1 + rnd.uniform(-jitter, jitter))
        pts.append((cx + ro*math.cos(a), cy + ro*math.sin(a)))
        for s in range(steps_in):
            b = a + 2*math.pi/n*(s+1)/(steps_in+1)
            ri = r_in*(1 + rnd.uniform(-jitter, jitter))
            pts.append((cx + ri*math.cos(b), cy + ri*math.sin(b)))
    return pts

def tube(d, w, fill, stroke, out=6, extra=''):
    return (P(d, None, stroke, w+out, extra) + P(d, None, fill, w, extra))

def hl(cx, cy, rx, ry, rot=0, op=0.35):
    return E(cx, cy, rx, ry, '#ffffff', None, rot=rot, extra=f'fill-opacity="{op}"')

def hlp(d, op=0.35):
    return P(d, '#ffffff', None, extra=f'fill-opacity="{op}"')

def rot(p, ang, c=(0, 0)):
    a = math.radians(ang)
    x, y = p[0]-c[0], p[1]-c[1]
    return (c[0] + x*math.cos(a) - y*math.sin(a), c[1] + x*math.sin(a) + y*math.cos(a))

def G(body, tr=''):
    return f'<g transform="{tr}">{body}</g>' if tr else f'<g>{body}</g>'

def arc_pts(cx, cy, r, a0, a1, n=24):
    return [(cx + r*math.cos(math.radians(a0 + (a1-a0)*i/n)), cy + r*math.sin(math.radians(a0 + (a1-a0)*i/n))) for i in range(n+1)]

def arc_d(cx, cy, r, a0, a1):
    x0, y0 = cx + r*math.cos(math.radians(a0)), cy + r*math.sin(math.radians(a0))
    x1, y1 = cx + r*math.cos(math.radians(a1)), cy + r*math.sin(math.radians(a1))
    large = 1 if abs(a1-a0) > 180 else 0
    sweep = 1 if a1 > a0 else 0
    return f'M{f(x0)},{f(y0)}A{f(r)},{f(r)} 0 {large} {sweep} {f(x1)},{f(y1)}'

def write_manifest(path):
    with open(path, 'w') as fh:
        json.dump(sorted(REG, key=lambda r: r['file']), fh, indent=1)

# palette
CYT, CYT_S = '#fbe3d1', '#d9946b'
NUC, NUC_S = '#c7b3e6', '#7d62a8'
MIT, MIT_S = '#f7b977', '#c9772f'
ER, ER_S = '#f4a6b8', '#c35d78'
GOL, GOL_S = '#9fd3c7', '#3f8f80'
BAC, BAC_S = '#a8d58b', '#5e9a44'
VIR, VIR_S, TIP = '#f29b9b', '#b94a4a', '#f7d26b'
D1, D2, BP1, BP2 = '#4f86c6', '#e0726b', '#f2c14e', '#7cc27a'
RNA = '#e58a2f'
PRO, PRO_S = '#8cc0e8', '#3d7cb8'
HC, LC = '#5b8fd6', '#9cc3f0'
IMM, IMM_S = '#b9dbf5', '#4a87b8'
NEU, NEU_S = '#f3c7e0', '#b35d91'
HEAD, TAIL = '#f6b26b', '#c9a27c'
RBC, RBC_S = '#e05a5a', '#a83232'
GRN, GRN_S = '#7cc27a', '#3f8a3c'

def circle_d(cx, cy, r):
    return f'M{f(cx-r)},{f(cy)}a{f(r)},{f(r)} 0 1 0 {f(2*r)},0a{f(r)},{f(r)} 0 1 0 {f(-2*r)},0Z'

def ellipse_d(cx, cy, rx, ry):
    return f'M{f(cx-rx)},{f(cy)}a{f(rx)},{f(ry)} 0 1 0 {f(2*rx)},0a{f(rx)},{f(ry)} 0 1 0 {f(-2*rx)},0Z'

def union(ds, fill, stroke, sw=SW):
    return ''.join(P(d, stroke, stroke, sw*2) for d in ds) + ''.join(P(d, fill) for d in ds)

def taper(points, w0, w1, smooth=True):
    n = len(points)
    # densify via catmull-rom sampling
    pts = []
    for i in range(n-1):
        p0 = points[i-1] if i > 0 else points[i]
        p1, p2 = points[i], points[i+1]
        p3 = points[i+2] if i+2 < n else points[i+1]
        for k in range(6):
            t = k/6
            t2, t3 = t*t, t*t*t
            x = 0.5*((2*p1[0]) + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3)
            y = 0.5*((2*p1[1]) + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)
            pts.append((x, y))
    pts.append(points[-1])
    m = len(pts)
    left, right = [], []
    for i in range(m):
        a = pts[max(i-1, 0)]; b = pts[min(i+1, m-1)]
        dx, dy = b[0]-a[0], b[1]-a[1]
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy/ln, dx/ln
        w = (w0 + (w1-w0)*i/(m-1))/2
        left.append((pts[i][0]+nx*w, pts[i][1]+ny*w))
        right.append((pts[i][0]-nx*w, pts[i][1]-ny*w))
    tip = pts[-1]
    a = pts[-2]
    dx, dy = tip[0]-a[0], tip[1]-a[1]; ln = math.hypot(dx, dy) or 1
    cap = (tip[0]+dx/ln*w1*0.5, tip[1]+dy/ln*w1*0.5)
    outline = left + [cap] + right[::-1]
    return 'M' + 'L'.join(pt(p) for p in outline) + 'Z'

def bilayer(x0, x1, ytop, h=30, r=5, gaps=()):
    s = R(x0, ytop, x1-x0, h, 0, '#f8ecdc', None)
    n = int((x1-x0)/(2*r+1))
    step = (x1-x0)/n
    for i in range(n+1):
        x = x0 + i*step
        if any(a <= x <= b for a, b in gaps): continue
        for y in (ytop, ytop+h):
            s += C(x, y, r, HEAD, '#cf8a3e', 1.5)
    for i in range(n):
        x = x0 + (i+0.5)*step
        if any(a <= x <= b for a, b in gaps): continue
        s += L(x - step*0.25, ytop + r + 2, x - step*0.25, ytop + h - r - 2, TAIL, 1.4)
        s += L(x + step*0.25, ytop + r + 2, x + step*0.25, ytop + h - r - 2, TAIL, 1.4)
    return s

def bean_pts(cx, cy, rx, ry, dent=0.45, n=28, rotdeg=0):
    pts = []
    for i in range(n):
        t = 2*math.pi*i/n
        x = rx*math.cos(t); y = ry*math.sin(t)
        if math.sin(t) < 0:
            y += dent*ry*math.exp(-(math.cos(t)**2)/0.12)*(-math.sin(t))
        p = rot((x, y), rotdeg)
        pts.append((cx + p[0], cy + p[1]))
    return pts
