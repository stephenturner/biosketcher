from lib import *
from cells import mito
CAT = 'Organelles'

def nucleus_icon():
    s = C(100, 100, 86, NUC, NUC_S, 4)
    s += C(100, 100, 79, None, '#9d85c9', 1.6)
    rnd = random.Random(3)
    for i, a in enumerate(range(10, 370, 32)):
        rr = rnd.uniform(-8, 8)
        b = math.radians(a + rr)
        x, y = 100 + 70*math.cos(b), 100 + 70*math.sin(b)
        s += P(blob(x, y, 9, 6, 6, 0.2, i), '#ae98d6', None, extra=f'transform="rotate({f(a+rr)} {f(x)} {f(y)})"')
    for a in range(0, 360, 30):
        x, y = 100 + 82.5*math.cos(math.radians(a)), 100 + 82.5*math.sin(math.radians(a))
        s += place_rect(x, y, a)
    s += C(114, 106, 26, '#8f75bf', NUC_S, 3)
    s += C(108, 100, 6, '#b39ddb') + C(122, 112, 4.5, '#b39ddb')
    s += hl(66, 58, 24, 10, -38, 0.4)
    save(CAT, 'nucleus', 'Nucleus', ['nuclear envelope', 'nuclear pore', 'chromatin', 'nucleolus', 'nuclear'], 200, 200, s)

def place_rect(x, y, a):
    return f'<g transform="translate({f(x)} {f(y)}) rotate({f(a)})">' + R(-4, -5.5, 8, 11, 3, '#e9e0f7', NUC_S, 1.6) + '</g>'

def nucleolus():
    s = P(blob(100, 100, 82, 74, 11, 0.08, 14), '#9d85c9', NUC_S, 4)
    rnd = random.Random(2)
    for i in range(70):
        a = rnd.uniform(0, 2*math.pi); d = math.sqrt(rnd.uniform(0, 1))*66
        s += C(100 + d*math.cos(a), 100 + d*0.9*math.sin(a), rnd.uniform(1.8, 3), '#7a62a8')
    for (x, y, r) in [(76, 84, 14), (122, 80, 12), (110, 124, 15), (72, 126, 10)]:
        s += C(x, y, r + 5, '#b7a2df', None) + C(x, y, r, '#e3d9f4', '#7d62a8', 2)
    s += hl(68, 50, 20, 8, -35, 0.35)
    save(CAT, 'nucleolus', 'Nucleolus', ['rRNA synthesis', 'ribosome biogenesis', 'fibrillar center', 'nuclear body'], 200, 200, s)

def mitochondrion():
    cx, cy, rx, ry = 120, 70, 100, 47
    s = E(cx, cy, 111, 59, MIT, MIT_S, 4)
    s += E(cx, cy, rx, ry, '#fdd9a9', MIT_S, 2.5)
    dark, light = '', ''
    for i, x in enumerate(range(44, 200, 19)):
        t = (x - cx)/rx
        yb = ry*math.sqrt(max(0, 1 - t*t))
        top = i % 2 == 0
        y0 = cy - yb if top else cy + yb
        y1 = cy + 10 if top else cy - 10
        if abs(t) > 0.8: y1 = cy + (4 if top else -4)
        wob = 5 if top else -5
        d0 = f'M{f(x)},{f(y0)}Q{f(x + wob)},{f((y0 + y1)/2)} {f(x)},{f(y1)}'
        yo = y0 - 4 if top else y0 + 4
        d1 = f'M{f(x)},{f(yo)}L{f(x)},{f(y0)}Q{f(x + wob)},{f((y0 + y1)/2)} {f(x)},{f(y1)}'
        dark += P(d0, None, MIT_S, 12)
        light += P(d1, None, MIT, 7)
    s += dark + light
    s += hl(76, 22, 30, 5, -6, 0.4)
    save(CAT, 'mitochondrion', 'Mitochondrion', ['mitochondria', 'cristae', 'powerhouse', 'oxidative phosphorylation', 'ATP', 'organelle'], 240, 140, s)

