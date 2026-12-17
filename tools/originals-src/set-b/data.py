from lib import *
import math, random
cat = 'Data_Computing'
AX = '#6b7785'; PB = '#c7d0da'
def panel(w=200,h=170): return R(4,4,w-8,h-8,'#ffffff',PB,rx=10,sw=3)
def axes(x0=28,y0=146,x1=180,y1=22): return P(f'M{x0} {y1} V{y0} H{x1}','none',AX,sw=3.5)
D = [BLUE,RED,GREEN,GOLD,PURP]; DO = [ACCO,REDO,GREENO,GOLDO,PURPO]

# bar chart
b = panel() + ''.join(R(40+i*28,146-h,20,h,D[i],DO[i],rx=2,sw=2.5) for i,h in enumerate([50,92,70,112,84])) + axes()
icon(cat,'bar-chart','Bar chart',['bar plot','bar graph','chart','barplot','column chart'],b)
# line chart
b = panel() + P('M28 46 H180 M28 86 H180','none','#eef1f5',sw=2) + axes()
b += P('M36 128 L66 104 L96 112 L126 72 L156 82 L178 44','none',BLUE,sw=4)+P('M36 136 L66 128 L96 118 L126 120 L156 100 L178 96','none',RED,sw=4)
for x,y in [(36,128),(66,104),(96,112),(126,72),(156,82),(178,44)]: b += C(x,y,4.5,'#ffffff',BLUE,sw=3)
for x,y in [(36,136),(66,128),(96,118),(126,120),(156,100),(178,96)]: b += C(x,y,4.5,'#ffffff',RED,sw=3)
icon(cat,'line-chart','Line chart',['line plot','time series','line graph','trend','chart'],b)
# scatter
random.seed(3)
b = panel() + axes()
b += P('M36 136 L176 36','none','#c7d0da',sw=3,ex=' stroke-dasharray="6 6"')
for i in range(26):
    x = random.uniform(40,172); y = 136 - (x-36)*0.68 + random.gauss(0,12)
    y = max(28,min(138,y))
    b += C(round(x,1),round(y,1),5,BLUE,ACCO,sw=1.8,ex=' fill-opacity="0.85"')
icon(cat,'scatter-plot','Scatter plot',['scatter','correlation','regression','dot plot','xy plot'],b)
# heatmap
random.seed(5)
b = panel(200,200)
pal = ['#3b6fb6','#7fa8d8','#d6e4f2','#f7f7f7','#f5cfc6','#e8897b','#c8453a']
for r in range(8):
    for c in range(8):
        v = int(round(max(0,min(6, 3 + (2.3 if (r<4)==(c<5) else -2.3) + random.gauss(0,0.9)))))
        b += R(36+c*19,36+r*19,19,19,pal[v])
b += R(36,36,152,152,'none',AX,rx=0,sw=2)
b += P('M30 46 H22 V64 H30 M22 55 H14 V93 H22 M22 74 H30 M30 84 H22 V102 H30 M14 93 V150 M14 150 H22 M22 122 V178 M22 122 H30 M22 178 H30','none',AX,sw=2)
b += P('M46 30 V22 H64 V30 M55 22 V14 H93 V22 M74 22 V30 M84 30 V22 H102 V30 M93 14 H150 V22 M122 22 V30 M122 22 H178 V30','none',AX,sw=2)
icon(cat,'heatmap','Heatmap',['heat map','clustering','expression matrix','dendrogram','clustered heatmap'],b)
# volcano
random.seed(11)
b = panel() + axes(28,146,180,22)
b += P('M28 90 H180','none','#c7d0da',sw=2,ex=' stroke-dasharray="5 5"')+P('M76 22 V146 M132 22 V146','none','#c7d0da',sw=2,ex=' stroke-dasharray="5 5"')
for i in range(150):
    fc = random.uniform(-2.4,2.4) if i%3 else random.gauss(0,0.6)
    lp = abs(fc)**1.5*random.uniform(10,30) + random.uniform(0,10)
    x = 104 + fc*30; y = 142 - lp
    if x<34 or x>176 or y<28: continue
    col = RED if (fc>0.95 and y<90) else (BLUE if (fc<-0.95 and y<90) else '#b8c0ca')
    b += C(round(x,1),round(y,1),3.8,col,ex=' fill-opacity="0.9"')
