from lib import *
from organelles import ribosome_shape
from microbes import hexagon
CAT = 'Molecules'

D1S, D2S = '#2f5f9e', '#a84640'
D1B, D2B, D1BS, D2BS = '#3f72ad', '#c75f59', '#264f85', '#8e3a35'
RNA_S = '#a85a14'

def helix(length, A, period, mapf, step=10, w=7, phase=0.0, rung=True, colors=None):
    colors = colors or [((D1, D1S), (D1B, D1BS)), ((D2, D2S), (D2B, D2BS))]
    segs = {0: [], 1: []}
    for k in (0, 1):
        sgn = 1 if k == 0 else -1
        cur = []; prev = None
        t = 0.0
        while t <= length + 0.01:
            th = 2*math.pi*t/period + phase
            off = sgn*A*math.sin(th); dep = sgn*math.cos(th)
            p = mapf(t, off)
            front = dep >= 0
            if prev is not None and front != prev:
                cur.append(p); segs[k].append((prev, cur)); cur = [p]
            else:
                cur.append(p)
            prev = front; t += 2
        segs[k].append((prev, cur))
    back, front = '', ''
    for k in (0, 1):
        for fr, pts in segs[k]:
            if len(pts) < 2: continue
            d = 'M' + 'L'.join(pt(q) for q in pts)
            (fc, sc) = colors[k][0] if fr else colors[k][1]
            seg = P(d, None, sc, w + 5) + P(d, None, fc, w)
            if fr: front += seg
            else: back += seg
    rungs = ''
    if rung:
        i = 0
        t = step/2
        while t < length:
            th = 2*math.pi*t/period + phase
            off = A*math.sin(th)
            if abs(off) > 5:
                a = mapf(t, off); b = mapf(t, -off); m = ((a[0]+b[0])/2, (a[1]+b[1])/2)
                c1, c2 = (BP1, BP2) if i % 2 == 0 else (BP2, BP1)
                rungs += L(a[0], a[1], m[0], m[1], c1, 4.5) + L(m[0], m[1], b[0], b[1], c2, 4.5)
            i += 1; t += step
    return back + rungs + front

def dna_helix():
    s = helix(196, 34, 98, lambda t, o: (60 + o, 12 + t), 9.8, phase=0.0)
    save(CAT, 'dna-double-helix', 'DNA double helix', ['DNA', 'double helix', 'genome', 'nucleic acid', 'base pairs', 'genetics'], 120, 220, s)

def dna_segment():
    s = helix(208, 28, 104, lambda t, o: (16 + t, 50 + o), 10.4, phase=0.0)
    save(CAT, 'dna-segment', 'DNA segment (horizontal)', ['DNA', 'double helix', 'dsDNA', 'nucleic acid', 'base pairs'], 240, 100, s)

BASES = [(BP1, '#b38a1f'), (BP2, '#3f8a3c'), ('#7fb0e6', D1S), ('#ef8f88', D2S)]

def rna_strand():
    pts = [(x, 34 + 9*math.sin(x/22)) for x in range(14, 229, 4)]
    s = ''
    rnd = random.Random(4)
    for i, x in enumerate(range(22, 224, 14)):
        y = 34 + 9*math.sin(x/22)
        c = BASES[rnd.randrange(4)]
        s += L(x, y, x, y + 26, c[1], 9) + L(x, y, x, y + 26, c[0], 5)
    s += tube(smooth_open(pts), 7, RNA, RNA_S, 5)
    save(CAT, 'rna-strand', 'RNA (single strand)', ['RNA', 'ssRNA', 'nucleic acid', 'transcript', 'bases'], 240, 80, s)

def mrna():
    s = ''
    s += tube('M30,44L214,44', 5, RNA, RNA_S, 5)
    s += R(64, 33, 96, 22, 11, '#f7b977', RNA_S, 3)
    for x in range(76, 152, 12):
        s += L(x, 37, x, 51, '#e58a2f', 2)
    for i in range(6):
        s += C(176 + i*9.5, 44, 4.5, BP1, '#b38a1f', 1.8)
    s += L(20, 44, 30, 44, '#7d62a8', 4)
    s += C(16, 44, 9, '#b39ddb', '#6f58a8', 2.5)
    save(CAT, 'mrna', 'mRNA (5\' cap and poly-A tail)', ['messenger RNA', 'mRNA', 'transcript', '5 prime cap', 'poly-A tail', 'coding sequence', 'UTR'], 240, 88, s)