def rough_er():
    s = ''
    for k, y0 in enumerate((34, 64, 94, 124)):
        pts = [(x, y0 + 6*math.sin(x/17 + k*0.9)) for x in range(24 + k*4, 181 - k*3, 6)]
        d = smooth_open(pts)
        s += tube(d, 11, ER, ER_S, 6)
        for i, (x, y) in enumerate(pts[1:-1]):
            if i % 1 == 0:
                s += C(x, y - 11, 2.8, '#5a6fb0') + C(x + 3, y + 11, 2.8, '#5a6fb0')
    save(CAT, 'rough-er', 'Rough endoplasmic reticulum', ['RER', 'rough ER', 'endoplasmic reticulum', 'ribosomes', 'cisternae', 'protein synthesis'], 200, 160, s)

def smooth_er():
    paths = ['M20,50C50,30 70,70 100,52S150,30 180,48', 'M30,110C60,90 80,130 110,112S160,96 182,116',
             'M60,44C62,70 50,90 64,104', 'M128,46C140,70 126,90 140,108', 'M100,52C96,74 110,94 100,114',
             'M22,80C40,74 50,92 60,96', 'M150,78C164,72 172,86 186,80', 'M70,140C80,124 100,130 110,112']
    s = ''.join(P(d, None, ER_S, 15) for d in paths) + ''.join(P(d, None, ER, 9) for d in paths)
    s += hlp('M0,0', 0)
    save(CAT, 'smooth-er', 'Smooth endoplasmic reticulum', ['SER', 'smooth ER', 'endoplasmic reticulum', 'lipid synthesis', 'tubular network'], 200, 160, s)

def golgi_icon():
    dark, light = '', ''
    ends = []
    for k, R0 in enumerate((150, 136, 122, 108, 94)):
        half = 26 + k*2.2
        d = arc_d(100, 214, R0, -90 - half, -90 + half)
        dark += P(d, None, GOL_S, 16)
        light += P(d, None, GOL, 10)
        for a in (-90 - half, -90 + half):
            x, y = 100 + R0*math.cos(math.radians(a)), 214 + R0*math.sin(math.radians(a))
            dark += C(x, y, 9.5, GOL_S); light += C(x, y, 6.5, GOL)
            ends.append((x, y, a))
    s = dark + light
    for (x, y, r) in [(22, 98, 7), (178, 98, 7), (30, 130, 5.5), (172, 128, 5.5), (100, 44, 6), (64, 36, 5)]:
        s += C(x, y, r, GOL, GOL_S, 2.5)
    s += hl(76, 70, 14, 2.5, -14, 0.5)
    save(CAT, 'golgi-apparatus', 'Golgi apparatus', ['Golgi', 'Golgi body', 'cisternae', 'secretory pathway', 'trans-Golgi', 'glycosylation'], 200, 160, s)

def sprinkle(cx, cy, R0, n, seed, fill, r0, r1, stroke=None, sw=1.2):
    rnd = random.Random(seed); s = ''
    for i in range(n):
        a = rnd.uniform(0, 2*math.pi); d = math.sqrt(rnd.uniform(0, 1))*R0
        s += C(cx + d*math.cos(a), cy + d*math.sin(a), rnd.uniform(r0, r1), fill, stroke, sw)
    return s

def lysosome():
    s = C(100, 100, 76, '#e7b3d9', '#a85590', 4)
    s += C(100, 100, 69, None, '#cf8ab9', 1.5)
    s += sprinkle(100, 100, 56, 26, 5, '#c26fa8', 2.5, 5)
    s += P(blob(112, 110, 18, 14, 7, 0.25, 2), '#d590c0', '#a85590', 2)
    s += hl(70, 64, 22, 9, -38, 0.45)
    save(CAT, 'lysosome', 'Lysosome', ['degradation', 'hydrolase', 'acidic vesicle', 'autophagy', 'organelle'], 200, 200, s)

def endosome():
    s = P(blob(100, 100, 80, 74, 10, 0.05, 6), '#a9d8e8', '#3d8bb0', 4)
    for (x, y, r) in [(76, 86, 15), (114, 76, 13), (126, 114, 16), (88, 126, 12), (60, 116, 9), (104, 104, 9), (142, 86, 9)]:
        s += C(x, y, r, '#e3f4fa', '#3d8bb0', 2.2)
    s += hl(66, 50, 20, 8, -38, 0.45)
    save(CAT, 'endosome', 'Endosome (multivesicular body)', ['endosome', 'MVB', 'multivesicular body', 'intraluminal vesicles', 'endocytosis'], 200, 200, s)

