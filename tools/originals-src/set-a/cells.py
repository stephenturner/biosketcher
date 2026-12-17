from lib import *
CAT = 'Cells'

def mito(cx, cy, L, W, r, sw=2.5):
    n = 6
    pts = []
    for i in range(n+1):
        x = cx - L/2 + 5 + (L-10)*i/n
        y = cy + (W/2-3.5)*(1 if i % 2 else -1)
        pts.append((x, y))
    return G(E(cx, cy, L/2, W/2, MIT, MIT_S, sw) + P(poly(pts, False), None, MIT_S, 2), f'rotate({f(r)} {f(cx)} {f(cy)})')

def nucleus(cx, cy, rx, ry, nr=None, sw=3):
    s = E(cx, cy, rx, ry, NUC, NUC_S, sw)
    nr = nr or rx*0.32
    s += C(cx + rx*0.22, cy - ry*0.12, nr, '#9d85c9', NUC_S, 2)
    s += hl(cx - rx*0.35, cy - ry*0.45, rx*0.35, ry*0.18, -30, 0.35)
    return s

def wavy_arc(cx, cy, r, a0, a1, amp, k, n=30):
    pts = []
    for i in range(n+1):
        a = math.radians(a0 + (a1-a0)*i/n)
        rr = r + amp*math.sin(k*a)
        pts.append((cx + rr*math.cos(a), cy + rr*math.sin(a)))
    return smooth_open(pts)

def golgi(cx, cy, scale=1.0, rotate=0):
    s = ''
    for i, r in enumerate([30, 38, 46]):
        rr = r*scale
        d = smooth_open(arc_pts(cx, cy + 46*scale, rr, 238 + i*2, 302 - i*2, 10))
        s += tube(d, 5*scale, GOL, GOL_S, 4)
    return G(s, f'rotate({rotate} {cx} {cy})') if rotate else s

def animal_cell():
    s = P(blob(100, 100, 90, 86, 10, 0.03, 3), CYT, CYT_S, 4)
    s += hl(62, 40, 26, 9, -35, 0.4)
    nx, ny = 84, 94
    for r in (44, 53, 62):
        s += tube(wavy_arc(nx, ny, r, -70 + (r-44)*0.6, 45 - (r-44)*0.5, 3, 7, 40), 4, ER, ER_S, 4)
    s += golgi(102, 152, 0.85)
    s += mito(154, 102, 36, 15, 75)
    s += mito(48, 150, 32, 14, -35)
    s += mito(150, 152, 28, 13, -20)
    s += mito(120, 34, 28, 12, 10)
    for (x, y, r) in [(62, 128, 5), (138, 132, 4), (40, 74, 4.5), (170, 70, 5)]:
        s += C(x, y, r, '#d7b6e8', '#9a6bb8', 1.8)
    s += nucleus(nx, ny, 32, 30)
    save(CAT, 'animal-cell', 'Animal cell', ['eukaryotic cell', 'cell cutaway', 'cytoplasm', 'organelles', 'mammalian cell'], 200, 200, s)

def plant_cell():
    s = R(8, 12, 184, 176, 22, '#b9e0a5', GRN_S, 3.5)
    s += R(18, 22, 164, 156, 15, '#eef7e3', '#7fb069', 2.5)
    s += P(blob(112, 106, 54, 48, 10, 0.05, 4), '#cfe8f5', '#6aa6c8', 3)
    s += hl(96, 84, 20, 9, -25, 0.5)
    s += nucleus(52, 60, 22, 20)
    for (x, y, r) in [(40, 128, 70), (150, 40, 8), (160, 152, -35), (84, 160, 4), (166, 98, 85), (96, 36, -12)]:
        g = E(x, y, 15, 8.5, GRN, GRN_S, 2.5)
        for dx in (-7, 0, 7):
            g += L(x+dx, y-3.5, x+dx, y+3.5, '#2f6e2d', 2.2)
        s += G(g, f'rotate({r} {x} {y})')
    s += mito(40, 162, 22, 10, -30)
    save(CAT, 'plant-cell', 'Plant cell', ['cell wall', 'vacuole', 'chloroplast', 'plant'], 200, 200, s)

def simple_cell():
    s = C(100, 100, 88, CYT, CYT_S, 4)
    s += hl(66, 52, 26, 11, -38, 0.45)
    s += nucleus(104, 104, 36, 34)
    save(CAT, 'cell-round', 'Cell (simple)', ['cell', 'round cell', 'generic cell', 'eukaryotic'], 200, 200, s)