def ladder(x0, y0, x1, y1, n, gap=7):
    dx, dy = x1 - x0, y1 - y0; ln = math.hypot(dx, dy); nx, ny = -dy/ln*gap, dx/ln*gap
    s = ''
    for i in range(n):
        t = (i + 0.5)/n
        x, y = x0 + dx*t, y0 + dy*t
        c1, c2 = (BP1, BP2) if i % 2 else (BP2, BP1)
        s += L(x + nx, y + ny, x, y, c1, 3.5) + L(x, y, x - nx, y - ny, c2, 3.5)
    a = f'M{f(x0 + nx)},{f(y0 + ny)}L{f(x1 + nx)},{f(y1 + ny)}'
    b = f'M{f(x0 - nx)},{f(y0 - ny)}L{f(x1 - nx)},{f(y1 - ny)}'
    return s, a + b

def trna():
    J = (100, 92)
    g = 9
    stems = [(-90, 52, 0, 6), (10, 34, 20, 3), (90, 40, 20, 4), (170, 34, 20, 3)]
    path, rungs = '', ''
    starts = []
    anticodon = None
    for (ang, Ls, lr, nr) in stems:
        u = (math.cos(math.radians(ang)), math.sin(math.radians(ang)))
        n = (-u[1], u[0])
        j0 = (J[0] + u[0]*14, J[1] + u[1]*14)
        A0 = (j0[0] + n[0]*g, j0[1] + n[1]*g); B0 = (j0[0] - n[0]*g, j0[1] - n[1]*g)
        A1 = (A0[0] + u[0]*Ls, A0[1] + u[1]*Ls); B1 = (B0[0] + u[0]*Ls, B0[1] + u[1]*Ls)
        starts.append((A0, B0))
        path += f'M{pt(A0)}L{pt(A1)}M{pt(B0)}L{pt(B1)}'
        for i in range(nr):
            t = (i + 0.6)/nr*Ls
            pa = (A0[0] + u[0]*t, A0[1] + u[1]*t); pb = (B0[0] + u[0]*t, B0[1] + u[1]*t)
            m = ((pa[0] + pb[0])/2, (pa[1] + pb[1])/2)
            c1, c2 = (BP1, BP2) if i % 2 else (BP2, BP1)
            rungs += L(pa[0], pa[1], m[0], m[1], c1, 4) + L(m[0], m[1], pb[0], pb[1], c2, 4)
        if lr:
            dc = math.sqrt(lr*lr - g*g)
            c = (j0[0] + u[0]*(Ls + dc), j0[1] + u[1]*(Ls + dc))
            aA = math.atan2(A1[1] - c[1], A1[0] - c[0]); aB = math.atan2(B1[1] - c[1], B1[0] - c[0])
            dpos = (aB - aA) % (2*math.pi)
            sweep = 1 if dpos > math.pi else 0
            path += f'M{pt(A1)}A{f(lr)},{f(lr)} 0 1 {sweep} {pt(B1)}'
            if ang == 90:
                anticodon = c
        else:
            path += f'M{pt(A1)}L{f(A1[0])},{f(A1[1] - 8)}Q{f(A1[0])},{f(A1[1] - 14)} {f(A1[0] + 8)},{f(A1[1] - 14)}'
    for i in range(4):
        A0 = starts[i][0]; B0n = starts[(i + 1) % 4][1]
        if i == 0 or True:
            path += f'M{pt(A0)}Q{f((A0[0] + B0n[0])/2*0.6 + J[0]*0.4)},{f((A0[1] + B0n[1])/2*0.6 + J[1]*0.4)} {pt(B0n)}'
    s = rungs + P(path, None, RNA_S, 9) + P(path, None, RNA, 4.5)
    cx, cy = anticodon
    for k, aa in enumerate((60, 90, 120)):
        x, y = cx + 20*math.cos(math.radians(aa)), cy + 20*math.sin(math.radians(aa))
        s += C(x, y, 5.5, ['#4f86c6', '#7cc27a', '#e0726b'][k], '#2f3f5f', 1.5)
    save(CAT, 'trna', 'tRNA (cloverleaf)', ['transfer RNA', 'tRNA', 'anticodon', 'cloverleaf', 'translation'], 200, 204, s)

