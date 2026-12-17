from lib import *
CAT = 'Immune'

def place(local, x, y, ang):
    return f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})">{local}</g>'

def ring(cx, cy, R0, angles, local):
    s = ''
    for a in angles:
        x = cx + R0*math.cos(math.radians(a)); y = cy + R0*math.sin(math.radians(a))
        s += place(local, x, y, a + 90)
    return s

TCR_L = R(-4.5, -15, 4, 16, 2, '#5b8fd6', '#2f5f9e', 1.5) + R(0.5, -15, 4, 16, 2, '#9cc3f0', '#2f5f9e', 1.5)
BCR_L = (tube('M0,2L0,-8M0,-8L-6,-16M0,-8L6,-16', 3, '#5b8fd6', '#2f5f9e', 3))

def chromatin(cx, cy, r, seed, col='#9d85c9', n=6):
    rnd = random.Random(seed)
    s = ''
    for i in range(n):
        a = rnd.uniform(0, 2*math.pi); d = rnd.uniform(0, r*0.65)
        s += C(cx + d*math.cos(a), cy + d*math.sin(a), rnd.uniform(r*0.08, r*0.14), col)
    return s

def lymph(fill, stroke, nucfill=NUC):
    s = P(blob(100, 100, 78, 76, 12, 0.03, 2), fill, stroke, 4)
    s += hl(66, 54, 20, 8, -40, 0.45)
    s += C(104, 104, 52, nucfill, NUC_S, 3)
    s += chromatin(104, 104, 52, 3)
    s += hl(86, 82, 14, 6, -35, 0.35)
    return s

def t_cell():
    s = ring(100, 100, 80, range(-150, 211, 40), TCR_L) + lymph(IMM, IMM_S)
    save(CAT, 't-cell', 'T cell', ['T lymphocyte', 'CD4', 'CD8', 'lymphocyte', 'adaptive immunity', 'TCR'], 220, 220, G(s, 'translate(10 10)'))

def b_cell():
    s = ring(100, 100, 80, range(-150, 211, 40), BCR_L) + lymph('#f9dba6', '#c9923a')
    save(CAT, 'b-cell', 'B cell', ['B lymphocyte', 'lymphocyte', 'BCR', 'humoral immunity', 'adaptive immunity'], 220, 220, G(s, 'translate(10 10)'))

def car_t():
    car = (P('M0,4L0,-14', None, '#2f5f9e', 3) +
           E(-5, -22, 6, 9, '#f29b6b', '#c4622d', 1.8) + E(6, -22, 6, 9, '#f7c59f', '#c4622d', 1.8))
    s = ring(100, 100, 80, range(-170, 11, 30), car)
    s += ring(100, 100, 80, range(40, 151, 55), TCR_L)
    s += lymph(IMM, IMM_S)
    for a in range(-170, 11, 30):
        x = 100 + 70*math.cos(math.radians(a)); y = 100 + 70*math.sin(math.radians(a))
        s += place(R(-3, -2, 6, 10, 3, '#f29b6b', '#c4622d', 1.5), x, y, a + 90)
    save(CAT, 'car-t-cell', 'CAR-T cell', ['chimeric antigen receptor', 'CAR T', 'cell therapy', 'immunotherapy', 'engineered T cell', 'scFv'], 240, 240, G(s, 'translate(20 22)'))

def plasma_cell():
    s = E(104, 100, 88, 70, '#f6c7d6', '#b8587c', 4, -12)
    s += hl(70, 52, 22, 8, -30, 0.4)
    for i, r in enumerate((60, 68, 76)):
        s += P(smooth_open([(56 + r*math.cos(math.radians(a)), 106 + r*0.78*math.sin(math.radians(a))) for a in range(-55, 56, 10)]), None, '#d97f9f', 3)
    s += E(98, 92, 14, 12, '#fbe3eb', None)
    s += C(56, 110, 32, NUC, NUC_S, 3)
    for a in range(0, 360, 45):
        s += C(56 + 20*math.cos(math.radians(a)), 110 + 20*math.sin(math.radians(a)), 4.5, '#8a70b8')
    s += C(56, 110, 5, '#8a70b8')
    for (x, y, a) in [(194, 52, 50), (202, 132, 100), (184, 176, 140)]:
        s += place(tube('M0,6L0,-3M0,-3L-6,-11M0,-3L6,-11', 3, '#5b8fd6', '#2f5f9e', 3), x, y, a)
    save(CAT, 'plasma-cell', 'Plasma cell', ['antibody secreting cell', 'plasmacyte', 'B cell', 'immunoglobulin secretion'], 216, 200, s)