def dividing_cell():
    pts = []
    for a in range(310, 49, -26):
        pts.append((62 + 54*math.cos(math.radians(a)), 100 + 54*math.sin(math.radians(a))))
    pts.append((100, 128))
    for a in range(130, -131, -26):
        pts.append((138 + 54*math.cos(math.radians(a)), 100 + 54*math.sin(math.radians(a))))
    pts.append((100, 72))
    s = P(smooth_closed(pts), CYT, CYT_S, 4)
    s += hl(46, 70, 18, 8, -40, 0.4)
    sp = ''
    for cx, dirx in ((34, 1), (166, -1)):
        for dy in (-26, -13, 0, 13, 26):
            sp += P(f'M{cx},100Q{cx+dirx*30},{100+dy*0.6} {cx+dirx*48},{100+dy}', None, '#8fb3d6', 1.6)
    for dy in (-10, 0, 10):
        sp += L(84, 100+dy, 116, 100+dy, '#8fb3d6', 1.6)
    s += sp
    for cx in (34, 166):
        s += C(cx, 100, 5, '#7cc27a', '#3f8a3c', 2)
    for cx, dirx in ((78, -1), (122, 1)):
        for i, dy in enumerate((-26, -9, 9, 26)):
            y = 100 + dy
            d = f'M{f(cx-dirx*5)},{f(y-4.5)}L{f(cx+dirx*3)},{f(y)}L{f(cx-dirx*5)},{f(y+4.5)}'
            s += tube(d, 3.2, NUC, NUC_S, 3)
    save(CAT, 'dividing-cell', 'Dividing cell (mitosis)', ['mitosis', 'cell division', 'anaphase', 'cytokinesis', 'proliferation', 'spindle'], 200, 200, s)

def apoptotic_cell():
    ds = [circle_d(92, 104, 60)]
    for (a, r) in [(-60, 15), (-10, 12), (40, 16), (100, 11), (150, 14), (210, 12)]:
        x = 92 + 60*math.cos(math.radians(a)); y = 104 + 60*math.sin(math.radians(a))
        ds.append(circle_d(x, y, r))
    s = union(ds, CYT, CYT_S)
    s += hl(66, 72, 16, 7, -35, 0.4)
    for (x, y, r) in [(84, 96, 11), (104, 92, 9), (96, 114, 10), (78, 116, 7), (110, 112, 6)]:
        s += C(x, y, r, '#9d85c9', NUC_S, 2.2)
    for (x, y, r, k) in [(168, 40, 14, 2), (176, 158, 11, 1), (30, 176, 9, 1)]:
        s += C(x, y, r, CYT, CYT_S, 3)
        s += C(x-2, y+1, r*0.4, '#9d85c9', NUC_S, 1.8)
        if k == 2: s += C(x+5, y-4, r*0.25, '#9d85c9', NUC_S, 1.5)
    save(CAT, 'apoptotic-cell', 'Apoptotic cell', ['apoptosis', 'cell death', 'blebbing', 'apoptotic bodies', 'programmed cell death'], 200, 200, s)

def neuron():
    ds = [blob(62, 80, 24, 22, 8, 0.08, 7)]
    br = [([(52, 66), (36, 48), (22, 30)], 10, 2.5), ([(36, 48), (42, 24)], 5, 2),
          ([(42, 80), (24, 76), (8, 68)], 10, 2.5), ([(24, 76), (12, 92)], 5, 2),
          ([(52, 96), (40, 116), (32, 140)], 10, 2.5), ([(40, 116), (18, 124)], 5, 2),
          ([(66, 60), (70, 36), (62, 14)], 9, 2.5), ([(68, 100), (78, 124), (74, 148)], 9, 2.5),
          ([(70, 36), (86, 22)], 4.5, 2)]
    for p, w0, w1 in br:
        ds.append(taper(p, w0, w1))
    ax = [(80, 82), (110, 80), (140, 84), (170, 80), (200, 82)]
    ds.append(taper(ax, 7, 5))
    for p in ([(198, 82), (214, 70), (226, 60)], [(198, 82), (214, 84), (230, 86)], [(198, 82), (212, 96), (222, 108)]):
        ds.append(taper(p, 4.5, 3))
    for (x, y) in [(226, 60), (230, 86), (222, 108)]:
        ds.append(circle_d(x, y, 5))
    s = union(ds, NEU, NEU_S, 3)
    for x in (100, 126, 152, 178):
        s += R(x-10, 73, 20, 16, 8, '#fdf0c4', '#cfa94e', 2.5)
    s += C(64, 82, 9, NUC, NUC_S, 2.5)
    s += hl(52, 66, 7, 3, -30, 0.4)
    save(CAT, 'neuron', 'Neuron', ['nerve cell', 'axon', 'dendrite', 'myelin', 'brain', 'neural'], 240, 160, s)