def sirna():
    s = ''
    for i, x in enumerate(range(44, 200, 11)):
        c1, c2 = (BP1, BP2) if i % 2 else (BP2, BP1)
        s += L(x, 32, x, 46, c1, 4.5) + L(x, 46, x, 60, c2, 4.5)
    s += tube('M22,30L202,30', 6, RNA, RNA_S, 5) + tube('M38,62L218,62', 6, '#d9607e', '#9c3653', 5)
    save(CAT, 'sirna', 'siRNA duplex', ['siRNA', 'small interfering RNA', 'RNAi', 'dsRNA', 'gene silencing', 'overhang'], 240, 92, s)

def chromosome():
    F, S, B = '#b5a3e0', '#6f58a8', '#8f78c8'
    cx, cy = 80, 84
    arms = [((cx - 6, cy), (44, 22)), ((cx + 6, cy), (116, 22)), ((cx - 6, cy), (40, 204)), ((cx + 6, cy), (120, 204))]
    d = ''.join(f'M{f(a[0])},{f(a[1])}L{f(b[0])},{f(b[1])}' for a, b in arms)
    s = P(d, None, S, 43) + P(d, None, F, 36)
    for (a, b) in arms:
        dx, dy = b[0] - a[0], b[1] - a[1]; ln = math.hypot(dx, dy); ux, uy = dx/ln, dy/ln; nx, ny = -uy, ux
        for t in ([0.45, 0.75] if b[1] < cy else [0.3, 0.5, 0.62, 0.85]):
            x, y = a[0] + dx*t, a[1] + dy*t
            wb = 5 if t in (0.5, 0.75) else 3.5
            s += L(x + nx*15, y + ny*15, x - nx*15, y - ny*15, B, wb)
        x, y = a[0] + dx*0.55 + nx*(-9 if b[0] < cx else 9)*0, a[1] + dy*0.55
    s += L(cx, cy - 22, cx, cy + 30, S, 2.5)
    s += E(cx, cy, 12, 9, '#8f78c8', S, 2.5)
    s += hlp(f'M{f(46)},{f(36)}L{f(62)},{f(66)}', 0) + P('M48,34L64,64', None, '#ffffff', 7, 'stroke-opacity="0.35"') + P('M48,190L62,128', None, '#ffffff', 7, 'stroke-opacity="0.3"')
    save(CAT, 'chromosome', 'Chromosome', ['chromosome', 'sister chromatids', 'centromere', 'karyotype', 'metaphase chromosome', 'X-shaped'], 160, 228, s)

HIST = '#f7c46b', '#c98a2a'

def nucleosome():
    cores = [(42, 62), (100, 46), (158, 66), (214, 50)]
    r = 18
    link = f'M4,86C14,84 20,80 {f(cores[0][0] - 16)},{f(cores[0][1] + 14)}'
    for i in range(len(cores) - 1):
        x0, y0 = cores[i][0] + 16, cores[i][1] + 14
        x1, y1 = cores[i+1][0] - 16, cores[i+1][1] + 14
        link += f'M{f(x0)},{f(y0)}C{f(x0 + 16)},{f(y0 + 22)} {f(x1 - 16)},{f(y1 + 22)} {f(x1)},{f(y1)}'
    link += f'M{f(cores[-1][0] + 16)},{f(cores[-1][1] + 14)}C{f(cores[-1][0] + 22)},{f(cores[-1][1] + 22)} 236,78 238,80'
    s = tube(link, 5, D1, D1S, 5)
    for (x, y) in cores:
        s += C(x, y, r + 4, None, D1S, 10) + C(x, y, r + 4, None, D1, 5)
        s += C(x, y, r, HIST[0], HIST[1], 2.5)
        s += hl(x - 6, y - 8, 6, 3, -35, 0.5)
        band = f'M{f(x - r - 3)},{f(y + 8)}C{f(x - 8)},{f(y - 6)} {f(x + 8)},{f(y + 2)} {f(x + r + 3)},{f(y - 10)}'
        s += tube(band, 5, D1, D1S, 5)
    save(CAT, 'nucleosome-chromatin', 'Chromatin (beads on a string)', ['nucleosome', 'chromatin', 'histone', 'beads on a string', 'epigenetics', 'linker DNA'], 242, 110, s)