def nk_cell():
    s = P(blob(100, 100, 80, 78, 12, 0.04, 6), '#c8eadf', '#3f8f80', 4)
    s += hl(64, 54, 20, 8, -40, 0.45)
    s += P(smooth_closed(bean_pts(92, 106, 44, 40, 0.35, rotdeg=-30)), NUC, NUC_S, 3)
    s += chromatin(92, 106, 40, 8)
    rnd = random.Random(4)
    for i in range(12):
        a = rnd.uniform(-70, 10); d = rnd.uniform(52, 66)
        s += C(100 + d*math.cos(math.radians(a)), 100 + d*math.sin(math.radians(a)), rnd.uniform(4, 6.5), '#9b6cc0', '#6b3f91', 1.5)
    save(CAT, 'nk-cell', 'NK cell', ['natural killer cell', 'innate lymphoid cell', 'cytotoxic', 'granules', 'innate immunity'], 200, 200, s)

def macrophage():
    ds = [blob(100, 104, 60, 54, 10, 0.08, 12)]
    for p, w0, w1 in [([(60, 80), (34, 52), (14, 40)], 34, 10), ([(140, 80), (168, 50), (188, 34)], 30, 9),
                      ([(150, 130), (178, 150), (190, 172)], 28, 8), ([(66, 140), (44, 166), (22, 176)], 30, 9),
                      ([(104, 52), (110, 26), (102, 12)], 22, 8)]:
        ds.append(taper(p, w0, w1))
    s = union(ds, '#f6cfae', '#c47b45')
    s += hl(70, 76, 16, 6, -40, 0.4)
    s += P(smooth_closed(bean_pts(84, 114, 30, 24, 0.4, rotdeg=20)), NUC, NUC_S, 3)
    s += C(128, 92, 16, '#fbe9dc', '#c47b45', 2.5)
    s += R(118, 86, 20, 11, 5.5, BAC, BAC_S, 2, -25)
    s += C(130, 130, 9, '#fbe9dc', '#c47b45', 2)
    s += C(104, 74, 7, '#fbe9dc', '#c47b45', 2)
    save(CAT, 'macrophage', 'Macrophage', ['phagocyte', 'innate immunity', 'phagocytosis', 'myeloid', 'tissue macrophage'], 200, 200, s)

def dendritic():
    rnd = random.Random(21)
    ds = [circle_d(100, 100, 30)]
    for i in range(8):
        a = math.radians(i*45 + rnd.uniform(-12, 12))
        L1 = rnd.uniform(74, 90); bend = rnd.uniform(-0.4, 0.4)
        p = [(100 + 20*math.cos(a), 100 + 20*math.sin(a)), (100 + L1*0.55*math.cos(a + bend*0.6), 100 + L1*0.55*math.sin(a + bend*0.6)),
             (100 + L1*math.cos(a + bend), 100 + L1*math.sin(a + bend))]
        ds.append(taper(p, 20, 4))
        m = p[1]; b2 = a + bend + (0.8 if i % 2 else -0.8)
        ds.append(taper([m, (m[0] + 22*math.cos(b2), m[1] + 22*math.sin(b2))], 7, 3))
    s = union(ds, '#d5ecc4', '#5f9a4d', 3)
    s += P(smooth_closed(bean_pts(100, 102, 18, 15, 0.35, rotdeg=15)), NUC, NUC_S, 2.5)
    s += hl(86, 84, 9, 4, -35, 0.45)
    save(CAT, 'dendritic-cell', 'Dendritic cell', ['DC', 'antigen presenting cell', 'APC', 'Langerhans cell', 'innate immunity'], 200, 200, s)