def astrocyte():
    rnd = random.Random(11)
    ds = [circle_d(100, 100, 26)]
    for i in range(9):
        a = math.radians(i*40 + rnd.uniform(-10, 10) + 10)
        L1 = rnd.uniform(70, 88)
        bend = rnd.uniform(-0.35, 0.35)
        p = [(100 + 16*math.cos(a), 100 + 16*math.sin(a)),
             (100 + L1*0.5*math.cos(a+bend*0.5), 100 + L1*0.5*math.sin(a+bend*0.5)),
             (100 + L1*math.cos(a+bend), 100 + L1*math.sin(a+bend))]
        ds.append(taper(p, 14, 3))
        if i % 2 == 0:
            m = p[1]
            b2 = a + bend*0.5 + (0.6 if i % 4 == 0 else -0.6)
            ds.append(taper([m, (m[0]+26*math.cos(b2), m[1]+26*math.sin(b2))], 6, 2.5))
    ds.append(circle_d(100 + 86*math.cos(math.radians(50)) , 100 + 86*math.sin(math.radians(50)), 0.1))
    s = union(ds, '#f7d8a8', '#c98d3a', 3)
    s += E(100, 100, 13, 11, NUC, NUC_S, 2.5)
    s += hl(90, 88, 9, 4, -30, 0.4)
    save(CAT, 'astrocyte', 'Astrocyte', ['glia', 'glial cell', 'astroglia', 'brain', 'CNS'], 200, 200, s)

def microglia():
    ds = [blob(100, 100, 20, 15, 8, 0.08, 5)]
    br = [([(90, 92), (62, 70), (34, 60), (14, 44)], 8, 2), ([(62, 70), (54, 40), (58, 18)], 4, 1.6), ([(34, 60), (20, 72)], 3, 1.6),
          ([(112, 90), (138, 64), (164, 50), (186, 30)], 8, 2), ([(138, 64), (140, 36)], 4, 1.6), ([(164, 50), (186, 60)], 3, 1.6),
          ([(110, 112), (136, 138), (150, 168), (172, 184)], 8, 2), ([(136, 138), (166, 132)], 4, 1.6),
          ([(90, 110), (60, 136), (46, 166), (24, 180)], 8, 2), ([(60, 136), (30, 128)], 4, 1.6), ([(46, 166), (60, 188)], 3, 1.6)]
    for p, w0, w1 in br:
        ds.append(taper(p, w0, w1))
    s = union(ds, '#b7e2dc', '#3c8c84', 2.5)
    s += E(100, 100, 11, 8, NUC, NUC_S, 2.2, -20)
    save(CAT, 'microglia', 'Microglia', ['glia', 'brain macrophage', 'ramified microglia', 'CNS immune'], 200, 200, s)

def columnar():
    ds = [f'M22,40Q22,30 32,30L104,30Q114,30 114,40L114,182Q114,192 104,192L32,192Q22,192 22,182Z']
    for i in range(7):
        x = 30 + i*12.5
        ds.append(f'M{f(x-4)},34L{f(x-4)},14A4,4 0 0 1 {f(x+4)},14L{f(x+4)},34Z')
    s = union(ds, CYT, CYT_S)
    s += hl(46, 54, 12, 6, -30, 0.4)
    s += golgi(68, 98, 0.62)
    s += mito(44, 70, 22, 10, 80)
    s += mito(94, 66, 22, 10, 100)
    s += nucleus(68, 150, 21, 28)
    save(CAT, 'epithelial-cell-columnar', 'Columnar epithelial cell', ['epithelium', 'enterocyte', 'microvilli', 'polarized cell', 'intestinal'], 136, 200, s)