def histone_octamer():
    cols = [('#8cc0e8', '#3d7cb8'), ('#a8d58b', '#5e9a44'), ('#f7b977', '#c9772f'), ('#f29b9b', '#b94a4a')]
    back = [(92, 66, 2), (136, 70, 3), (88, 108, 1), (132, 112, 0)]
    front = [(70, 84, 0), (114, 80, 1), (66, 128, 3), (110, 124, 2)]
    s = ''
    for (x, y, k) in back:
        s += C(x, y, 27, cols[k][0], cols[k][1], 3) + C(x, y, 27, '#000000', None, extra='fill-opacity="0.08"')
    for (x, y, k) in front:
        s += C(x, y, 27, cols[k][0], cols[k][1], 3) + hl(x - 9, y - 10, 9, 4.5, -35, 0.45)
    save(CAT, 'histone-octamer', 'Histone octamer', ['histone', 'H2A', 'H2B', 'H3', 'H4', 'nucleosome core', 'epigenetics'], 200, 180, s)

def gene():
    s = L(10, 50, 230, 50, '#5b6b7b', 3.5)
    s += P('M22,50L22,24L42,24', None, '#2f3f4f', 3.5) + P(poly([(40, 17), (50, 24), (40, 31)]), '#2f3f4f', '#2f3f4f', 2)
    s += R(52, 41, 12, 18, 3, '#9cc3f0', D1S, 2.5)
    for (x0, x1) in [(64, 92), (114, 134), (156, 182)]:
        s += R(x0, 36, x1 - x0, 28, 4, D1, D1S, 3)
    s += R(204, 36, 14, 28, 4, D1, D1S, 3) + R(218, 41, 12, 18, 3, '#9cc3f0', D1S, 2.5)
    save(CAT, 'gene', 'Gene (exons and introns)', ['gene', 'exon', 'intron', 'promoter', 'gene structure', 'locus', 'transcription start site'], 240, 80, s)

def protein():
    ds = [blob(96, 96, 56, 50, 9, 0.1, 5), circle_d(146, 70, 30), circle_d(138, 132, 28), circle_d(56, 132, 26)]
    s = union(ds, PRO, PRO_S)
    s += hl(76, 66, 20, 9, -35, 0.45)
    save(CAT, 'protein', 'Protein (globular)', ['protein', 'globular protein', 'macromolecule', 'polypeptide', 'factor'], 200, 180, s)

def enzyme():
    pts = []
    for a in range(30, 331, 20):
        r = 72 + 6*math.sin(math.radians(a*3))
        pts.append((100 + r*math.cos(math.radians(a)), 96 + r*0.9*math.sin(math.radians(a))))
    pts += [(150, 116), (126, 108), (120, 96), (126, 84), (150, 76)]
    s = P(smooth_closed(pts), '#9fd3c7', GOL_S, 4)
    s += hl(66, 60, 20, 9, -35, 0.45)
    s += P(poly(hexagon(176, 96, 20, 0)), '#f29b6b', '#c4622d', 3)
    save(CAT, 'enzyme', 'Enzyme with active site', ['enzyme', 'active site', 'substrate', 'catalysis', 'binding pocket', 'lock and key'], 210, 190, s)

def rtk():
    s = bilayer(6, 194, 116, 30, 5, gaps=((72, 88), (112, 128)))
    for x, side in ((80, -1), (120, 1)):
        s += R(x - 5, 100, 10, 62, 5, PRO, PRO_S, 2.5)
        for y in (44, 68, 92):
            s += E(x, y, 15, 12, PRO, PRO_S, 3)
        s += P(blob(x + side*4, 178, 22, 20, 8, 0.08, 3 + side), '#5b8fd6', '#2f5f9e', 3)
        for (dx, dy) in ((side*24, 168), (side*22, 192)):
            s += C(x + dx, dy, 6, '#f7a43b', '#c4741a', 2)
    s += P(poly([(100, 12), (112, 24), (100, 36), (88, 24)]), '#f29b6b', '#c4622d', 3)
    save(CAT, 'receptor-tyrosine-kinase', 'Receptor tyrosine kinase (RTK)', ['RTK', 'EGFR', 'receptor', 'kinase', 'dimer', 'phosphorylation', 'growth factor receptor'], 200, 210, s)

def gpcr():
    xs = [34 + i*24 for i in range(7)]
    s = bilayer(6, 214, 72, 54, 5, gaps=((24, 190),))
    loops = 'M20,38Q26,48 34,56'
    for i in range(6):
        a, b = xs[i], xs[i+1]
        if i % 2 == 0:
            loops += f'M{a},142C{a},164 {b},164 {b},142'
        else:
            loops += f'M{a},56C{a},34 {b},34 {b},56'
    loops += f'M{xs[-1]},142C{xs[-1]},160 {xs[-1] + 14},166 {xs[-1] + 30},176'
    s += tube(loops, 5, PRO, PRO_S, 5)
    for i, x in enumerate(xs):
        s += R(x - 9, 50, 18, 98, 9, PRO if i % 2 == 0 else '#a5cdf0', PRO_S, 3)
        s += R(x - 5, 58, 4, 80, 2, '#ffffff', None, extra='fill-opacity="0.35"')
    save(CAT, 'gpcr', 'GPCR (7-transmembrane receptor)', ['G protein-coupled receptor', 'GPCR', 'seven transmembrane', '7TM', 'receptor', 'membrane protein'], 220, 190, s)

