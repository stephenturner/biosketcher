from lib import *
CAT = 'Microbes'

def wavy(x0, y0, ang, length, amp, waves, n=40):
    pts = []
    a = math.radians(ang)
    for i in range(n+1):
        t = i/n
        along = t*length; off = amp*math.sin(t*waves*2*math.pi)*min(1, t*4)
        pts.append((x0 + along*math.cos(a) - off*math.sin(a), y0 + along*math.sin(a) + off*math.cos(a)))
    return smooth_open(pts)

def rod(cx, cy, Ln, W, ang, fill=BAC, stroke=BAC_S, sw=SW, hlt=True):
    s = R(cx - Ln/2, cy - W/2, Ln, W, W/2, fill, stroke, sw)
    if hlt: s += R(cx - Ln/2 + W*0.35, cy - W*0.32, Ln - W*0.7, W*0.18, W*0.09, '#ffffff', None, extra='fill-opacity="0.4"')
    return G(s, f'rotate({f(ang)} {f(cx)} {f(cy)})') if ang else s

def coccus(x, y, r, fill=BAC, stroke=BAC_S, sw=SW):
    return C(x, y, r, fill, stroke, sw) + hl(x - r*0.35, y - r*0.4, r*0.38, r*0.2, -35, 0.45)

def bacillus():
    s = ''
    s += P(wavy(186, 66, 0, 46, 6, 2.2), None, BAC_S, 2.5)
    s += P(wavy(186, 74, 10, 44, 6, 2.0), None, BAC_S, 2.5)
    s += P(wavy(34, 70, 180, 30, 5, 1.5), None, BAC_S, 2.5)
    s += rod(110, 70, 160, 62, 0)
    s += E(84, 74, 16, 9, '#8cc26f', None) + E(130, 66, 14, 8, '#8cc26f', None)
    save(CAT, 'bacillus', 'Rod bacterium (bacillus)', ['bacteria', 'bacillus', 'rod-shaped', 'prokaryote', 'flagella', 'microbe'], 240, 140, s)

def coccus_icon():
    s = coccus(100, 100, 80)
    save(CAT, 'coccus', 'Coccus', ['bacteria', 'coccus', 'spherical bacterium', 'prokaryote'], 200, 200, s)

def diplococcus():
    s = coccus(68, 80, 54) + coccus(152, 80, 54)
    save(CAT, 'diplococcus', 'Diplococcus', ['bacteria', 'diplococci', 'Neisseria', 'pneumococcus', 'paired cocci'], 220, 160, s)

def streptococcus():
    s = ''
    pts = [(24, 70), (58, 56), (94, 52), (130, 60), (164, 76), (198, 86), (230, 80)]
    for (x, y) in pts:
        s += coccus(x, y, 19.5)
    save(CAT, 'streptococcus', 'Streptococcus (chain)', ['bacteria', 'streptococci', 'chain of cocci', 'Gram-positive'], 254, 130, s)

def staphylococcus():
    s = ''
    pos = [(70, 60), (106, 52), (142, 64), (52, 94), (88, 90), (124, 96), (158, 100), (72, 126), (108, 130), (142, 134), (96, 162)]
    for (x, y) in pos:
        s += coccus(x, y, 20)
    save(CAT, 'staphylococcus', 'Staphylococcus (cluster)', ['bacteria', 'staphylococci', 'grape-like cluster', 'Gram-positive', 'MRSA'], 210, 210, s)

def spirillum():
    pts = [(x, 60 + 32*math.sin((x-20)/180*2.5*2*math.pi)) for x in range(20, 221, 4)]
    d = smooth_open(pts)
    s = tube(d, 22, BAC, BAC_S, 7)
    s += P(d, None, '#ffffff', 4, 'stroke-opacity="0.3" transform="translate(-2 -4)"')
    s += P(wavy(220, 60, 20, 18, 3, 1.2), None, BAC_S, 2.2) + P(wavy(20, 60, 200, 18, 3, 1.2), None, BAC_S, 2.2)
    save(CAT, 'spirillum', 'Spirillum', ['spiral bacterium', 'spirochete', 'helical bacteria', 'Helicobacter', 'Campylobacter'], 240, 120, s)