def granules(cx, cy, R0, n, seed, fill, stroke, r0=2.5, r1=4, avoid=None):
    rnd = random.Random(seed); s = ''; k = 0; tries = 0
    while k < n and tries < 2000:
        tries += 1
        a = rnd.uniform(0, 2*math.pi); d = math.sqrt(rnd.uniform(0, 1))*R0
        x, y = cx + d*math.cos(a), cy + d*math.sin(a)
        if avoid and avoid(x, y): continue
        s += C(x, y, rnd.uniform(r0, r1), fill, stroke, 1.2 if stroke else SW); k += 1
    return s

def neutrophil():
    s = P(blob(100, 100, 80, 78, 12, 0.03, 31), '#f7e0ea', '#c27a9e', 4)
    s += granules(100, 100, 70, 60, 2, '#e3b3c9', None, 1.6, 2.6)
    s += hl(64, 54, 20, 8, -40, 0.45)
    lobes = [(64, 84, 17), (92, 66, 16), (128, 82, 17), (112, 124, 18)]
    strands = 'M64,84L92,66L128,82L112,124'
    s += tube(strands, 6, NUC, NUC_S, 5)
    for (x, y, r) in lobes:
        s += C(x, y, r, NUC, NUC_S, 3)
    s += P(strands, None, NUC, 6)
    save(CAT, 'neutrophil', 'Neutrophil', ['granulocyte', 'PMN', 'polymorphonuclear', 'innate immunity', 'myeloid'], 200, 200, s)

def eosinophil():
    s = P(blob(100, 100, 80, 78, 12, 0.03, 41), '#fbe0d4', '#d0705a', 4)
    s += granules(100, 100, 70, 48, 3, '#ef7f5e', '#c45436', 3, 4.6, avoid=lambda x, y: (math.hypot(x-70, y-104) < 26 or math.hypot(x-130, y-104) < 26 or (70 < x < 130 and abs(y-104) < 8)))
    s += hl(64, 54, 18, 7, -40, 0.45)
    s += tube('M74,104Q100,90 126,104', 6, NUC, NUC_S, 5)
    s += C(70, 104, 22, NUC, NUC_S, 3) + C(130, 104, 22, NUC, NUC_S, 3)
    s += P('M74,104Q100,90 126,104', None, NUC, 6)
    save(CAT, 'eosinophil', 'Eosinophil', ['granulocyte', 'allergy', 'parasite defense', 'bilobed nucleus', 'myeloid'], 200, 200, s)

def mast_cell():
    s = P(blob(100, 100, 84, 74, 12, 0.05, 51), '#f3e1f5', '#a06aac', 4)
    s += C(100, 102, 24, NUC, NUC_S, 3)
    s += granules(100, 100, 74, 90, 7, '#7e52a3', '#5a3480', 3, 5, avoid=lambda x, y: math.hypot(x-100, y-102) < 28 or ((x-100)/80)**2 + ((y-100)/70)**2 > 0.88)
    s += hl(62, 50, 18, 7, -38, 0.45)
    save(CAT, 'mast-cell', 'Mast cell', ['histamine', 'allergy', 'degranulation', 'granules', 'IgE'], 200, 200, s)

def monocyte():
    s = P(blob(100, 100, 84, 82, 12, 0.03, 61), '#dbe8f7', '#5a85b0', 4)
    s += hl(62, 52, 20, 8, -40, 0.45)
    s += P(smooth_closed(bean_pts(98, 112, 56, 42, 0.7)), NUC, NUC_S, 3)
    s += chromatin(98, 116, 40, 9)
    s += granules(100, 60, 22, 6, 4, '#a9c2e0', None, 2, 3)
    save(CAT, 'monocyte', 'Monocyte', ['myeloid', 'blood', 'kidney-shaped nucleus', 'innate immunity', 'PBMC'], 200, 200, s)

def domain_ell(cx, cy, rx, ry, ang, fill, stroke):
    return E(cx, cy, rx, ry, fill, stroke, 3, ang)