def ion_channel():
    s = bilayer(6, 194, 76, 50, 5, gaps=((56, 144),))
    F, S = '#9fd3c7', '#3f8f80'
    s += P('M58,52Q56,40 72,38L88,40Q94,42 92,56L88,100L92,144Q94,158 84,160L70,162Q56,160 58,146Z', F, S, 3.5)
    s += P('M142,52Q144,40 128,38L112,40Q106,42 108,56L112,100L108,144Q106,158 116,160L130,162Q144,160 142,146Z', F, S, 3.5)
    s += hlp('M66,48L80,46L80,150L68,150Z', 0.3)
    for y in (20, 68, 110, 182):
        s += C(100, y, 7, '#f7d26b', '#b38a1f', 2.5)
    save(CAT, 'ion-channel', 'Ion channel', ['ion channel', 'pore', 'sodium channel', 'potassium channel', 'membrane protein', 'transport'], 200, 200, s)

def transporter():
    s = bilayer(6, 194, 76, 50, 5, gaps=((50, 150),))
    F, S = '#f5b8a3', '#b9604a'
    s += P('M52,52Q50,34 70,32L92,34Q100,36 98,60L96,160Q94,172 80,170L66,168Q54,166 56,150Z', F, S, 3.5)
    s += P('M148,52Q150,34 130,32L108,34Q100,36 102,60L104,160Q106,172 120,170L134,168Q146,166 144,150Z', F, S, 3.5)
    s += P('M86,34Q100,90 114,34Z', '#fdf3ee', None)
    s += P(poly(hexagon(100, 56, 10, 30)), '#7cc27a', '#3f8a3c', 2.5)
    s += hlp('M62,44L78,42L74,150L64,150Z', 0.3)
    s += P(poly(hexagon(100, 14, 8, 30)), '#7cc27a', '#3f8a3c', 2.5)
    save(CAT, 'transporter', 'Membrane transporter', ['transporter', 'carrier protein', 'solute carrier', 'SLC', 'symporter', 'membrane protein'], 200, 200, s)

def ligand():
    s = P(smooth_closed([(60, 14), (106, 94), (14, 94)], 0.5), '#f29b6b', '#c4622d', 4)
    s += hl(52, 52, 10, 5, -60, 0.45)
    save(CAT, 'ligand', 'Ligand', ['ligand', 'agonist', 'hormone', 'growth factor', 'signal'], 120, 110, s)

def small_molecule():
    hx = hexagon(76, 92, 40, 30)
    s = P(poly(hx), None, '#37474f', 5)
    inner = hexagon(76, 92, 29, 30)
    for i in (0, 2, 4):
        a, b = inner[i], inner[(i+1) % 6]
        s += L(a[0], a[1], b[0], b[1], '#37474f', 4)
    v = hx[5]
    v2 = (v[0] + 34, v[1] - 20)
    v3 = (v2[0] + 34, v2[1] + 20)
    s += P(poly([v, v2, v3], False), None, '#37474f', 5)
    v4 = (v2[0], v2[1] - 38)
    s += L(v2[0] - 4, v2[1], v4[0] - 4, v4[1] + 6, '#37474f', 4) + L(v2[0] + 4, v2[1], v4[0] + 4, v4[1] + 6, '#37474f', 4)
    s += C(v4[0], v4[1], 11, '#e0726b', '#a84640', 3)
    s += C(v3[0], v3[1], 11, '#5b8fd6', '#2f5f9e', 3)
    v5 = hx[2]
    s += L(v5[0], v5[1], v5[0] - 26, v5[1] + 16, '#37474f', 5)
    s += C(v5[0] - 30, v5[1] + 18, 11, '#e0726b', '#a84640', 3)
    save(CAT, 'small-molecule', 'Small molecule (drug)', ['small molecule', 'compound', 'drug', 'benzene ring', 'chemical structure', 'inhibitor'], 200, 170, s)