def peroxisome():
    s = C(100, 100, 76, '#c8e6a8', '#6a9e45', 4)
    g = R(-26, -26, 52, 52, 6, '#8cc265', '#4f7f32', 2.5)
    for v in (-13, 0, 13):
        g += L(v, -24, v, 24, '#4f7f32', 1.5) + L(-24, v, 24, v, '#4f7f32', 1.5)
    s += f'<g transform="translate(108 106) rotate(20)">{g}</g>'
    s += sprinkle(100, 100, 60, 10, 3, '#9cca78', 2.5, 4)
    s += hl(70, 62, 22, 9, -38, 0.45)
    save(CAT, 'peroxisome', 'Peroxisome', ['microbody', 'catalase', 'fatty acid oxidation', 'crystalline core', 'organelle'], 200, 200, s)

def ribosome_shape(cx, cy, sc=1.0):
    big = smooth_closed([(cx + x*sc, cy + y*sc) for (x, y) in [(-64, 6), (-62, -22), (-46, -42), (-24, -48), (-6, -42), (12, -50), (34, -48), (54, -34), (64, -8), (60, 10), (30, 18), (-30, 18)]])
    small = smooth_closed([(cx + x*sc, cy + y*sc) for (x, y) in [(-50, 22), (-20, 15), (20, 15), (50, 22), (54, 40), (28, 52), (-4, 49), (-32, 54), (-54, 42)]])
    s = P(small, '#c7d5f2', '#4d6aa8', 3.5*sc) + P(big, '#9fb7e3', '#4d6aa8', 3.5*sc)
    s += hl(cx - 34*sc, cy - 22*sc, 14*sc, 6*sc, -30, 0.4)
    return s

def ribosome():
    s = ribosome_shape(100, 92, 1.3)
    save(CAT, 'ribosome', 'Ribosome', ['80S', '70S', 'large subunit', 'small subunit', 'translation', 'rRNA'], 200, 180, s)

def vesicle():
    s = C(100, 100, 74, '#fbe9c8', '#d09a45', 4)
    s += C(100, 100, 65, None, '#e8c27e', 2)
    s += sprinkle(100, 100, 48, 9, 9, '#e58a2f', 4, 7, '#b5651d', 1.5)
    s += hl(70, 64, 22, 9, -38, 0.45)
    save(CAT, 'vesicle', 'Vesicle', ['transport vesicle', 'secretory vesicle', 'cargo', 'membrane vesicle', 'synaptic vesicle'], 200, 200, s)

def exosome():
    s = ''
    for a in range(0, 360, 30):
        x, y = 100 + 66*math.cos(math.radians(a)), 100 + 66*math.sin(math.radians(a))
        s += f'<g transform="translate({f(x)} {f(y)}) rotate({a + 90})">' + R(-3, -14, 6, 14, 3, '#8cc0e8', '#3d7cb8', 1.8) + C(0, -16, 5, '#5b8fd6', '#2f5f9e', 1.8) + '</g>'
    s += C(100, 100, 64, '#e4f1fa', '#4a87b8', 4)
    s += C(100, 100, 56, None, '#9cc3e6', 1.6)
    s += P('M70,96c6,-12 12,12 18,0s12,12 18,0s12,12 18,0', None, RNA, 3.5)
    s += P('M78,124c5,-10 10,10 15,0s10,10 15,0', None, RNA, 3.5)
    s += C(118, 74, 7, '#f7c46b', '#c98a2a', 2) + C(132, 120, 6, '#f7c46b', '#c98a2a', 2)
    s += hl(76, 66, 16, 7, -38, 0.45)
    save(CAT, 'exosome', 'Exosome', ['extracellular vesicle', 'EV', 'tetraspanin', 'CD63', 'microvesicle'], 200, 200, s)