icon(cat,'volcano-plot','Volcano plot',['volcano','differential expression','fold change','p-value','deg','rna-seq'],b)
# UMAP
random.seed(8)
b = panel()
for (cx,cy,sx,sy,col) in [(60,60,14,10,BLUE),(130,48,16,10,RED),(150,110,12,14,GREEN),(78,120,18,10,GOLD),(108,86,8,8,PURP)]:
    for i in range(24):
        b += C(round(random.gauss(cx,sx),1),round(random.gauss(cy,sy),1),3.6,col,ex=' fill-opacity="0.85"')
b += P('M16 154 V124 M16 154 H46','none',AX,sw=3)
icon(cat,'umap-clusters','UMAP / t-SNE clusters',['umap','tsne','t-sne','clusters','single-cell','dimensionality reduction','embedding','scrna-seq'],b)
# phylogenetic tree
b = P('M20 100 H44 M44 52 V148 M44 52 H84 M44 148 H76 M84 32 V72 M84 32 H180 M84 72 H120 M120 60 V84 M120 60 H180 M120 84 H180 M76 124 V172 M76 124 H180 M76 172 H112 M112 156 V188 M112 156 H180 M112 188 H180','none',AX,sw=4)
for i,(y,c) in enumerate([(32,BLUE),(60,BLUE),(84,GREEN),(124,RED),(156,GOLD),(188,PURP)]):
    b += C(184,y,7,c,DO[D.index(c)],sw=2.5)
icon(cat,'phylogenetic-tree','Phylogenetic tree',['phylogeny','dendrogram','evolution','tree','cladogram','taxonomy'],b)
# network graph
nodes = [(100,100,14,BLUE),(46,56,10,RED),(160,52,10,GREEN),(36,140,9,GOLD),(150,156,11,PURP),(98,30,8,GREEN),(180,108,8,RED),(96,170,8,GOLD),(20,92,7,BLUE)]
edges = [(0,1),(0,2),(0,3),(0,4),(1,5),(2,5),(2,6),(4,6),(4,7),(3,7),(1,8),(3,8),(0,6),(1,3)]
b = ''.join(L(nodes[i][0],nodes[i][1],nodes[j][0],nodes[j][1],'#a3aebb',sw=3) for i,j in edges)
b += ''.join(C(x,y,r,c,DO[D.index(c)],sw=3) for x,y,r,c in nodes)
icon(cat,'network-graph','Network graph',['network','graph','interactome','nodes','edges','pathway','protein interaction'],b)
# venn
b = C(76,100,58,BLUE,ACCO,ex=' fill-opacity="0.45"') + C(130,100,58,RED,REDO,ex=' fill-opacity="0.45"')
b += C(76,100,58,'none',ACCO) + C(130,100,58,'none',REDO)
icon(cat,'venn-diagram','Venn diagram',['venn','overlap','intersection','sets','comparison'],b)
# box plot
b = panel() + axes()
for i,(q1,med,q3,lo,hi,c) in enumerate([(100,88,74,128,52,BLUE),(84,70,56,110,34,RED),(116,104,92,134,74,GREEN)]):
    x = 50+i*44
    b += L(x+12,lo,x+12,hi,AX,sw=2.5)+L(x+4,lo,x+20,lo,AX,sw=2.5)+L(x+4,hi,x+20,hi,AX,sw=2.5)
    b += R(x,q3,24,q1-q3,c,DO[i if i<2 else 2],rx=2,sw=2.5,ex=' fill-opacity="0.85"') + L(x,med,x+24,med,'#2f3e4e',sw=3.5)
b += C(62,40,3.5,BLUE) + C(106,24+4,3.5,RED) + C(150,140,3.5,GREEN)
icon(cat,'box-plot','Box plot',['boxplot','box and whisker','distribution','quartiles','statistics'],b)
# histogram
b = panel() + ''.join(R(32+i*14.5,146-h,14.5,h,BLUE,ACCO,sw=2) for i,h in enumerate([8,18,34,58,86,104,96,72,44,24,10]))
b += P('M32 140 Q60 130 80 96 Q100 36 112 40 Q130 46 150 110 Q164 138 192 142','none',RED,sw=3.5) + axes(28,146,194,22)
icon(cat,'histogram','Histogram',['histogram','distribution','frequency','density','statistics'],b)
# sequence reads
cs = ['#7cc27a','#4f86c6','#f2c14e','#e0726b']
random.seed(2)
b = R(10,26,220,10,'#2f3e4e',rx=5)
for r in range(6):
    x = 14 + random.randint(0,60) + (r%2)*18; n = random.randint(8,12)
    for k in range(n):
        if x + k*12 > 216: break
        b += R(x+k*12,48+r*18,11,12,cs[random.randint(0,3)],rx=2)