def ecoli():
    s = ''
    rnd = random.Random(3)
    cx, cy, LL, W = 116, 72, 150, 58
    for i in range(26):
        t = i/26*2*math.pi
        x = cx + (LL/2)*math.cos(t)*1.04; y = cy + (W/2)*math.sin(t)*1.06
        nx, ny = math.cos(t)/(LL/2), math.sin(t)/(W/2)
        ln = math.hypot(nx, ny); nx, ny = nx/ln, ny/ln
        ll = rnd.uniform(9, 14)
        s += L(x, y, x + nx*ll, y + ny*ll, BAC_S, 2)
    s += P(wavy(190, 70, 8, 44, 5, 2.4), None, BAC_S, 2.5)
    s += rod(cx, cy, LL, W, 0, '#b9dd9c', BAC_S)
    s += P(smooth_closed(blob_pts(110, 74, 34, 12, 8, 0.25, 4)), None, '#7fb562', 2.5)
    save(CAT, 'e-coli', 'E. coli (with pili)', ['Escherichia coli', 'bacteria', 'pili', 'fimbriae', 'Gram-negative', 'rod'], 240, 140, s)

def biofilm():
    s = R(6, 132, 228, 18, 4, '#d8cdbd', '#9c8b72', 3)
    s += P('M14,134C14,90 40,52 80,52C100,30 150,30 170,58C210,60 228,100 226,134Z', '#f6ecc4', '#c7ad55', 3, 'fill-opacity="0.9"')
    rnd = random.Random(5)
    items = [(40, 116, 20), (64, 100, -30), (92, 120, 10), (110, 86, 60), (140, 110, -10), (166, 92, 25), (196, 118, -40), (130, 60, 0), (82, 72, -15), (180, 72, 40), (152, 132, 0)]
    for (x, y, a) in items:
        s += rod(x, y, 26, 11, a, sw=2.2, hlt=False)
    for (x, y) in [(56, 128), (122, 130), (100, 104), (150, 78), (204, 98), (70, 88), (112, 54), (170, 116)]:
        s += C(x, y, 5.5, '#f29b9b', '#b94a4a', 1.8)
    save(CAT, 'biofilm', 'Biofilm', ['bacterial community', 'EPS matrix', 'extracellular polymeric substance', 'surface colonization'], 240, 156, s)

def yeast():
    Y, YS = '#f3dfa2', '#bf9a3e'
    ds = [ellipse_d(86, 108, 68, 58), ellipse_d(160, 52, 32, 28)]
    s = union(ds, Y, YS)
    s += C(68, 94, 16, '#cfe8f5', '#6aa6c8', 2.2)
    s += C(98, 124, 16, NUC, NUC_S, 2.5)
    s += E(46, 140, 8, 5, '#e6c77a', YS, 1.8, 30)
    s += hl(56, 74, 18, 7, -35, 0.45) + hl(152, 38, 8, 4, -35, 0.45)
    save(CAT, 'yeast', 'Yeast (budding)', ['Saccharomyces', 'budding yeast', 'fungus', 'fungi', 'S. cerevisiae'], 200, 180, s)

def hyphae():
    H, HS = '#ecdcb8', '#a8875a'
    paths = ['M10,150C50,140 80,120 110,100S170,70 230,60', 'M110,100C116,70 112,44 124,14', 'M60,132C50,110 36,96 18,84',
             'M170,72C190,92 200,118 222,130', 'M150,80C160,56 176,40 196,26']
    s = ''.join(P(d, None, HS, 18) for d in paths) + ''.join(P(d, None, H, 12) for d in paths)
    for (x, y, a) in [(40, 143, 75), (88, 116, 60), (140, 84, 70), (200, 64, 80), (114, 60, 5), (40, 103, -50), (190, 102, 40), (168, 50, -55)]:
        s += f'<g transform="translate({x} {y}) rotate({a})">' + L(-6, 0, 6, 0, HS, 2.2) + '</g>'
    for (x, y) in [(124, 12), (230, 60), (18, 84), (222, 130), (196, 26)]:
        s += C(x, y, 9, '#d9c08a', HS, 2.5)
    save(CAT, 'fungal-hyphae', 'Fungal hyphae', ['mycelium', 'fungi', 'filamentous fungus', 'mold', 'septate hyphae', 'Aspergillus'], 240, 160, s)