def centrosome():
    s = P(blob(100, 100, 88, 74, 10, 0.08, 4), '#eef6e4', '#a9cf8a', 2.5)
    s += R(42, 46, 36, 96, 8, '#a8d58b', GRN_S, 3)
    s += E(60, 46, 18, 6, '#c9e8b2', GRN_S, 2.5)
    for x in (50, 60, 70):
        s += L(x, 56, x, 134, '#5e9a44', 2)
    s += C(138, 104, 36, '#dff0cf', GRN_S, 3)
    for k in range(9):
        a = math.radians(k*40)
        ox, oy = 138 + 23*math.cos(a), 104 + 23*math.sin(a)
        ta = a + math.radians(90 + 40)
        for j in (-1, 0, 1):
            s += C(ox + j*6.5*math.cos(ta), oy + j*6.5*math.sin(ta), 3.4, '#7cc27a', GRN_S, 1.4)
    save(CAT, 'centrosome', 'Centrosome (centrioles)', ['centriole', 'centrosome', 'MTOC', 'microtubule organizing center', 'basal body', 'nine triplets'], 200, 200, s)

def chloroplast():
    s = E(120, 75, 110, 64, '#a5d89a', GRN_S, 4)
    s += E(120, 75, 101, 55, '#cfeec3', '#5fa356', 2)
    stacks = [(52, 72), (88, 50), (96, 100), (136, 62), (176, 82), (150, 108), (122, 36)]
    lam = 'M52,72L88,50L136,62L176,82M88,50L122,36M96,100L136,62M96,100L150,108L176,82M52,72L96,100'
    s += P(lam, None, '#3f8a3c', 2.5)
    for (x, y) in stacks:
        for j in range(4):
            s += R(x - 13, y - 13 + j*6.5, 26, 6.5, 3, '#4f9e4a', '#2f6e2d', 1.5)
    s += E(70, 112, 10, 6, '#f6f2df', '#bfb27a', 1.5)
    s += hl(82, 30, 30, 6, -10, 0.4)
    save(CAT, 'chloroplast', 'Chloroplast', ['plastid', 'thylakoid', 'grana', 'photosynthesis', 'plant', 'stroma'], 240, 150, s)

def vacuole():
    s = P(blob(100, 100, 84, 72, 9, 0.1, 22), '#cfe8f5', '#5a9cc4', 4)
    s += P(blob(100, 100, 76, 64, 9, 0.1, 22), None, '#94c4e0', 1.6)
    s += sprinkle(110, 110, 30, 5, 3, '#9ec9e4', 3, 5)
    s += hl(66, 66, 26, 10, -30, 0.5)
    save(CAT, 'vacuole', 'Vacuole', ['central vacuole', 'tonoplast', 'plant vacuole', 'storage', 'turgor'], 200, 200, s)

def autophagosome():
    s = C(100, 100, 78, '#e3d8f3', '#7d62a8', 4)
    s += C(100, 100, 68, '#f8f4fc', '#7d62a8', 2.5)
    s += mito(92, 86, 50, 22, -25, 2.5)
    s += P(blob(126, 128, 13, 10, 7, 0.25, 4), '#f4a6b8', ER_S, 2)
    s += sprinkle(84, 128, 14, 6, 2, '#8cc0e8', 3, 4.5, '#3d7cb8', 1.2)
    s += hl(66, 56, 18, 6, -40, 0.45)
    save(CAT, 'autophagosome', 'Autophagosome', ['autophagy', 'double membrane', 'mitophagy', 'LC3', 'degradation'], 200, 200, s)

def lipid_droplet():
    s = ''
    for a in range(0, 360, 9):
        x, y = 100 + 76*math.cos(math.radians(a)), 100 + 76*math.sin(math.radians(a))
        s += C(x, y, 4.2, HEAD, '#cf8a3e', 1.3)
    s += C(100, 100, 71, '#fbe7a1', '#d6b347', 2.5)
    for (a) in (30, 150, 250):
        x, y = 100 + 78*math.cos(math.radians(a)), 100 + 78*math.sin(math.radians(a))
        s += E(x, y, 10, 7, '#8cc0e8', '#3d7cb8', 2, a + 90)
    s += hl(76, 70, 28, 13, -35, 0.5)
    save(CAT, 'lipid-droplet', 'Lipid droplet', ['lipid body', 'triglyceride', 'fat storage', 'perilipin', 'monolayer'], 200, 200, s)