icon(cat,'sequence-reads','Sequence reads',['reads','ngs','sequencing reads','alignment','pileup','fastq','dna sequence'],b)
# genome browser track
b = panel(240,170)
b += L(16,30,224,30,AX,sw=2.5) + ''.join(L(x,26,x,34,AX,sw=2.5) for x in range(24,224,40))
b += L(20,62,220,62,ACCO,sw=2.5) + R(40,54,26,16,BLUE,ACCO,rx=2,sw=2)+R(96,54,40,16,BLUE,ACCO,rx=2,sw=2)+R(170,54,30,16,BLUE,ACCO,rx=2,sw=2)
for x in (76,150,206): b += P(f'M{x-4} 58 L{x} 62 L{x-4} 66','none',ACCO,sw=2)
random.seed(9)
pts = []
for i in range(41):
    x = 16+i*5.2
    h = 10 + 40*math.exp(-((x-110)/24)**2) + 22*math.exp(-((x-52)/12)**2) + random.uniform(0,6)
    pts.append((round(x,1),round(150-h,1)))
b += P('M16 150 '+' '.join(f'L{x} {y}' for x,y in pts)+' L224 150 Z',GREEN,GREENO,sw=2.5,ex=' fill-opacity="0.9"')
b += R(30,84,30,6,PURP,rx=2)+R(96,80,50,6,PURP,rx=2)+R(170,86,24,6,PURP,rx=2)
icon(cat,'genome-browser','Genome browser track',['genome browser','igv','ucsc','track','coverage','annotation','locus','chip-seq'],b)
# database
b = P('M40 44 V156 A60 18 0 0 0 160 156 V44',BLUE,ACCO)
b += P('M40 82 A60 18 0 0 0 160 82 M40 119 A60 18 0 0 0 160 119','none',ACCO,sw=3.5)
b += E(100,44,60,18,'#7fa8d8',ACCO)
b += hlR(48,66,8,80,rx=4,op=0.3) + C(144,104,4,'#7fdc9b')+C(144,141,4,'#7fdc9b')
icon(cat,'database','Database',['database','db','storage','sql','data repository','server'],b)
# cloud
b = P('M56 150 Q20 150 20 118 Q20 88 52 86 Q56 50 94 46 Q126 44 140 72 Q150 64 162 66 Q186 70 186 96 Q206 102 206 124 Q204 150 176 150 Z','#e3f1fb',GLO,sw=4)
b += hlP('M44 100 Q52 94 60 98 Q66 64 96 60 Q72 74 70 108 Q56 102 44 110 Z',op=0.7)
icon(cat,'cloud','Cloud',['cloud','cloud computing','aws','storage','online'],b)
# document
b = P('M44 14 H128 L164 50 V186 Q164 194 156 194 H44 Q36 194 36 186 V22 Q36 14 44 14 Z','#ffffff',AX)
b += P('M128 14 V42 Q128 50 136 50 H164','#e9edf2',AX)
for y,w in [(72,96),(90,104),(108,90),(126,104),(144,70)]: b += L(56,y,56+w,y,'#c7d0da',sw=5)
b += R(56,158,40,16,BLUE,rx=3)
icon(cat,'document','Document',['document','file','paper','report','manuscript','text'],b)
# spreadsheet
b = R(20,20,180,160,'#ffffff',AX,rx=8) + R(20,20,180,28,GREEN,GREENO,rx=8)+R(20,40,180,8,GREEN)
b += R(20,20,180,160,'none',AX,rx=8)
for y in range(76,180,28): b += L(20,y,200,y,'#c7d0da',sw=2.5)
for x in (64,110,156): b += L(x,48,x,180,'#c7d0da',sw=2.5)
b += R(20,48,44,132,'#eef1f5')+R(20,20,180,160,'none',AX,rx=8)+R(110,104,46,28,'#ffffff',BLUE,sw=3)
icon(cat,'spreadsheet','Spreadsheet',['spreadsheet','table','excel','csv','data table','tsv'],b)
# code window
b = R(14,22,212,156,SCR,'#1f2a36',rx=10) + R(14,22,212,26,'#46576a','#1f2a36',rx=10)+R(14,38,212,10,'#46576a')+R(14,22,212,156,'none','#1f2a36',rx=10)
b += C(32,35,5,'#e0726b')+C(48,35,5,'#f2c14e')+C(64,35,5,'#7cc27a')
b += P('M62 82 L38 108 L62 134','none','#7fb8e6',sw=7) + P('M178 82 L202 108 L178 134','none','#7fb8e6',sw=7)+P('M134 72 L106 146','none','#f2c14e',sw=7)
icon(cat,'code-window','Code window',['code','script','programming','terminal','software','python','r'],b)
# neural network
layers = [[50,100,150],[30,76,124,170],[30,76,124,170],[76,124]]
xs = [30,82,134,186]
b = ''
for li in range(3):
    for y0 in layers[li]:
        for y1 in layers[li+1]: b += L(xs[li],y0,xs[li+1],y1,'#c7d0da',sw=2)