def spikes(cx, cy, R0, n, L1, knob, stem=VIR_S, tip=TIP, tip_s='#c9a227', phase=0, sw=3, shape='ball'):
    s = ''
    for i in range(n):
        a = math.radians(phase + i*360/n)
        x0, y0 = cx + R0*math.cos(a), cy + R0*math.sin(a)
        x1, y1 = cx + (R0 + L1)*math.cos(a), cy + (R0 + L1)*math.sin(a)
        s += L(x0, y0, x1, y1, stem, sw)
        if shape == 'ball':
            s += C(x1, y1, knob, tip, tip_s, 2)
        elif shape == 'club':
            s += E(x1 + knob*0.4*math.cos(a), y1 + knob*0.4*math.sin(a), knob*1.2, knob*0.85, tip, tip_s, 2, math.degrees(a) + 90)
    return s

def hexagon(cx, cy, r, rotdeg=0):
    return [(cx + r*math.cos(math.radians(rotdeg + 60*i)), cy + r*math.sin(math.radians(rotdeg + 60*i))) for i in range(6)]

def virus_generic():
    s = spikes(100, 100, 60, 12, 26, 7, phase=0)
    hx = hexagon(100, 100, 68, 0)
    s += P(poly(hx), VIR, VIR_S, 4)
    inner = hexagon(100, 100, 30, 30)
    s += P(poly(inner), '#f5b3b3', '#d27272', 2)
    for i in range(6):
        s += L(hx[i][0], hx[i][1], inner[i][0] if False else inner[(i) % 6][0], inner[i % 6][1], '#d27272', 2)
    s += hlp(poly([hx[3], hx[4], inner[3], inner[2]]), 0.25)
    save(CAT, 'virus', 'Virus (icosahedral)', ['virion', 'viral particle', 'icosahedral capsid', 'pathogen', 'virus'], 200, 200, s)

def coronavirus():
    s = spikes(100, 100, 62, 16, 22, 8, shape='club')
    s += C(100, 100, 66, VIR, VIR_S, 4)
    for (x, y) in [(76, 84), (118, 72), (128, 118), (86, 124), (100, 98), (60, 110), (140, 94)]:
        s += C(x, y, 5, '#e47c7c', None)
    for a in range(10, 360, 45):
        x, y = 100 + 56*math.cos(math.radians(a)), 100 + 56*math.sin(math.radians(a))
        s += C(x, y, 3.5, '#f7d26b', '#c9a227', 1.2)
    s += hl(76, 70, 20, 9, -38, 0.4)
    save(CAT, 'coronavirus', 'Coronavirus', ['SARS-CoV-2', 'COVID-19', 'spike protein', 'virion', 'betacoronavirus'], 200, 200, s)

def influenza():
    s = ''
    for i in range(18):
        a = math.radians(i*20)
        x0, y0 = 100 + 62*math.cos(a), 100 + 62*math.sin(a)
        x1, y1 = 100 + 86*math.cos(a), 100 + 86*math.sin(a)
        if i % 2 == 0:
            s += L(x0, y0, x1, y1, '#7bb661', 7) + L(x0, y0, x1, y1, '#a8d58b', 3.5)
        else:
            s += L(x0, y0, x1 - 6*math.cos(a), y1 - 6*math.sin(a), '#9a7bc4', 2.5)
            s += f'<g transform="translate({f(x1 - 6*math.cos(a))} {f(y1 - 6*math.sin(a))}) rotate({f(math.degrees(a) + 90)})">' + P('M-7,0Q-7,-9 0,-9Q7,-9 7,0Z', '#c7b3e6', '#7d62a8', 2) + '</g>'
    s += C(100, 100, 64, VIR, VIR_S, 4)
    for k, (x, y, a) in enumerate([(84, 84, 30), (112, 80, -20), (120, 110, 60), (88, 116, -40), (100, 98, 90), (70, 102, 80), (128, 92, 10), (104, 128, 0)]):
        s += R(x - 9, y - 3, 18, 6, 3, '#e8b84a', '#b38a1f', 1.5, a)
    s += hl(74, 70, 18, 8, -38, 0.4)
    save(CAT, 'influenza-virus', 'Influenza virion', ['flu', 'influenza A', 'hemagglutinin', 'neuraminidase', 'HA', 'NA', 'orthomyxovirus'], 200, 200, s)