def phosphate():
    s = C(50, 50, 42, '#f7a43b', '#c4741a', 4) + hl(36, 34, 14, 7, -35, 0.45)
    save(CAT, 'phosphate', 'Phosphate group', ['phosphate', 'phosphorylation', 'PO4', 'post-translational modification'], 100, 100, s)

def ubiquitin():
    U, US = '#f3e07a', '#b8a330'
    s = tube('M150,120Q176,132 188,158', 6, U, US, 5)
    s += P(blob(100, 92, 64, 58, 9, 0.12, 17), U, US, 4)
    s += hl(76, 62, 20, 9, -35, 0.45)
    save(CAT, 'ubiquitin', 'Ubiquitin', ['ubiquitin', 'ubiquitination', 'proteasome', 'degradation tag', 'post-translational modification'], 200, 180, s)

def polyub():
    U, US = '#f3e07a', '#b8a330'
    s = P(blob(70, 130, 52, 44, 9, 0.08, 3), PRO, PRO_S, 4)
    pos = [(124, 100), (150, 70), (172, 42), (196, 18)]
    for i, (x, y) in enumerate(pos):
        s += P(blob(x, y, 20, 18, 7, 0.12, i + 3), U, US, 3)
        s += hl(x - 7, y - 7, 6, 3, -35, 0.45)
    s += hl(52, 110, 16, 7, -35, 0.45)
    save(CAT, 'polyubiquitin', 'Polyubiquitinated protein', ['polyubiquitin', 'ubiquitin chain', 'proteasomal degradation', 'K48'], 222, 180, s)

def cas9():
    s = ''
    s += helix(228, 12, 70, lambda t, o: (6 + t, 150 + o), 7, w=4, phase=0.6)
    s += P(blob(140, 126, 72, 46, 10, 0.07, 4), '#5b8fd6', '#2f5f9e', 4)
    s += P(blob(98, 82, 62, 44, 10, 0.08, 9), '#a5cdf0', '#2f5f9e', 4)
    rna = 'M150,96C154,76 170,70 182,62C196,52 192,34 178,36C166,38 168,54 182,62M168,72C190,72 206,80 214,64C222,48 206,40 200,52C196,60 204,70 214,64'
    s += P(rna, None, RNA_S, 10) + P(rna, None, RNA, 5)
    s += hl(76, 60, 20, 8, -25, 0.45)
    save(CAT, 'cas9', 'Cas9 with guide RNA', ['CRISPR', 'Cas9', 'sgRNA', 'guide RNA', 'genome editing', 'gene editing', 'nuclease'], 240, 180, s)

def polymerase():
    s = helix(228, 16, 76, lambda t, o: (6 + t, 110 + o), 8, w=5)
    s += P(blob(120, 96, 60, 52, 10, 0.06, 8), '#b8a6e6', '#6f58a8', 4)
    s += P('M120,70C126,50 146,52 150,36S176,20 190,26', None, RNA_S, 10) + P('M120,70C126,50 146,52 150,36S176,20 190,26', None, RNA, 5)
    s += C(120, 74, 7, '#d9cff3', '#6f58a8', 2)
    s += hl(94, 66, 18, 8, -30, 0.45)
    save(CAT, 'polymerase-on-dna', 'Polymerase on DNA', ['RNA polymerase', 'DNA polymerase', 'transcription', 'replication', 'nascent RNA'], 240, 150, s)

def ribosome_translating():
    s = ribosome_shape(120, 100, 0.95)
    s += tube('M8,120C40,116 60,122 90,120L150,120C180,120 200,126 232,120', 4, RNA, RNA_S, 5)
    beads = [(118, 54), (106, 40), (114, 26), (98, 16), (82, 22), (68, 12)]
    cols = [('#8cc0e8', '#3d7cb8'), ('#a8d58b', '#5e9a44'), ('#f7b977', '#c9772f'), ('#f29b9b', '#b94a4a'), ('#c7b3e6', '#7d62a8')]
    for i, (x, y) in enumerate(beads):
        c = cols[i % 5]
        s += C(x, y, 7, c[0], c[1], 2)
    save(CAT, 'ribosome-translating', 'Ribosome translating mRNA', ['translation', 'protein synthesis', 'ribosome', 'mRNA', 'nascent peptide', 'polysome'], 240, 150, s)