cl = [BLUE,PURP,PURP,RED]
for li,ys in enumerate(layers):
    for y in ys: b += C(xs[li],y,13,cl[li],DO[D.index(cl[li])],sw=3)
icon(cat,'neural-network','Neural network',['neural network','deep learning','machine learning','ai','artificial intelligence','perceptron','model'],b)
# gear
pts = []
for k in range(16):
    a0 = k*math.pi/8
    r = 80 if k%2==0 else 62
    for da in (-0.12,0.12):
        pts.append((round(100+r*math.cos(a0+da*(1 if r==80 else 1.6)),1),round(100+r*math.sin(a0+da*(1 if r==80 else 1.6)),1)))
b = P('M'+' L'.join(f'{x} {y}' for x,y in pts)+' Z','#c7d0da',AX,sw=4)
b += C(100,100,26,'#ffffff',AX,sw=4) + hlP('M60 70 Q74 48 100 42 Q80 56 72 80 Z',op=0.5)
icon(cat,'gear','Gear',['gear','settings','cog','processing','pipeline','workflow','method'],b)
# magnifying glass
b = P('M128 128 L182 182','none','#4a5563',sw=22) + P('M128 128 L182 182','none','#6b7785',sw=14)
b += C(88,88,62,'#e3f1fb',AX,sw=10) + hlP('M50 80 Q56 56 80 48 Q64 64 62 90 Z',op=0.8)
icon(cat,'magnifying-glass','Magnifying glass',['search','zoom','magnify','inspect','find','detail'],b)
# checkmark badge
pts=[]
for k in range(24):
    a = k*math.pi/12; r = 84 if k%2==0 else 74
    pts.append(f'{round(100+r*math.cos(a),1)} {round(100+r*math.sin(a),1)}')
b = P('M'+' L'.join(pts)+' Z',GREEN,GREENO,sw=4) + C(100,100,56,'#94d092',GREENO,sw=2.5)
b += P('M70 102 L92 124 L134 78','none','#ffffff',sw=14)
icon(cat,'checkmark-badge','Checkmark badge',['check','verified','success','validated','approved','done','pass'],b)
# warning triangle
b = P('M100 18 Q108 18 112 26 L186 160 Q190 172 178 172 H22 Q10 172 14 160 L88 26 Q92 18 100 18 Z',GOLD,GOLDO,sw=4)
b += P('M100 66 V118','none','#3d3320',sw=14) + C(100,144,8,'#3d3320')
icon(cat,'warning-triangle','Warning triangle',['warning','caution','alert','hazard','danger','attention'],b)
# clock
b = C(100,100,82,'#ffffff',AX,sw=6) + C(100,100,72,'#f4f6f9')
for k in range(12):
    a = k*math.pi/6
    r0 = 58 if k%3 else 52
    b += L(round(100+r0*math.cos(a),1),round(100+r0*math.sin(a),1),round(100+66*math.cos(a),1),round(100+66*math.sin(a),1),AX,sw=4 if k%3==0 else 2.5)