def hiv():
    s = spikes(100, 100, 64, 12, 18, 7, stem='#b94a4a', tip='#a8d58b', tip_s='#5e9a44', phase=10)
    s += C(100, 100, 68, '#f7c6c6', VIR_S, 4)
    s += C(100, 100, 59, None, '#e9a0a0', 2)
    s += P('M78,58L122,58L136,138Q100,152 64,138Z', '#f7d26b', '#b38a1f', 3)
    s += P('M90,82c6,-8 12,8 18,0s12,8 18,0', None, RNA, 3) + P('M86,104c6,-8 12,8 18,0s12,8 18,0', None, RNA, 3)
    s += C(100, 126, 6, '#8cc0e8', '#3d7cb8', 2)
    save(CAT, 'hiv', 'HIV virion', ['HIV-1', 'retrovirus', 'lentivirus', 'conical capsid', 'gp120', 'AIDS'], 200, 200, s)

def phage():
    head = [(100, 10), (136, 30), (136, 70), (100, 90), (64, 70), (64, 30)]
    s = ''
    for side in (-1, 1):
        for k, (dx, dy) in enumerate([(52, 22), (64, 30)]):
            pass
    legs = ['M90,176L56,196L44,234', 'M110,176L144,196L156,234', 'M94,178L72,206L76,238', 'M106,178L128,206L124,238']
    s += ''.join(P(d, None, '#4d6aa8', 4) for d in legs)
    s += R(88, 96, 24, 74, 6, '#9fb7e3', '#4d6aa8', 3)
    for y in range(104, 166, 9):
        s += L(90, y, 110, y, '#4d6aa8', 2)
    s += R(84, 88, 32, 10, 4, '#c7d5f2', '#4d6aa8', 3)
    s += P(poly([(76, 170), (124, 170), (116, 182), (84, 182)]), '#c7d5f2', '#4d6aa8', 3)
    s += P(poly(head), '#c7d5f2', '#4d6aa8', 4)
    s += P(poly([(100, 10), (136, 30), (100, 50), (64, 30)]), '#dfe7f8', '#4d6aa8', 2)
    s += L(100, 50, 100, 90, '#4d6aa8', 2)
    save(CAT, 'bacteriophage', 'Bacteriophage (T4)', ['phage', 'T4', 'bacterial virus', 'tail fibers', 'phage therapy'], 200, 246, G(s, 'translate(0 2)'))

def ico_face(cx, cy, r, fill, stroke, light, sw=4):
    hx = hexagon(cx, cy, r, 30)
    s = P(poly(hx), fill, stroke, sw)
    tv = hexagon(cx, cy, r*0.5, 30)
    tri = [tv[1], tv[3], tv[5]]
    for j in range(3):
        k = 2*j + 1
        s += P(poly([tri[j], hx[k], hx[(k+1) % 6]]), '#ffffff', None, extra='fill-opacity="0.16"') if j == 2 else ''
    s += P(poly(tri), light, stroke, 2)
    for j in range(3):
        k = 2*j + 1
        for m in (k-1, k, k+1):
            v = hx[m % 6]
            s += L(tri[j][0], tri[j][1], v[0], v[1], stroke, 2)
    s += hlp(poly([tri[0], tri[1], tri[2]]), 0.0)
    return s, hx

def adenovirus():
    s = ''
    hx = hexagon(100, 100, 62, 30)
    for (x, y) in hx:
        a = math.atan2(y - 100, x - 100)
        x1, y1 = 100 + 92*math.cos(a), 100 + 92*math.sin(a)
        s += L(x, y, x1, y1, '#b94a4a', 3)
        s += C(x1, y1, 7, TIP, '#c9a227', 2)
    body, _ = ico_face(100, 100, 66, VIR, VIR_S, '#f5b3b3')
    s += body
    for (x, y) in hx:
        s += C(x, y, 5, '#d66a6a', VIR_S, 2)
    save(CAT, 'adenovirus', 'Adenovirus', ['adenoviral vector', 'icosahedral', 'penton fiber', 'gene therapy vector', 'DNA virus'], 200, 200, s)