def igg_parts(hx, hy, scale=1.0):
    HS, LS = '#2f5f9e', '#4a7cb8'
    s = ''
    sc = scale
    hinge = ''
    arm = []
    for side in (-1, 1):
        ang = math.radians(-90 + side*42)
        u = (math.cos(ang), math.sin(ang))
        n = (-u[1], u[0])
        if n[0]*side < 0: n = (-n[0], -n[1])
        rotd = math.degrees(ang)
        base = (hx + side*9*sc, hy + 2*sc)
        hinge += f'M{f(hx + side*11*sc)},{f(hy + 18*sc)}L{f(base[0] + u[0]*8*sc - n[0]*6*sc)},{f(base[1] + u[1]*8*sc - n[1]*6*sc)}'
        for t, nm in ((20, 'C'), (49, 'V')):
            hcx = base[0] + u[0]*t*sc - n[0]*6*sc; hcy = base[1] + u[1]*t*sc - n[1]*6*sc
            lcx = base[0] + u[0]*t*sc + n[0]*17*sc; lcy = base[1] + u[1]*t*sc + n[1]*17*sc
            arm.append(domain_ell(lcx, lcy, 15*sc, 10.5*sc, rotd, LC, LS))
            arm.append(domain_ell(hcx, hcy, 15*sc, 10.5*sc, rotd, HC, HS))
    s += tube(hinge, 5*sc, HC, HS, 5)
    for side in (-1, 1):
        for y in (32, 62):
            s += domain_ell(hx + side*11.5*sc, hy + y*sc, 11.5*sc, 15.5*sc, 0, HC, HS)
    s += ''.join(arm)
    s += L(hx - 5*sc, hy + 6*sc, hx + 5*sc, hy + 6*sc, '#f2c14e', 3*sc)
    s += L(hx - 5*sc, hy + 12*sc, hx + 5*sc, hy + 12*sc, '#f2c14e', 3*sc)
    return s

def igg():
    s = G(igg_parts(100, 90), 'translate(100 111) scale(1.25) translate(-100 -111)')
    save(CAT, 'antibody-igg', 'Antibody (IgG)', ['immunoglobulin', 'IgG', 'antibody', 'Y-shaped', 'heavy chain', 'light chain', 'Fab', 'Fc'], 200, 200, s)

def igm():
    HS = '#2f5f9e'
    cx, cy = 110, 110
    mono = (tube('M-6,-22L-6,-46M6,-22L6,-46', 7, HC, HS, 5) +
            tube('M-6,-46L-24,-74M6,-46L24,-74', 7, HC, HS, 5) +
            tube('M-16,-50L-32,-76M16,-50L32,-76', 6, LC, '#4a7cb8', 5))
    s = ''
    for k in range(5):
        s += f'<g transform="rotate({k*72} {cx} {cy}) translate({cx} {cy})">{mono}</g>'
    s += C(cx, cy, 18, '#dbe8f7', HS, 3)
    s += E(cx + 18*math.cos(math.radians(54)), cy + 18*math.sin(math.radians(54)), 7, 5, '#f2c14e', '#b38a1f', 2, 54)
    save(CAT, 'antibody-igm', 'Antibody (IgM pentamer)', ['immunoglobulin M', 'IgM', 'pentamer', 'J chain', 'antibody'], 220, 220, s)

def antigen():
    ds = [blob(100, 100, 60, 52, 9, 0.12, 33)]
    for (x, y, r) in [(52, 70, 22), (148, 82, 20), (110, 150, 22), (60, 136, 18), (128, 50, 18)]:
        ds.append(circle_d(x, y, r))
    s = union(ds, '#f7c46b', '#c98a2a')
    s += hl(76, 70, 18, 8, -30, 0.4)
    for (x, y, r) in [(46, 64, 9), (156, 80, 8), (114, 158, 9)]:
        s += C(x, y, r, '#e0726b', '#a83232', 2.5)
    save(CAT, 'antigen', 'Antigen', ['epitope', 'immunogen', 'foreign protein', 'target'], 200, 200, s)

PRO2, PRO2_S = '#b8a6e6', '#6f58a8'

def mhc_i():
    s = bilayer(8, 192, 146, 30, 5)
    s += R(90, 132, 12, 56, 6, PRO, PRO_S, 3)
    s += domain_ell(94, 116, 21, 19, 0, PRO, PRO_S)
    s += C(132, 122, 16, '#c9e2a8', '#6a9e45', 3)
    s += domain_ell(76, 72, 22, 19, -12, PRO, PRO_S)
    s += domain_ell(120, 70, 22, 19, 12, PRO, PRO_S)
    s += R(84, 46, 30, 11, 5.5, '#e0726b', '#a83232', 2.5)
    s += hl(70, 64, 10, 4, -20, 0.4)
    save(CAT, 'mhc-class-i', 'MHC class I', ['MHC-I', 'HLA-A', 'HLA-B', 'HLA-C', 'antigen presentation', 'beta-2 microglobulin', 'peptide-MHC'], 200, 200, s)