b += P('M100 100 V52','none','#2f3e4e',sw=7)+P('M100 100 L134 120','none','#2f3e4e',sw=7)+P('M100 100 L70 140','none',RED,sw=3) + C(100,100,7,RED)
icon(cat,'clock','Clock',['time','clock','timepoint','duration','hours','timer','incubation time'],b)
# calendar
b = R(20,30,160,150,'#ffffff',AX,rx=12,sw=4) + R(20,30,160,40,RED,REDO,rx=12,sw=4)+R(20,58,160,12,RED)+R(20,30,160,150,'none',AX,rx=12,sw=4)
b += R(54,16,12,30,'#c7d0da',AX,rx=6,sw=3)+R(134,16,12,30,'#c7d0da',AX,rx=6,sw=3)
for r in range(3):
    for c in range(5):
        b += R(34+c*27,82+r*30,19,20,BLUE if (r,c)==(1,2) else '#e9edf2',ACCO if (r,c)==(1,2) else None,rx=3,sw=2)
icon(cat,'calendar','Calendar',['calendar','date','schedule','day','timeline','time course'],b)
# arrow cycle
b = ''
R0 = 70
for k in range(3):
    t0 = math.radians(-90 + k*120 + 14); t1 = math.radians(-90 + k*120 + 92)
    x0,y0 = 100+R0*math.cos(t0), 100+R0*math.sin(t0)
    x1,y1 = 100+R0*math.cos(t1), 100+R0*math.sin(t1)
    b += P(f'M{x0:.1f} {y0:.1f} A{R0} {R0} 0 0 1 {x1:.1f} {y1:.1f}','none',DO[k],sw=22)+P(f'M{x0:.1f} {y0:.1f} A{R0} {R0} 0 0 1 {x1:.1f} {y1:.1f}','none',D[k],sw=15)
    tx,ty = -math.sin(t1), math.cos(t1); nx,ny = math.cos(t1), math.sin(t1)
    tip = (x1+tx*26, y1+ty*26); l = (x1+nx*22, y1+ny*22); r = (x1-nx*22, y1-ny*22)
    b += P(f'M{l[0]:.1f} {l[1]:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{r[0]:.1f} {r[1]:.1f} Z',D[k],DO[k],sw=3.5)
icon(cat,'arrow-cycle','Process cycle',['cycle','recycle','loop','iteration','process','circular arrows','workflow'],b)
# funnel
b = P('M20 30 H180 Q188 30 184 38 L120 110 V170 Q120 176 114 178 L90 186 Q80 188 80 180 V110 L16 38 Q12 30 20 30 Z',BLUE,ACCO,sw=4)
b += P('M30 40 H170','none','#ffffff',sw=4,ex=' stroke-opacity="0.5"') + hlP('M40 44 H64 L96 108 V170 L90 172 V110 Z',op=0.3)
icon(cat,'funnel','Funnel',['funnel','filter','filtering','selection','pipeline','enrichment'],b)
# lightbulb
b = P('M100 14 Q154 14 158 66 Q160 96 136 118 Q126 128 126 142 H74 Q74 128 64 118 Q40 96 42 66 Q46 14 100 14 Z',GOLD,GOLDO,sw=4)
b += P('M86 142 V112 L74 88 M114 142 V112 L126 88 M74 88 Q100 104 126 88','none','#b08622',sw=3)
b += R(72,142,56,14,'#c7d0da',AX,rx=4,sw=3)+R(76,156,48,14,'#c7d0da',AX,rx=4,sw=3)+P('M86 170 H114 Q112 184 100 184 Q88 184 86 170 Z','#6b7785',AX,sw=3)
b += hlP('M62 66 Q64 34 96 28 Q74 42 72 74 Z',op=0.6)
icon(cat,'lightbulb','Lightbulb',['idea','lightbulb','insight','hypothesis','innovation','discovery'],b)
# target
b = C(100,104,82,RED,REDO,sw=4)+C(100,104,62,'#ffffff',REDO,sw=3)+C(100,104,42,RED,REDO,sw=3)+C(100,104,22,'#ffffff',REDO,sw=3)+C(100,104,8,RED)
b += P('M100 104 L170 34','none','#2f3e4e',sw=6) + P('M166 22 L170 34 L182 38 L196 24 L184 20 L180 8 Z',BLUE,ACCO,sw=3)
icon(cat,'target','Target',['target','goal','aim','bullseye','objective','drug target','precision'],b)
save('data')