def cuboidal():
    s = R(10, 92, 220, 9, 4.5, '#e2c7ef', '#9a6bb8', 2.5)
    for i in range(5):
        x = 14 + i*42.4
        s += R(x, 36, 42.4, 54, 7, CYT, CYT_S, 3)
        s += C(x+21.2, 63, 11, NUC, NUC_S, 2.5)
        s += C(x+24, 60, 3.5, '#9d85c9')
        s += hl(x+11, 44, 7, 3, -20, 0.45)
    save(CAT, 'cuboidal-epithelium', 'Cuboidal epithelium', ['epithelium', 'tissue', 'epithelial sheet', 'basement membrane', 'monolayer'], 240, 130, s)

def fibroblast():
    ds = [ellipse_d(120, 62, 46, 22),
          taper([(84, 60), (50, 64), (12, 72)], 24, 3), taper([(156, 58), (196, 48), (230, 38)], 22, 3),
          taper([(160, 68), (196, 84), (222, 100)], 11, 2.5), taper([(92, 52), (64, 36), (42, 22)], 11, 2.5)]
    s = union(ds, '#f9d9bf', '#c98450')
    s += hl(108, 48, 18, 5, -8, 0.4)
    s += E(122, 64, 22, 10, NUC, NUC_S, 2.5, -6)
    save(CAT, 'fibroblast', 'Fibroblast', ['connective tissue', 'spindle cell', 'stromal cell', 'mesenchymal'], 240, 120, s)

def myotube():
    s = R(10, 22, 220, 66, 33, '#f4a7a0', '#b84f47', 3.5)
    for i, x in enumerate(range(46, 197, 8)):
        s += L(x, 27, x, 83, '#e07f77' if i % 2 else '#eb948c', 3 if i % 2 else 1.5)
    for (x, y) in [(72, 35), (132, 75), (182, 36)]:
        s += E(x, y, 14, 5.5, NUC, NUC_S, 2)
    s += R(40, 28, 160, 6, 3, '#ffffff', None, extra='fill-opacity="0.3"')
    save(CAT, 'muscle-cell', 'Muscle cell (myotube)', ['myotube', 'myocyte', 'muscle fiber', 'skeletal muscle', 'striated'], 240, 110, s)

def adipocyte():
    s = C(100, 100, 88, CYT, CYT_S, 4)
    s += C(108, 98, 72, '#fbe7a1', '#d6b347', 2.5)
    s += hl(84, 64, 26, 12, -35, 0.5)
    s += E(28, 112, 8, 22, NUC, NUC_S, 2.5, 12)
    save(CAT, 'adipocyte', 'Adipocyte', ['fat cell', 'lipid droplet', 'adipose tissue', 'white fat'], 200, 200, s)

def rbc_front():
    s = C(100, 100, 86, RBC, RBC_S, 4)
    s += C(100, 100, 46, '#c94343', None)
    s += C(104, 104, 40, '#d04b4b', None)
    s += hlp(f'{arc_d(100, 100, 70, 195, 265)}', 0)
    s += P(arc_d(100, 100, 68, 200, 262), None, '#ffffff', 9, 'stroke-opacity="0.35"')
    save(CAT, 'red-blood-cell', 'Red blood cell (front)', ['erythrocyte', 'RBC', 'blood', 'biconcave disc'], 200, 200, s)

def rbc_side():
    pts = [(10, 45), (20, 21), (45, 11), (75, 21), (100, 27), (125, 21), (155, 11), (180, 21), (190, 45),
           (180, 69), (155, 79), (125, 69), (100, 63), (75, 69), (45, 79), (20, 69)]
    s = P(smooth_closed(pts), RBC, RBC_S, 3.5)
    s += hl(46, 22, 18, 5, -6, 0.4)
    s += hl(152, 22, 18, 5, 6, 0.3)
    save(CAT, 'red-blood-cell-side', 'Red blood cell (side)', ['erythrocyte', 'RBC', 'blood', 'biconcave', 'profile'], 200, 90, s)

def platelet():
    s = P(blob(100, 75, 84, 58, 10, 0.1, 21), '#f3d9a4', '#c49a46')
    s += hl(70, 42, 22, 7, -15, 0.45)
    for (x, y, r) in [(70, 80, 9), (104, 64, 7), (130, 92, 8), (96, 98, 6), (140, 60, 5.5), (54, 58, 5)]:
        s += C(x, y, r, '#b394d6', '#7d62a8', 2)
    for (x, y) in [(118, 112), (78, 108), (154, 80), (86, 50)]:
        s += C(x, y, 2.5, '#c49a46')
    save(CAT, 'platelet', 'Platelet', ['thrombocyte', 'blood', 'clotting', 'coagulation', 'granules'], 200, 150, s)