def mhc_ii():
    s = bilayer(8, 192, 146, 30, 5)
    s += R(74, 128, 12, 60, 6, PRO, PRO_S, 3)
    s += R(114, 128, 12, 60, 6, PRO2, PRO2_S, 3)
    s += domain_ell(80, 114, 18, 19, 0, PRO, PRO_S)
    s += domain_ell(120, 114, 18, 19, 0, PRO2, PRO2_S)
    s += domain_ell(78, 72, 21, 19, -12, PRO, PRO_S)
    s += domain_ell(122, 72, 21, 19, 12, PRO2, PRO2_S)
    s += R(82, 46, 36, 11, 5.5, '#e0726b', '#a83232', 2.5)
    save(CAT, 'mhc-class-ii', 'MHC class II', ['MHC-II', 'HLA-DR', 'antigen presentation', 'APC', 'CD4', 'peptide-MHC'], 200, 200, s)

def tcr():
    s = bilayer(8, 192, 146, 30, 5)
    s += R(78, 120, 11, 68, 5.5, HC, '#2f5f9e', 3)
    s += R(111, 120, 11, 68, 5.5, LC, '#4a7cb8', 3)
    s += domain_ell(84, 106, 17, 20, 0, HC, '#2f5f9e')
    s += domain_ell(116, 106, 17, 20, 0, LC, '#4a7cb8')
    s += domain_ell(84, 64, 17, 21, -6, HC, '#2f5f9e')
    s += domain_ell(116, 64, 17, 21, 6, LC, '#4a7cb8')
    s += L(94, 126, 106, 126, '#f2c14e', 3)
    s += hl(78, 54, 7, 4, -20, 0.4) + hl(110, 54, 7, 4, -20, 0.4)
    save(CAT, 'tcr', 'T cell receptor (TCR)', ['TCR', 'alpha beta TCR', 'antigen receptor', 'T cell', 'membrane protein'], 200, 200, s)

def cytokine():
    rnd = random.Random(8)
    s = ''
    pts = [(70, 70, 16), (110, 60, 13), (140, 92, 17), (92, 104, 18), (60, 124, 13), (118, 136, 15), (152, 140, 11), (86, 150, 10), (44, 92, 10), (130, 40, 9), (166, 110, 9)]
    for (x, y, r) in pts:
        s += C(x, y, r, '#f7a072', '#c4622d', 3)
        s += hl(x - r*0.35, y - r*0.4, r*0.35, r*0.18, -35, 0.45)
    save(CAT, 'cytokine', 'Cytokines', ['interleukin', 'chemokine', 'interferon', 'signaling molecules', 'secreted factors'], 200, 190, s)

def complement():
    S, F = '#4a63a8', '#b5c7f0'
    s = ''
    tips = []
    for k in range(6):
        a = math.radians(-90 + (k - 2.5)*24)
        tx, ty = 100 + 90*math.cos(a)*1.0, 150 + 110*math.sin(a)
        tips.append((tx, ty))
        s += tube(f'M100,186L100,140Q{f(100 + (tx-100)*0.25)},{f(110)} {f(tx)},{f(ty)}', 4, F, S, 4)
    s += R(91, 132, 18, 56, 9, F, S, 3)
    for (tx, ty) in tips:
        for j in range(3):
            b = math.radians(j*120 - 90)
            s += C(tx + 7*math.cos(b), ty + 7*math.sin(b), 8, '#8da7e6', S, 2.5)
    save(CAT, 'complement-c1q', 'Complement C1q', ['complement', 'C1q', 'classical pathway', 'innate immunity', 'bouquet'], 200, 200, s)

def run():
    t_cell(); b_cell(); car_t(); plasma_cell(); nk_cell(); macrophage(); dendritic(); neutrophil(); eosinophil(); mast_cell()
    monocyte(); igg(); igm(); antigen(); mhc_i(); mhc_ii(); tcr(); cytokine(); complement()