def cilium():
    ds = ['M0,168L42,168L42,34A18,18 0 0 1 78,34L78,168L120,168L120,220L0,220Z']
    s = union(ds, CYT, CYT_S)
    s += L(52, 40, 52, 168, '#d9a383', 2) + L(60, 34, 60, 168, '#d9a383', 2) + L(68, 40, 68, 168, '#d9a383', 2)
    s += R(44, 172, 32, 34, 5, '#a8c7e8', '#4a7cb8', 2.5)
    for x in (53, 60, 67):
        s += L(x, 176, x, 202, '#4a7cb8', 1.6)
    s += hl(54, 60, 3, 18, 0, 0.45)
    save(CAT, 'cilium', 'Cilium', ['primary cilium', 'motile cilium', 'flagellum', 'axoneme', 'basal body'], 120, 220, s)

def microtubule():
    s = ''
    rows = [(26, 5.5), (42, 8), (58, 8), (74, 8), (90, 5.5)]
    for ri, (y, ry) in enumerate(rows):
        for i in range(12):
            x = 22 + i*15.5 + ri*3
            a = (i % 2 == 0)
            fill, st = ('#8ad0c0', '#3f8f80') if a else ('#4fae98', '#2f7564')
            s += E(x, y, 8, ry, fill, st, 1.8)
    s += hl(110, 40, 80, 3, 0, 0.35)
    save(CAT, 'microtubule', 'Microtubule', ['tubulin', 'alpha tubulin', 'beta tubulin', 'cytoskeleton', 'protofilament'], 230, 116, s)

def actin():
    beads = []
    for i in range(18):
        x = 18 + i*11.5
        ph = 2*math.pi*x/104
        beads.append((math.cos(ph), x, 50 + 15*math.sin(ph), 0))
        beads.append((-math.cos(ph), x + 5.5, 50 - 15*math.sin(ph + 0.35), 1))
    s = ''
    for depth, x, y, k in sorted(beads):
        fill = '#f39c8b' if depth > 0 else '#e0806f'
        s += C(x, y, 9.5, fill, '#b4503f', 2)
    save(CAT, 'actin-filament', 'Actin filament', ['F-actin', 'microfilament', 'cytoskeleton', 'G-actin', 'filament'], 240, 100, s)

def interfil():
    cols = [('#e8c07a', '#a97b2c'), ('#f2d39a', '#a97b2c'), ('#e2b468', '#a97b2c')]
    strands = []
    for k in range(3):
        ph0 = k*2*math.pi/3
        strands.append([(x, 45 + 17*math.sin(2*math.pi*x/104 + ph0), math.cos(2*math.pi*x/104 + ph0)) for x in range(16, 226, 3)])
    s = ''
    for k, pts in enumerate(strands):
        d = 'M' + 'L'.join(pt(q[:2]) for q in pts)
        s += P(d, None, cols[k][1], 14) + P(d, None, cols[k][0], 8.5)
    for thr in (-0.2, 0.45):
        for k, pts in enumerate(strands):
            runs, cur = [], []
            for q in pts:
                if q[2] > thr: cur.append(q)
                elif cur: runs.append(cur); cur = []
            if cur: runs.append(cur)
            d = ''.join('M' + 'L'.join(pt(q[:2]) for q in r) for r in runs if len(r) > 1)
            if d:
                s += P(d, None, cols[k][1], 14, 'stroke-linecap="butt"') + P(d, None, cols[k][0], 8.5, 'stroke-linecap="butt"')
    save(CAT, 'intermediate-filament', 'Intermediate filament', ['keratin', 'vimentin', 'lamin', 'neurofilament', 'cytoskeleton', 'coiled coil'], 240, 90, s)

def run():
    nucleus_icon(); nucleolus(); mitochondrion(); rough_er(); smooth_er(); golgi_icon(); lysosome(); endosome(); peroxisome()
    ribosome(); vesicle(); exosome(); centrosome(); chloroplast(); vacuole(); autophagosome(); lipid_droplet(); cilium()
    microtubule(); actin(); interfil()