def aav():
    body, hx = ico_face(100, 100, 80, '#9fd3c7', '#3f8f80', '#c4e6de')
    s = body
    save(CAT, 'aav', 'AAV capsid', ['adeno-associated virus', 'AAV vector', 'gene therapy', 'capsid', 'parvovirus'], 200, 200, s)

def lentivirus():
    s = spikes(100, 100, 64, 14, 16, 6.5, stem='#b94a4a', tip='#8cc0e8', tip_s='#3d7cb8')
    s += C(100, 100, 68, '#f7c6c6', VIR_S, 4)
    s += C(100, 100, 59, None, '#e9a0a0', 2)
    s += P(poly(hexagon(100, 100, 38, 0)), '#f7d26b', '#b38a1f', 3)
    s += P('M80,90c5,-8 10,8 15,0s10,8 15,0s10,8 15,0', None, RNA, 3) + P('M80,110c5,-8 10,8 15,0s10,8 15,0s10,8 15,0', None, RNA, 3)
    save(CAT, 'retrovirus', 'Retrovirus / lentiviral vector', ['lentivirus', 'retrovirus', 'lentiviral vector', 'viral vector', 'envelope', 'RNA genome'], 200, 200, s)

def arrow_arc(cx, cy, r, a0, a1, w, fill, stroke):
    d = arc_d(cx, cy, r, a0, a1 - 6)
    s = P(d, None, stroke, w + 5, 'stroke-linecap="butt"') + P(d, None, fill, w, 'stroke-linecap="butt"')
    a = math.radians(a1)
    am = math.radians(a1 - 7)
    tip = (cx + r*math.cos(a), cy + r*math.sin(a))
    o = (cx + (r + w)*math.cos(am), cy + (r + w)*math.sin(am))
    i = (cx + (r - w)*math.cos(am), cy + (r - w)*math.sin(am))
    s += P(poly([o, tip, i]), fill, stroke, 2.5)
    return s

def plasmid():
    s = C(100, 100, 74, None, D1, 5) + C(100, 100, 66, None, D2, 5)
    s += arrow_arc(100, 100, 70, -80, 10, 12, '#7cc27a', '#3f8a3c')
    s += arrow_arc(100, 100, 70, 40, 110, 12, '#f2c14e', '#b38a1f')
    s += arrow_arc(100, 100, 70, 150, 200, 12, '#e58a2f', '#a85a14')
    s += R(78, 18, 16, 20, 3, '#c7b3e6', '#7d62a8', 2.5, -15)
    save(CAT, 'plasmid', 'Plasmid', ['plasmid map', 'circular DNA', 'vector', 'cloning', 'expression vector', 'origin'], 200, 200, s)

def archaea():
    A, AS = '#f2cd8a', '#b8862f'
    d = blob(100, 100, 76, 66, 7, 0.16, 12)
    s = P(d, A, AS, 4)
    s += P(blob(100, 100, 68, 58, 7, 0.16, 12), None, '#d9a952', 2.5, 'stroke-dasharray="2 6"')
    s += P(wavy(160, 70, -30, 34, 5, 1.6), None, AS, 2.5)
    s += P(smooth_closed(blob_pts(96, 104, 30, 14, 8, 0.25, 6)), None, '#cf9b44', 2.5)
    s += hl(70, 66, 18, 7, -30, 0.45)
    save(CAT, 'archaea', 'Archaeon', ['archaea', 'archaeon', 'Sulfolobus', 'extremophile', 'prokaryote', 'S-layer'], 200, 200, s)