def lipid(x, y, up, r=7, tail=26):
    sgn = 1 if up else -1
    t1 = f'M{f(x - 3)},{f(y + sgn*r)}q{f(-2)},{f(sgn*tail*0.5)} 0,{f(sgn*tail)}'
    t2 = f'M{f(x + 3)},{f(y + sgn*r)}q{f(3)},{f(sgn*tail*0.3)} {f(1)},{f(sgn*tail)}'
    return P(t1 + t2, None, TAIL, 2.8), C(x, y, r, HEAD, '#cf8a3e', 2)

def lipid_bilayer():
    tails, heads = '', ''
    for i in range(15):
        x = 12 + i*15.5
        for up in (True, False):
            t, h = lipid(x, 20 if up else 90, up)
            tails += t; heads += h
    save(CAT, 'lipid-bilayer', 'Lipid bilayer', ['cell membrane', 'plasma membrane', 'phospholipid bilayer', 'membrane', 'lipids'], 240, 110, tails + heads)

def phospholipid():
    s = tube('M40,62L40,186', 7, TAIL, '#9c7a55', 5) + tube('M60,62L60,112L72,134L72,186', 7, TAIL, '#9c7a55', 5)
    s += R(34, 48, 32, 18, 6, '#f8cf9c', '#cf8a3e', 2.5)
    s += C(50, 30, 22, HEAD, '#cf8a3e', 3.5) + hl(42, 22, 7, 4, -35, 0.45)
    save(CAT, 'phospholipid', 'Phospholipid', ['phospholipid', 'lipid', 'hydrophilic head', 'hydrophobic tail', 'amphipathic'], 100, 200, s)

def micelle():
    tails, heads = '', ''
    for k in range(20):
        a = math.radians(k*18)
        x, y = 100 + 74*math.cos(a), 100 + 74*math.sin(a)
        pts = [(100 + r*math.cos(a + 0.12*math.sin(r/6)), 100 + r*math.sin(a + 0.12*math.sin(r/6))) for r in range(66, 26, -6)]
        tails += P(smooth_open(pts), None, TAIL, 3)
        heads += C(x, y, 9, HEAD, '#cf8a3e', 2.2)
    save(CAT, 'micelle', 'Micelle', ['micelle', 'detergent', 'surfactant', 'amphiphile', 'lipid assembly'], 200, 200, tails + heads)

def liposome():
    s = C(100, 100, 54, '#eaf5fb', None)
    tails, heads = '', ''
    for k in range(34):
        a = math.radians(k*360/34)
        tails += L(100 + 78*math.cos(a - 0.03), 100 + 78*math.sin(a - 0.03), 100 + 68*math.cos(a - 0.03), 100 + 68*math.sin(a - 0.03), TAIL, 2)
        tails += L(100 + 78*math.cos(a + 0.03), 100 + 78*math.sin(a + 0.03), 100 + 68*math.cos(a + 0.03), 100 + 68*math.sin(a + 0.03), TAIL, 2)
        heads += C(100 + 85*math.cos(a), 100 + 85*math.sin(a), 6.5, HEAD, '#cf8a3e', 1.8)
    for k in range(26):
        a = math.radians(k*360/26 + 5)
        tails += L(100 + 67*math.cos(a), 100 + 67*math.sin(a), 100 + 58*math.cos(a), 100 + 58*math.sin(a), TAIL, 2)
        heads += C(100 + 53*math.cos(a), 100 + 53*math.sin(a), 6, HEAD, '#cf8a3e', 1.8)
    s += tails + heads
    s += hl(84, 80, 16, 7, -35, 0.5)
    save(CAT, 'liposome', 'Liposome', ['liposome', 'lipid vesicle', 'drug delivery', 'bilayer vesicle', 'nanocarrier'], 200, 200, s)

def lnp():
    s = ''
    for k in range(10):
        a = math.radians(k*36 + 8)
        x0, y0 = 100 + 80*math.cos(a), 100 + 80*math.sin(a)
        pts = [(100 + r*math.cos(a + 0.09*math.sin(r/3)), 100 + r*math.sin(a + 0.09*math.sin(r/3))) for r in range(80, 99, 3)]
        s += P(smooth_open(pts), None, '#5b8fd6', 2.5)
    s += C(100, 100, 74, '#fbeed3', None)
    heads = ''
    for k in range(32):
        a = math.radians(k*360/32)
        heads += C(100 + 78*math.cos(a), 100 + 78*math.sin(a), 6, HEAD, '#cf8a3e', 1.8)
    s += heads
    for (x, y, ang) in [(80, 76, -20), (110, 108, 10), (78, 120, 30), (118, 70, 40)]:
        s += f'<g transform="rotate({ang} {x} {y})">' + P(f'M{x - 22},{y}c5,-8 9,8 14,0s9,8 14,0s9,8 14,0', None, RNA, 3.5) + '</g>'
    s += granules_dots(100, 100, 60, 16, 7)
    s += hl(76, 70, 16, 7, -35, 0.45)
    save(CAT, 'lipid-nanoparticle', 'Lipid nanoparticle (LNP)', ['LNP', 'lipid nanoparticle', 'mRNA vaccine', 'drug delivery', 'PEG lipid', 'ionizable lipid'], 200, 200, s)