def stem_cell():
    s = C(100, 100, 88, '#d8eccb', '#6aa253', 4)
    s += hl(62, 50, 24, 10, -38, 0.45)
    s += nucleus(104, 104, 52, 50, 15)
    save(CAT, 'stem-cell', 'Stem cell', ['pluripotent', 'iPSC', 'ESC', 'progenitor', 'undifferentiated'], 200, 200, s)

def cancer_cell():
    rnd = random.Random(5)
    ds = [blob(100, 100, 72, 66, 11, 0.12, 9)]
    for i in range(9):
        a = math.radians(i*40 + rnd.uniform(-12, 12))
        rr = 70
        ds.append(circle_d(100 + rr*math.cos(a), 100 + rr*0.94*math.sin(a), rnd.uniform(10, 17)))
    s = union(ds, '#ecb7d6', '#a8457c')
    s += hl(66, 52, 20, 8, -40, 0.4)
    s += P(blob(86, 98, 28, 24, 8, 0.2, 3), '#a98fd3', NUC_S, 3)
    s += P(blob(126, 112, 20, 22, 7, 0.2, 8), '#a98fd3', NUC_S, 3)
    s += C(92, 94, 7, '#7d62a8')
    s += C(124, 116, 5, '#7d62a8')
    s += C(78, 106, 4, '#7d62a8')
    save(CAT, 'cancer-cell', 'Cancer cell', ['tumor cell', 'malignant', 'oncology', 'neoplastic', 'carcinoma'], 200, 200, s)

def sperm():
    tail = []
    for i in range(41):
        x = 88 + i*3.6
        tail.append((x, 45 + (2 + i*0.35)*math.sin(i*0.5)))
    s = tube(smooth_open(tail), 3.5, '#cfe0f5', '#4a7cb8', 5)
    s += R(58, 39, 32, 12, 6, MIT, MIT_S, 2.5)
    for x in (66, 74, 82):
        s += L(x, 40.5, x, 49.5, MIT_S, 1.5)
    s += E(38, 45, 24, 16, '#cfe0f5', '#4a7cb8', 3)
    s += P('M26,32.5Q12,36 13,45Q12,54 26,57.5Q20,45 26,32.5Z', '#eef4fc', '#4a7cb8', 2)
    s += hl(36, 37, 10, 4, -8, 0.5)
    save(CAT, 'sperm', 'Sperm cell', ['spermatozoon', 'male gamete', 'fertilization', 'reproduction', 'flagellum'], 240, 90, s)

def oocyte():
    s = ''
    for i in range(22):
        a = math.radians(i*360/22)
        s += C(100 + 86*math.cos(a), 100 + 86*math.sin(a), 10, '#f8dcc6', '#d39a72', 2)
    s += C(100, 100, 77, '#f5efe1', '#c9b07c', 3)
    s += C(100, 100, 63, CYT, CYT_S, 3)
    s += hl(76, 70, 18, 8, -38, 0.45)
    s += nucleus(94, 102, 21, 20)
    s += C(144, 62, 7, CYT, CYT_S, 2)
    save(CAT, 'oocyte', 'Oocyte (egg)', ['egg', 'ovum', 'female gamete', 'zona pellucida', 'corona radiata', 'fertilization'], 200, 200, s)

def zona():
    return C(100, 100, 90, '#f5efe1', '#c9b07c', 3.5)

def blasto(x, y, r, nuc=True):
    s = C(x, y, r, CYT, CYT_S, 3)
    s += hl(x - r*0.35, y - r*0.42, r*0.32, r*0.14, -35, 0.45)
    if nuc: s += C(x + r*0.08, y + r*0.08, r*0.28, NUC, NUC_S, 2)
    return s