def amoeba():
    A, AS = '#d6eabf', '#6f9a3e'
    ds = [blob(100, 104, 52, 46, 9, 0.12, 2)]
    for p, w0, w1 in [([(70, 90), (40, 64), (18, 52)], 40, 20), ([(130, 80), (160, 50), (172, 26)], 34, 18),
                      ([(140, 130), (170, 150), (186, 160)], 30, 18), ([(80, 140), (60, 168), (52, 186)], 30, 16)]:
        ds.append(taper(p, w0, w1))
    for (x, y, r) in [(18, 52, 10), (172, 26, 9), (186, 160, 9), (52, 186, 8)]:
        ds.append(circle_d(x, y, r))
    s = union(ds, A, AS)
    s += C(96, 106, 18, NUC, NUC_S, 2.5) + C(99, 103, 5, '#9d85c9')
    s += C(128, 104, 11, '#f6edc8', '#b5a259', 2) + C(132, 106, 4, '#c9a96e')
    s += C(70, 126, 9, '#cfe8f5', '#6aa6c8', 2) + C(118, 70, 7, '#f6edc8', '#b5a259', 2)
    s += hl(76, 84, 12, 5, -35, 0.45)
    save(CAT, 'amoeba', 'Amoeba (protozoan)', ['protozoan', 'protist', 'pseudopodia', 'Amoeba proteus', 'Entamoeba'], 200, 200, s)

def paramecium():
    PA, PS = '#cfe6f3', '#4f86a8'
    pts = [(14, 70), (30, 44), (70, 30), (120, 34), (170, 30), (210, 42), (228, 70), (210, 98), (170, 108), (132, 96), (112, 102), (70, 110), (30, 98)]
    d = smooth_closed(pts)
    cil = ''
    for t in range(0, 360, 9):
        a = math.radians(t)
        x = 121 + 108*math.cos(a); y = 70 + 40*math.sin(a)
        nx, ny = math.cos(a)/108, math.sin(a)/40; ln = math.hypot(nx, ny); nx, ny = nx/ln, ny/ln
        cil += L(x + nx*1, y + ny*1, x + nx*9, y + ny*9, PS, 1.6)
    s = cil + P(d, PA, PS, 3.5)
    s += P('M132,96Q126,72 104,74', None, PS, 2.5)
    s += E(116, 62, 26, 14, NUC, NUC_S, 2.5, -8) + C(132, 58, 5, '#9d85c9', NUC_S, 1.5)
    for cx in (48, 192):
        s += C(cx, 66, 7, '#ffffff', PS, 2)
        for k in range(6):
            a = math.radians(k*60)
            s += L(cx + 8*math.cos(a), 66 + 8*math.sin(a), cx + 15*math.cos(a), 66 + 15*math.sin(a), '#7fb0cf', 2)
    for (x, y) in [(84, 84), (156, 84), (92, 52), (166, 50)]:
        s += C(x, y, 5, '#f6edc8', '#b5a259', 1.6)
    s += hl(70, 44, 26, 5, -8, 0.4)
    save(CAT, 'paramecium', 'Paramecium', ['ciliate', 'protozoan', 'protist', 'cilia', 'contractile vacuole'], 242, 140, s)

def diatom():
    DI, DS = '#ecd690', '#a98a35'
    s = C(100, 100, 84, DI, DS, 4)
    s += C(100, 100, 72, None, '#c9ab55', 2)
    for k in range(24):
        a = math.radians(k*15)
        s += L(100 + 18*math.cos(a), 100 + 18*math.sin(a), 100 + 70*math.cos(a), 100 + 70*math.sin(a), '#c9ab55', 1.6)
        for rr in (32, 46, 60):
            b = a + math.radians(7.5)
            s += C(100 + rr*math.cos(b), 100 + rr*math.sin(b), 1.6 + rr*0.03, '#b39a48')
    s += C(100, 100, 16, '#f6e7b4', DS, 2.5)
    s += hl(66, 60, 22, 9, -38, 0.35)
    save(CAT, 'diatom', 'Diatom', ['algae', 'phytoplankton', 'frustule', 'centric diatom', 'silica'], 200, 200, s)

def run():
    bacillus(); coccus_icon(); diplococcus(); streptococcus(); staphylococcus(); spirillum(); ecoli(); biofilm(); yeast(); hyphae()
    virus_generic(); coronavirus(); influenza(); hiv(); phage(); adenovirus(); aav(); lentivirus(); plasmid(); archaea(); amoeba(); paramecium(); diatom()