def granules_dots(cx, cy, R0, n, seed):
    rnd = random.Random(seed); s = ''
    for i in range(n):
        a = rnd.uniform(0, 2*math.pi); d = math.sqrt(rnd.uniform(0, 1))*R0
        s += C(cx + d*math.cos(a), cy + d*math.sin(a), 3, '#d4b48a')
    return s

def nanoparticle():
    s = ''
    for k in range(20):
        a = math.radians(k*18)
        s += L(100 + 60*math.cos(a), 100 + 60*math.sin(a), 100 + 82*math.cos(a), 100 + 82*math.sin(a), '#5b6b7b', 2.5)
        s += C(100 + 85*math.cos(a), 100 + 85*math.sin(a), 5, '#5b8fd6', '#2f5f9e', 1.8)
    s += C(100, 100, 64, '#f0c75e', '#b38a1f', 4)
    s += C(108, 108, 50, '#e6b443', None, extra='fill-opacity="0.6"')
    s += hl(80, 76, 22, 11, -35, 0.5)
    save(CAT, 'nanoparticle', 'Nanoparticle', ['nanoparticle', 'gold nanoparticle', 'functionalized', 'drug delivery', 'nanomaterial'], 200, 200, s)

AA_COLS = [('#8cc0e8', '#3d7cb8'), ('#a8d58b', '#5e9a44'), ('#f7b977', '#c9772f'), ('#f29b9b', '#b94a4a'), ('#c7b3e6', '#7d62a8'), ('#f7d26b', '#b38a1f')]

def peptide():
    pts = [(18 + i*20.5, 60 + 22*math.sin(i*0.75)) for i in range(11)]
    s = P(smooth_open(pts), None, '#7a8590', 3)
    for i, (x, y) in enumerate(pts):
        c = AA_COLS[(i*5) % 6]
        s += C(x, y, 11, c[0], c[1], 2.5) + hl(x - 4, y - 4, 4, 2, -35, 0.45)
    save(CAT, 'peptide-chain', 'Peptide chain', ['peptide', 'polypeptide', 'amino acid chain', 'primary structure', 'protein sequence'], 240, 120, s)

def amino_acid():
    s = C(50, 50, 42, PRO, PRO_S, 4) + hl(36, 34, 14, 7, -35, 0.45)
    save(CAT, 'amino-acid', 'Amino acid (bead)', ['amino acid', 'residue', 'monomer', 'bead'], 100, 100, s)

def g_protein():
    s = P(blob(82, 104, 50, 46, 9, 0.08, 6), '#f7b977', '#c9772f', 4)
    s += P(blob(140, 92, 34, 32, 8, 0.08, 2), '#a8d58b', '#5e9a44', 4)
    s += P(blob(160, 136, 22, 18, 7, 0.1, 5), '#f29b9b', '#b94a4a', 3.5)
    s += C(84, 110, 13, '#fdf0c4', '#c9772f', 2.5)
    s += hl(62, 78, 16, 7, -35, 0.45) + hl(128, 74, 10, 5, -35, 0.45)
    save(CAT, 'g-protein', 'Heterotrimeric G protein', ['G protein', 'G alpha', 'G beta gamma', 'heterotrimer', 'GTPase', 'signaling'], 200, 180, s)

def run():
    dna_helix(); dna_segment(); rna_strand(); mrna(); trna(); sirna(); chromosome(); nucleosome(); histone_octamer(); gene()
    protein(); enzyme(); rtk(); gpcr(); ion_channel(); transporter(); ligand(); small_molecule(); phosphate(); ubiquitin(); polyub()
    cas9(); polymerase(); ribosome_translating(); lipid_bilayer(); phospholipid(); micelle(); liposome(); lnp(); nanoparticle()
    peptide(); amino_acid(); g_protein()