def embryos():
    s = zona() + blasto(60, 100, 42) + blasto(140, 100, 42)
    save(CAT, 'embryo-2-cell', 'Embryo (2-cell)', ['zygote', 'cleavage', 'blastomere', 'early embryo', 'IVF'], 200, 200, s)
    s = zona()
    for (x, y) in [(66, 70), (134, 74), (64, 132), (132, 130)]:
        s += blasto(x, y, 36)
    save(CAT, 'embryo-4-cell', 'Embryo (4-cell)', ['cleavage', 'blastomere', 'early embryo', 'IVF'], 200, 200, s)
    s = zona()
    pos = [(100 + 52*math.cos(math.radians(a)), 100 + 52*math.sin(math.radians(a))) for a in range(0, 360, 40)]
    inner = [(88, 88), (114, 90), (90, 114), (114, 114)]
    for (x, y) in inner + pos:
        s += blasto(x, y, 25)
    save(CAT, 'morula', 'Morula', ['embryo', 'compaction', 'blastomeres', 'preimplantation'], 200, 200, s)
    s = zona()
    s += C(100, 100, 76, CYT, CYT_S, 3)
    s += C(100, 100, 62, '#fffaf4', CYT_S, 2.5)
    for a in range(0, 360, 30):
        x1, y1 = 100 + 62*math.cos(math.radians(a)), 100 + 62*math.sin(math.radians(a))
        x2, y2 = 100 + 76*math.cos(math.radians(a)), 100 + 76*math.sin(math.radians(a))
        s += L(x1, y1, x2, y2, CYT_S, 2)
        b = math.radians(a + 15)
        s += E(100 + 69*math.cos(b), 100 + 69*math.sin(b), 6, 3, NUC, NUC_S, 1.5, a + 105)
    ds = [circle_d(x, y, 15) for (x, y) in [(80, 54), (100, 50), (120, 54), (88, 72), (112, 72), (100, 86)]]
    s += union(ds, '#f8cfae', CYT_S, 1.5)
    for (x, y) in [(80, 54), (100, 50), (120, 54), (88, 72), (112, 72), (100, 86)]:
        s += C(x, y, 4.5, NUC, NUC_S, 1.5)
    s += hl(72, 128, 20, 8, 35, 0.0)
    save(CAT, 'blastocyst', 'Blastocyst', ['embryo', 'inner cell mass', 'trophectoderm', 'blastocoel', 'implantation'], 200, 200, s)

def organoid():
    def rf(a, base, bud):
        return base + bud*(0.5 + 0.5*math.cos(5*a + 0.4))**2
    outer = [(100 + rf(math.radians(t), 60, 26)*math.cos(math.radians(t)), 100 + rf(math.radians(t), 60, 26)*math.sin(math.radians(t))) for t in range(0, 360, 6)]
    inner = [(100 + rf(math.radians(t), 34, 20)*math.cos(math.radians(t)), 100 + rf(math.radians(t), 34, 20)*math.sin(math.radians(t))) for t in range(0, 360, 6)]
    s = P(smooth_closed(outer), '#f8d2c0', '#c9785a', 3.5)
    s += P(smooth_closed(inner), '#fff6ee', '#c9785a', 2.5)
    for t in range(0, 360, 12):
        a = math.radians(t)
        r = (rf(a, 60, 26) + rf(a, 34, 20))/2
        s += E(100 + r*math.cos(a), 100 + r*math.sin(a), 6, 3.2, NUC, NUC_S, 1.5, t)
    s += hl(70, 52, 14, 6, -40, 0.4)
    save(CAT, 'organoid', 'Organoid', ['intestinal organoid', 'mini-organ', '3D culture', 'crypt', 'lumen'], 200, 200, s)

def spheroid():
    s = C(100, 100, 86, '#f3c9ad', CYT_S, 3.5)
    pts = []
    for row in range(-8, 9):
        for col in range(-8, 9):
            x = 100 + col*19 + (row % 2)*9.5
            y = 100 + row*16.5
            if math.hypot(x-100, y-100) < 76: pts.append((x, y))
    for (x, y) in pts:
        d = math.hypot(x-100, y-100)
        fill = '#d9a98a' if d < 28 else CYT
        s += C(x, y, 9.5, fill, CYT_S, 2)
    s += hl(70, 54, 22, 9, -40, 0.35)
    save(CAT, 'spheroid', 'Spheroid', ['tumor spheroid', '3D culture', 'cell aggregate', 'necrotic core'], 200, 200, s)

def run():
    animal_cell(); plant_cell(); simple_cell(); dividing_cell(); apoptotic_cell(); neuron(); astrocyte(); microglia()
    columnar(); cuboidal(); fibroblast(); myotube(); adipocyte(); rbc_front(); rbc_side(); platelet(); stem_cell()
    cancer_cell(); sperm(); oocyte(); embryos(); organoid(); spheroid()
