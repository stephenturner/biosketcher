import json, os, sys
ICONS = []
SW = 3.5
def st(c, w=SW):
    return f' stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def _s(s, sw):
    return st(s, sw) if s else ''
def R(x,y,w,h,f,s=None,rx=0,sw=SW,ex=''):
    r = f' rx="{rx}"' if rx else ''
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}"{r} fill="{f}"{_s(s,sw)}{ex}/>'
def C(cx,cy,r,f,s=None,sw=SW,ex=''):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{f}"{_s(s,sw)}{ex}/>'
def E(cx,cy,rx,ry,f,s=None,sw=SW,ex=''):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{f}"{_s(s,sw)}{ex}/>'
def P(d,f,s=None,sw=SW,ex=''):
    return f'<path d="{d}" fill="{f}"{_s(s,sw)}{ex}/>'
def L(x1,y1,x2,y2,s,sw=SW,ex=''):
    return f'<path d="M{x1} {y1} L{x2} {y2}" fill="none"{st(s,sw)}{ex}/>'
def PL(pts,f,s=None,sw=SW):
    return f'<polygon points="{pts}" fill="{f}"{_s(s,sw)}/>'
def G(body, tr=None):
    t = f' transform="{tr}"' if tr else ''
    return f'<g{t}>{body}</g>'
def HL(shape_fn, *a, op=0.35, **k):
    return shape_fn(*a, '#ffffff', None, ex=f' fill-opacity="{op}"', **k)
def hlP(d, op=0.35): return P(d,'#ffffff',ex=f' fill-opacity="{op}"')
def hlR(x,y,w,h,rx=0,op=0.35): return R(x,y,w,h,'#ffffff',rx=rx,ex=f' fill-opacity="{op}"')
def hlE(cx,cy,rx,ry,op=0.35): return E(cx,cy,rx,ry,'#ffffff',ex=f' fill-opacity="{op}"')
def sh(d, c, op=0.25): return P(d, c, ex=f' fill-opacity="{op}"')
# palette
GL, GLO, LIQ, PINK, PINKO, YEL, YELO = '#e3f1fb', '#6d9fc4', '#7fb8e6', '#f29bb5', '#c4657f', '#f7d26b', '#b8952c'
INS, INSO, ACC, ACCO, SCR = '#e9edf2', '#6b7785', '#4f86c6', '#2f5f96', '#2f3e4e'
BLUE, RED, GREEN, GOLD, PURP = '#4f86c6', '#e0726b', '#7cc27a', '#f2c14e', '#9b7fd1'
REDO, GREENO, GOLDO, PURPO = '#a8463f', '#3f8a3c', '#b08622', '#6a4fa3'
def icon(cat, slug, name, tags, body):
    ICONS.append(dict(file=f'{cat}/{slug}.svg', name=name, category=cat, tags=tags, body=body))
def save(stage):
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stage', stage + '.json'), 'w') as f:
        json.dump(ICONS, f)
    print(stage, len(ICONS))
def U(shapes, f, s, sw=SW):
    """Union look: stroked outlines (2x width) under fills. shapes: list of (kind, args) built via lambda f,s,sw"""
    under = ''.join(fn(s, s, sw*2) for fn in shapes)
    over = ''.join(fn(f, None, sw) for fn in shapes)
    return under + over
def uP(d): return lambda f,s,sw: P(d,f,s,sw)
def uR(x,y,w,h,rx=0,tr=None):
    if tr: return lambda f,s,sw: G(R(x,y,w,h,f,s,rx,sw),tr)
    return lambda f,s,sw: R(x,y,w,h,f,s,rx,sw)
def uC(cx,cy,r): return lambda f,s,sw: C(cx,cy,r,f,s,sw)
def uE(cx,cy,rx,ry,tr=None):
    if tr: return lambda f,s,sw: G(E(cx,cy,rx,ry,f,s,sw),tr)
    return lambda f,s,sw: E(cx,cy,rx,ry,f,s,sw)
def uT(d, w):
    """tube limb for U(): stroked path"""
    def fn(f, s, sw):
        if s and f == s:  # under pass
            return P(d,'none',s,sw=w+sw)
        return P(d,'none',f,sw=w)
    return fn
