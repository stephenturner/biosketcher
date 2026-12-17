from lib import *
cat = 'Lab_Equipment'
DK = '#3d4752'; LT = '#d7dde5'; LED = '#7fdc9b'
def scr(x,y,w,h): return R(x,y,w,h,SCR,DK,rx=3,sw=2.5)

# centrifuge
b = R(18,96,204,78,INS,INSO,rx=10)
b += P('M40 52 H200 Q210 52 214 62 L224 98 H16 L26 62 Q30 52 40 52 Z','#f4f6f9',INSO)
b += E(120,76,58,16,'#c7d0da',INSO,sw=3) + E(120,76,48,12,SCR,DK,sw=2)
for k in range(6):
    import math
    a = k*math.pi/3
    b += E(round(120+34*math.cos(a),1),round(76+8.5*math.sin(a),1),6,2.6,'#9aa6b4')
b += E(120,76,10,3,'#9aa6b4') + P('M80 70 Q100 64 130 65','none','#ffffff',sw=3,ex=' stroke-opacity="0.5"')
b += scr(36,114,58,30) + P('M44 132 H54 L58 122 H70 L74 132 H86','none',LED,sw=2.5)
b += C(170,130,14,'#c7d0da',INSO) + C(170,130,5,INSO) + R(124,118,24,8,ACC,ACCO,rx=3,sw=2) + R(124,134,24,8,'#e9a06b','#b96f2a',rx=3,sw=2)
b += R(24,170,24,8,DK,rx=3) + R(192,170,24,8,DK,rx=3)
b += hlR(26,102,4,62,rx=2)
icon(cat,'centrifuge','Benchtop centrifuge',['centrifuge','spin','microcentrifuge','pellet','rotor'],b)

# upright microscope
def scope(fluor=False):
    b = ''
    if fluor:
        b += R(112,44,20,14,LT,INSO,rx=2,sw=3) + R(128,34,48,34,ACC,ACCO,rx=6) + C(160,51,7,'#9be27f','#4f9a3f',sw=2.5) + L(138,42,138,60,ACCO,sw=2.5)
    b += P('M126 192 V130 Q126 98 104 78 L122 60 Q154 92 154 132 V192 Z',INS,INSO)
    b += R(36,186,136,18,INS,INSO,rx=7) + hlR(42,190,124,4,rx=2)
    b += C(80,188,7,'#f7d26b',YELO,sw=2.5)
    b += G(R(-9,-36,18,40,INS,INSO,rx=3)+R(-12,-44,24,12,DK,DK,rx=3,sw=2),'translate(78 62) rotate(-30)')
    b += R(62,50,60,30,INS,INSO,rx=8)
    b += P('M70 80 H108 L104 90 H74 Z',LT,INSO,sw=3)
    b += P('M78 90 H88 L87 110 H79 Z','#c7d0da',INSO,sw=3) + R(79,102,8,4,'#e0726b',rx=1)
    b += P('M92 88 L100 86 L108 104 L101 107 Z','#c7d0da',INSO,sw=3)
    if fluor:
        b += P('M80 112 L86 112 L92 128 L74 128 Z','#9be27f',ex=' fill-opacity="0.75"')
    b += R(34,128,100,9,LT,INSO,rx=2)
    b += R(56,124,52,5,GL,GLO,rx=1,sw=2) + C(83,126,3,'#4fae5b' if fluor else PINK)
    b += R(72,140,22,12,'#c7d0da',INSO,rx=2,sw=3)
    b += C(140,150,14,'#c7d0da',INSO) + C(140,150,6,INSO)
    b += hlP('M132 182 V132 Q132 106 116 88 L120 84 Q138 104 138 132 V182 Z',op=0.45)
    return b
icon(cat,'microscope','Light microscope',['microscope','upright microscope','brightfield','compound microscope','imaging','histology'],scope())
icon(cat,'fluorescence-microscope','Fluorescence microscope',['confocal','epifluorescence','fluorescence','imaging','laser scanning','microscope'],scope(True))

# PCR thermocycler
b = R(18,94,204,80,INS,INSO,rx=8)
b += P('M36 40 H204 Q212 40 214 48 L222 96 H18 L26 48 Q28 40 36 40 Z','#f4f6f9',INSO)
b += R(92,48,56,10,'#c7d0da',INSO,rx=4,sw=2.5)
for x in range(40,84,8): b += L(x,64,x-2,86,LT,sw=3)
for x in range(160,204,8): b += L(x,64,x+2,86,LT,sw=3)
b += scr(32,108,92,48)
b += P('M38 140 H48 L52 118 H64 L68 140 H76 L80 118 H92 L96 140 H118','none',LED,sw=2.5)
for i in range(3):
    for j in range(2): b += R(146+i*22,110+j*22,16,14,ACC if (i+j)%2==0 else LT,INSO,rx=3,sw=2)
b += R(26,170,24,8,DK,rx=3)+R(190,170,24,8,DK,rx=3)
icon(cat,'pcr-thermocycler','PCR thermocycler',['pcr machine','thermal cycler','qpcr','amplification','thermocycler'],b)

# gel electrophoresis
b = R(40,24,140,192,'#cfe6f7',GLO,rx=10)
b += R(32,14,156,24,'#2f3e4e',DK,rx=6) + R(32,202,156,24,'#e0726b',REDO,rx=6)
b += R(54,44,112,152,'#bfe0f4',GLO,rx=3,sw=2.5) + R(62,50,96,140,'#eef3fb','#9fb4cc',rx=2,sw=2)
lanes = [[0.1,0.2,0.3,0.42,0.56,0.72,0.9],[0.3,0.62],[0.3,0.48,0.62],[0.48],[0.2,0.62,0.8],[0.3,0.48]]
for j,lane in enumerate(lanes):
    x = 67 + j*15
    b += R(x,56,11,4,'#5a6b80',rx=1)
    for f in lane:
        b += R(x,round(68+f*112,1),11,5.5,'#6a6f7d' if j==0 else '#7b6fd9',rx=1.5)
b += P('M40 26 Q20 20 18 0','none',DK,sw=4) + P('M180 214 Q200 220 202 240','none',REDO,sw=4)
b += hlR(46,40,4,160,rx=2,op=0.3)
icon(cat,'gel-electrophoresis','Gel electrophoresis box',['agarose gel','electrophoresis','gel box','dna gel','bands','running gel'],b)

# western blot
b = P('M30 20 H200 V160 H20 V30 Z','#f6f3ec','#a89f8c')
b += R(30,30,160,120,'none','#d8d0bf',rx=2,sw=1.5,ex=' stroke-dasharray="4 4"')
import random
random.seed(7)
for j in range(6):
    x = 40 + j*25
    for y,w,op in [(60,1,0.9),(98,0.8,0.5+0.08*j),(128,0.9,0.85 if j%2 else 0.4)]:
        b += P(f'M{x} {y} Q{x+9} {y-3} {x+18} {y} Q{x+19} {y+5} {x+18} {y+6} Q{x+9} {y+3} {x} {y+6} Q{x-1} {y+3} {x} {y} Z','#2f3440',ex=f' fill-opacity="{round(op,2)}"')
icon(cat,'western-blot','Western blot membrane',['western','immunoblot','blot','membrane','protein bands','nitrocellulose','pvdf'],b)

# flow cytometer
b = R(20,52,164,126,INS,INSO,rx=10) + R(20,52,164,20,LT,INSO,rx=10)+R(20,52,164,126,'none',INSO,rx=10)
b += R(36,90,92,68,'#3a4b5d',DK,rx=6)
b += P('M42 124 H122','none','#e0726b',sw=3) + P('M42 112 L122 136','none','#7fdc9b',sw=2.5,ex=' stroke-opacity="0.9"') + P('M82 96 V152','none','#9fd3f7',sw=4) + C(82,124,6,'#ffffff','#9fd3f7',sw=2)
b += C(148,98,5,LED) + C(162,98,5,'#f2c14e') + R(140,118,30,10,ACC,ACCO,rx=3,sw=2)
b += P('M184 80 H206 Q214 80 214 88 V104 H196','none',INSO,sw=4)
b += P('M198 104 H212 V112 H198 Z',LT,INSO,sw=2.5)
b += P('M198 112 H212 V148 Q212 156 205 156 Q198 156 198 148 Z',GL,GLO,sw=3)+P('M198 132 H212 V148 Q212 156 205 156 Q198 156 198 148 Z',PINK)
b += R(30,174,28,8,DK,rx=3)+R(146,174,28,8,DK,rx=3) + hlR(26,78,4,92,rx=2)
icon(cat,'flow-cytometer','Flow cytometer',['facs','cytometry','cell sorter','flow','laser'],b)

# DNA sequencer
b = R(28,40,184,140,INS,INSO,rx=12)
b += R(28,40,184,140,'none',INSO,rx=12) + R(28,150,184,10,ACC)+R(28,40,184,140,'none',INSO,rx=12)
b += R(120,54,78,60,SCR,DK,rx=4,sw=2.5)
cs = ['#7fdc9b','#6fa8f0','#f2c14e','#f07f78']
for r in range(4):
    for c in range(6):
        b += R(127+c*11.5,61+r*12.5,9,8,cs[(r*3+c*2)%4],rx=1.5)
b += R(42,58,64,80,'#dde3ea',INSO,rx=6,sw=3) + R(54,92,40,8,DK,rx=4) + R(48,64,52,18,GL,GLO,rx=3,sw=2)
b += C(186,132,5,LED)
b += hlR(36,48,4,96,rx=2)
icon(cat,'dna-sequencer','DNA sequencer',['ngs','sequencing','illumina','benchtop sequencer','next-generation sequencing','genomics'],b)

# plate reader
b = R(26,62,188,84,INS,INSO,rx=10)
b += R(40,106,120,12,DK,DK,rx=3,sw=2)
b += P('M30 116 H150 L162 132 H18 Z',LT,INSO,sw=3)
b += P('M42 117 H138 L144 128 H36 Z',GL,GLO,sw=2)
for c in range(10):
    b += C(round(48+c*9.4,1),122.5,2.6,PINK if c%3 else '#f7d26b')
b += R(168,76,34,22,SCR,DK,rx=3,sw=2.5)+P('M172 92 L180 86 L188 89 L198 80','none',LED,sw=2)
b += C(178,114,5,LED)+C(192,114,5,ACC)
b += R(34,142,24,8,DK,rx=3)+R(182,142,24,8,DK,rx=3) + hlR(32,68,4,36,rx=2)
icon(cat,'plate-reader','Plate reader',['microplate reader','spectrophotometer','elisa reader','absorbance','luminescence'],b)

# incubator
b = R(36,18,168,186,INS,INSO,rx=10)
b += R(36,18,168,28,LT,INSO,rx=10)+R(36,18,168,186,'none',INSO,rx=10)
b += R(46,24,44,16,SCR,DK,rx=3,sw=2)+R(51,29,8,6,LED,rx=1)+R(62,29,8,6,LED,rx=1)+R(73,29,8,6,'#f2c14e',rx=1)
b += C(184,32,5,LED)
b += R(48,54,140,140,'#f4f6f9',INSO,rx=6)
b += R(58,64,120,120,'#cfe6f7',GLO,rx=4,sw=2.5)
for y in (104,146): b += L(60,y,176,y,INSO,sw=3)
def miniflask(x,y):
    return P(f'M{x} {y} H{x+30} L{x+38} {y+8} V{y+14} L{x+30} {y+22}  H{x} Z',GL,GLO,sw=2)+P(f'M{x} {y+12} H{x+38} V{y+14} L{x+30} {y+22} H{x} Z',PINK)+R(x+38,y+5,7,12,ACC,ACCO,rx=2,sw=1.5)
b += miniflask(66,80)+miniflask(118,80)+miniflask(66,122)+miniflask(118,122)
b += R(178,104,10,40,'#c7d0da',INSO,rx=4,sw=3)
b += hlP('M64 70 L100 70 L70 178 L64 178 Z',op=0.25)
icon(cat,'incubator','CO2 incubator',['incubator','cell culture incubator','co2','37 degrees','tissue culture'],b)

# biosafety cabinet
b = R(42,194,8,22,INSO,rx=2)+R(170,194,8,22,INSO,rx=2)+R(36,212,20,6,DK,rx=3)+R(164,212,20,6,DK,rx=3)
b += R(20,10,180,40,INS,INSO,rx=8) + R(34,22,90,6,LT,rx=3)+R(34,32,70,6,LT,rx=3) + scr(146,20,40,20) + C(156,30,3,LED)
b += R(20,48,180,150,'#f4f6f9',INSO,rx=6)
b += R(34,60,152,92,'#ffffff',INSO,rx=3,sw=3)
b += R(34,140,152,12,'#dde3ea',INSO,sw=2.5)
b += P('M30 58 H190 V126 H30 Z',LIQ,GLO,ex=' fill-opacity="0.35"')
b += hlP('M42 64 L70 64 L52 120 L42 120 Z',op=0.5)
b += R(26,124,168,8,LT,INSO,rx=3,sw=3)
b += R(28,152,164,40,INS,INSO,rx=4) + R(90,166,40,10,'#c7d0da',INSO,rx=3,sw=2.5)
icon(cat,'biosafety-cabinet','Biosafety cabinet',['bsc','tissue culture hood','laminar flow hood','sterile hood','fume hood','cell culture hood'],b)

# ice bucket
b = P('M30 80 H210 L192 186 Q190 196 180 196 H60 Q50 196 48 186 Z','#5f9ad6',ACCO)
b += hlP('M44 92 H56 L66 184 H58 Z',op=0.3)
cubes = ''
for (x,y,r) in [(48,62,-10),(74,56,8),(150,58,-6),(176,62,12),(112,62,4)]:
    cubes += G(R(-13,-12,26,24,'#eaf5fd',GLO,rx=5,sw=3)+hlR(-8,-8,8,6,rx=2,op=0.8),f'translate({x} {y}) rotate({r})')
for (x,c) in [(96,PINK),(128,YEL)]:
    cubes += G(R(-9,-36,18,38,GL,GLO,rx=3,sw=3)+P('M-9 -16 H9 V-2 Q9 6 0 8 Q-9 6 -9 -2 Z',c)+R(-11,-44,22,9,GL,GLO,rx=3,sw=3),f'translate({x} 58)')
b = cubes + b if False else b
b2 = G(R(-9,-36,18,38,GL,GLO,rx=3,sw=3)+R(-11,-44,22,9,GL,GLO,rx=3,sw=3),'translate(96 64) rotate(-8)')+G(R(-9,-36,18,38,GL,GLO,rx=3,sw=3)+R(-11,-44,22,9,GL,GLO,rx=3,sw=3),'translate(132 62) rotate(10)')
b = b2 + cubes.split('<g transform="translate(96 58)">')[0] + P('M30 80 H210 L192 186 Q190 196 180 196 H60 Q50 196 48 186 Z','#5f9ad6',ACCO) + hlP('M44 92 H56 L66 184 H58 Z',op=0.3)
b += R(24,74,192,14,'#78ade3',ACCO,rx=6)
icon(cat,'ice-bucket','Ice bucket',['ice','on ice','cold','sample storage','bucket'],b)

# vortex
b = P('M40 196 L56 120 Q60 108 74 108 H126 Q140 108 144 120 L160 196 Z',INS,INSO)
b += R(30,188,140,14,LT,INSO,rx=6)
b += P('M72 108 Q74 90 100 90 Q126 90 128 108 Z','#3a4552',DK)
b += C(100,154,16,'#c7d0da',INSO) + L(100,154,108,144,INSO,sw=3) + C(78,184,4,LED)
b += G(P('M-12 -74 H12 V-20 L4 0 Q0 4 -4 0 L-12 -20 Z',GL,GLO,sw=3)+P('M-12 -36 H12 V-20 L4 0 Q0 4 -4 0 L-12 -20 Z',LIQ)+R(-14,-82,28,9,GL,GLO,rx=3,sw=3),'translate(100 92)')
b += P('M72 30 Q64 44 72 58','none',INSO,sw=3)+P('M62 26 Q50 44 62 62','none',INSO,sw=3)+P('M128 30 Q136 44 128 58','none',INSO,sw=3)+P('M138 26 Q150 44 138 62','none',INSO,sw=3)
b += hlP('M50 186 L62 124 Q64 118 70 116 L58 186 Z',op=0.45)
icon(cat,'vortex','Vortex mixer',['vortexer','mixer','vortex','mix','shake'],b)

# balance
b = P('M28 120 H212 L204 186 H36 Z',INS,INSO)
b += R(22,180,196,14,LT,INSO,rx=6)
b += scr(52,140,80,28) + R(60,148,8,12,LED,rx=1)+R(72,148,8,12,LED,rx=1)+C(85,158,2,LED)+R(90,148,8,12,LED,rx=1)+R(102,148,8,12,LED,rx=1)
b += R(150,144,18,12,ACC,ACCO,rx=3,sw=2)+R(174,144,18,12,LT,INSO,rx=3,sw=2)
b += R(106,104,28,18,'#c7d0da',INSO,rx=2,sw=3)
b += E(120,100,74,12,'#dde3ea',INSO) + E(120,97,64,8,'#f4f6f9')
b += P('M98 96 L104 70 H136 L142 96 Z',YEL,YELO,sw=3) + R(110,62,20,9,YEL,YELO,rx=4,sw=3)
icon(cat,'balance','Analytical balance',['scale','weigh','weighing','balance','mass'],b)

# magnetic stirrer
b = P('M26 140 H214 L206 190 H34 Z',INS,INSO)
b += R(36,128,168,16,'#dde3ea',INSO,rx=6)
b += C(70,166,11,'#c7d0da',INSO)+L(70,166,76,158,INSO,sw=3)+C(170,166,11,'#c7d0da',INSO)+L(170,166,164,158,INSO,sw=3)+C(120,166,4,LED)
b += P('M76 28 H164 V118 Q164 128 154 128 H86 Q76 128 76 118 V36 L68 32 Q66 28 72 28 Z',GL,GLO)
b += P('M76 66 Q100 66 108 92 Q112 100 120 100 Q128 100 132 92 Q140 66 164 66 V118 Q164 128 154 128 H86 Q76 128 76 118 Z',LIQ)
b += P('M76 28 H164 V118 Q164 128 154 128 H86 Q76 128 76 118 V36 L68 32 Q66 28 72 28 Z','none',GLO)
b += R(104,114,32,9,'#ffffff',INSO,rx=4.5,sw=2.5)
b += hlR(82,40,6,80,rx=3,op=0.55)
icon(cat,'magnetic-stirrer','Magnetic stirrer',['stir plate','hot plate','stirrer','stir bar','mixing'],b)

# laptop
b = R(46,24,148,100,'#5d6b7a',INSO,rx=8) + R(54,32,132,84,'#ffffff',rx=2)
b += R(66,80,14,26,BLUE,rx=1)+R(86,62,14,44,RED,rx=1)+R(106,72,14,34,GREEN,rx=1)+R(126,50,14,56,GOLD,rx=1)+R(146,66,14,40,PURP,rx=1)+L(62,106,176,106,INSO,sw=2)
b += P('M40 126 H200 L222 168 Q224 174 216 174 H24 Q16 174 18 168 Z',INS,INSO)
for r in range(3):
    b += P(f'M{58-r*6} {136+r*9} H{182+r*6}','none',LT,sw=5)
b += P('M100 162 H140','none',LT,sw=6)
icon(cat,'laptop','Laptop',['computer','notebook','analysis','bioinformatics','pc'],b)

# desktop computer
b = R(30,20,180,120,SCR,DK,rx=10) + R(40,30,160,96,'#ffffff',rx=3)
for k,(c,h) in enumerate([(BLUE,40),(RED,62),(GREEN,30),(GOLD,72),(PURP,50)]):
    pass
b += P('M48 110 L72 90 L96 98 L124 64 L150 74 L190 40','none',BLUE,sw=3.5)
b += P('M48 116 L72 106 L96 110 L124 92 L150 100 L190 80','none',RED,sw=3.5)
b += L(46,118,194,118,INSO,sw=2)+L(46,118,46,36,INSO,sw=2)
b += P('M104 140 H136 L142 166 H98 Z',LT,INSO) + R(78,164,84,8,INS,INSO,rx=4)
b += P('M40 184 H182 L190 200 H32 Z',INS,INSO) + P('M48 190 H176','none',LT,sw=4)
b += E(208,192,10,7,INS,INSO)
icon(cat,'desktop-computer','Desktop computer',['computer','monitor','workstation','pc','screen'],b)

# server rack
b = R(50,10,140,200,'#3a4552',DK,rx=8)
for i in range(7):
    y = 22 + i*26
    b += R(60,y,120,20,'#5d6b7a','#29323c',rx=3,sw=2)
    for k in range(5): b += L(70+k*8,y+6,70+k*8,y+14,'#29323c',sw=2.5)
    b += C(150,y+10,3,LED if i!=3 else '#f2c14e')+C(160,y+10,3,LED if i%2 else '#6fa8f0')+C(170,y+10,3,LED)
b += R(58,206,16,8,DK,rx=2)+R(166,206,16,8,DK,rx=2) + hlR(54,14,4,190,rx=2,op=0.2)
icon(cat,'server-rack','Server rack',['server','hpc','cluster','data center','compute','high performance computing'],b)

# glove
gl_shapes = [uP('M70 196 L66 120 Q60 96 62 86 L60 40 Q60 30 70 30 Q80 30 80 40 L82 84 L86 26 Q86 16 97 16 Q108 16 107 26 L106 82 L112 30 Q113 20 123 21 Q133 22 132 32 L128 86 L138 46 Q141 37 150 39 Q158 42 156 52 L146 108 L166 92 Q176 84 184 92 Q190 100 182 108 L150 146 Q140 158 140 170 L138 196 Z')]
b = U(gl_shapes,'#8fa8ec','#4f6fc0')
b += P('M66 176 H140','none','#4f6fc0',sw=3) + R(64,176,78,26,'#a8bcf2','#4f6fc0',rx=4)
b += hlP('M68 44 Q70 36 74 38 L76 80 Q72 84 70 80 Z',op=0.4)
icon(cat,'glove','Glove',['nitrile glove','ppe','gloves','safety','hand'],b)

# lab coat
LC, LCO = '#f8fafc', '#8a96a3'
b = P('M64 34 L40 46 Q26 54 24 70 L12 176 Q12 184 20 184 H40 L50 104 L52 204 H148 L150 104 L160 184 H180 Q188 184 188 176 L176 70 Q174 54 160 46 L136 34 Z',LC,LCO)
b += P('M64 34 L88 34 L100 120 L74 74 Z','#eef1f5',LCO) + P('M136 34 L112 34 L100 120 L126 74 Z','#eef1f5',LCO)
b += P('M88 34 Q100 44 112 34','none',LCO)
b += L(100,120,100,204,LCO,sw=3)
for y in (136,160,184): b += C(106,y,3.5,'#c7d0da',LCO,sw=2)
b += P('M60 150 H86 V168 Q86 172 82 172 H64 Q60 172 60 168 Z','none',LCO,sw=3) + P('M124 90 H144','none',LCO,sw=3)+P('M130 82 V96','none','#4f86c6',sw=4)
icon(cat,'lab-coat','Lab coat',['coat','ppe','white coat','scientist','clothing'],b)

# goggles
b = P('M14 96 Q8 92 6 100 V112 Q8 118 16 116 Z',DK) + P('M226 96 Q232 92 234 100 V112 Q232 118 224 116 Z',DK)
b += P('M34 70 H206 Q228 70 228 94 V118 Q228 142 204 142 H150 Q136 142 128 128 Q120 116 112 128 Q104 142 90 142 H36 Q12 142 12 118 V94 Q12 70 34 70 Z','#b9dcf3',GLO,sw=4)
b += P('M40 82 H200 Q216 82 216 98 V114 Q216 130 200 130 H152 Q140 130 132 118 Q120 102 108 118 Q100 130 88 130 H40 Q24 130 24 114 V98 Q24 82 40 82 Z','#dff0fb',GLO,sw=2)
b += hlP('M40 90 H90 L60 124 H44 Q32 124 32 112 V100 Q32 90 40 90 Z',op=0.6)+hlP('M150 90 H176 L140 124 H128 Z',op=0.5)
b += R(28,72,184,6,'#ffffff',rx=3,ex=' fill-opacity="0.4"')
icon(cat,'safety-goggles','Safety goggles',['goggles','eye protection','ppe','safety glasses'],b)

# reagent bottle
b = P('M84 54 H116 V70 Q150 80 150 110 V182 Q150 196 136 196 H64 Q50 196 50 182 V110 Q50 80 84 70 Z',GL,GLO)
b += P('M50 124 H150 V182 Q150 196 136 196 H64 Q50 196 50 182 Z',LIQ)
b += P('M84 54 H116 V70 Q150 80 150 110 V182 Q150 196 136 196 H64 Q50 196 50 182 V110 Q50 80 84 70 Z','none',GLO)
b += R(64,132,72,40,'#ffffff',GLO,rx=3,sw=2.5) + L(74,144,126,144,'#a9c6dc',3) + L(74,154,114,154,'#a9c6dc',3) + R(74,160,20,6,RED,rx=2)
b += R(78,24,44,32,BLUE,ACCO,rx=4)
for x in range(86,120,8): b += L(x,28,x,52,ACCO,sw=2)
b += hlP('M58 112 Q60 92 76 84 L74 186 Q58 186 58 176 Z',op=0.45)
icon(cat,'reagent-bottle','Reagent bottle',['media bottle','schott bottle','buffer','solution','bottle','pbs'],b)

# dropper
g = R(-12,-80,24,40,'#e0726b',REDO,rx=12)+R(-14,-46,28,10,'#c95a54',REDO,rx=3)
g += P('M-8 -36 H8 V46 L2 74 H-2 L-8 46 Z',GL,GLO)
g += P('M-8 20 H8 V46 L2 74 H-2 L-8 46 Z',LIQ) + P('M-8 -36 H8 V46 L2 74 H-2 L-8 46 Z','none',GLO)
g += hlR(-5,-30,3,70,rx=1.5,op=0.6) + hlR(-7,-72,5,22,rx=2.5,op=0.35)
b = G(g,'translate(100 90)') + P('M100 176 Q92 188 92 194 Q92 202 100 202 Q108 202 108 194 Q108 188 100 176 Z',LIQ,GLO,sw=3)
icon(cat,'dropper','Dropper',['pasteur pipette','eye dropper','drop','transfer pipette'],b)

# slide and coverslip
b = P('M30 100 L170 60 L214 104 L74 144 Z','#e8f4fc',GLO)
b += P('M74 144 V152 L214 112 V104','#c9e2f4',GLO,sw=3) + P('M30 100 V108 L74 152 V144 Z','#d6eaf7',GLO,sw=3)
b += P('M30 100 L64 90 L108 134 L74 144 Z','#f4f6f9',GLO,sw=3)
b += P('M100 84 L150 70 L182 102 L132 116 Z','#ffffff',GLO,sw=2,ex=' fill-opacity="0.7"')
b += E(141,93,14,8,PINK,'#c4657f',sw=2) + C(137,92,2.5,'#9b5fd1') + C(146,95,2.5,'#9b5fd1')
b += P('M120 72 L170 60','none','#ffffff',sw=3)
icon(cat,'microscope-slide','Slide and coverslip',['microscope slide','coverslip','glass slide','specimen','histology slide'],b)

# cuvette
b = P('M76 40 L120 30 L140 44 L96 54 Z','#f0f8fe',GLO)
b += P('M76 40 L96 54 V190 L76 176 Z','#d6eaf7',GLO) + P('M96 54 L140 44 V180 L96 190 Z',GL,GLO)
b += P('M76 104 L96 118 V190 L76 176 Z','#d98aa4') + P('M96 118 L140 108 V180 L96 190 Z',PINK)
b += P('M76 40 L96 54 V190 L76 176 Z','none',GLO) + P('M96 54 L140 44 V180 L96 190 Z','none',GLO)
b += P('M96 54 L140 44 V80 L96 90 Z','#ffffff',ex=' fill-opacity="0.45"')
b += hlP('M104 96 L110 95 V180 L104 181 Z',op=0.5)
icon(cat,'cuvette','Cuvette',['spectrophotometer cuvette','cell','absorbance','od600','nanodrop'],b)

# mortar and pestle
b = G(R(-10,-70,20,96,'#ece4d4','#a89a7f',rx=10)+hlR(-5,-62,4,70,rx=2),'translate(138 100) rotate(30)')
b += P('M30 112 H170 Q168 160 130 176 L136 192 H64 L70 176 Q32 160 30 112 Z','#ece4d4','#a89a7f')
b += E(100,112,70,12,'#d8cdb6','#a89a7f') + E(100,114,54,7,'#bfe0f4')
b += hlP('M44 122 Q52 152 80 166 L76 170 Q46 156 40 124 Z',op=0.5)
icon(cat,'mortar-and-pestle','Mortar and pestle',['grind','homogenize','mortar','pestle','tissue disruption'],b)

# bunsen burner
b = P('M100 18 Q126 50 120 80 Q116 98 100 100 Q84 98 80 80 Q74 50 100 18 Z','#f2a65a','#d27a2c',sw=3,ex=' fill-opacity="0.9"')
b += P('M100 46 Q114 66 110 84 Q106 96 100 96 Q94 96 90 84 Q86 66 100 46 Z','#6fa8f0','#3d6fc0',sw=2.5)
b += R(88,100,24,70,'#c7d0da',INSO,rx=3) + R(85,148,30,14,'#a3aebb',INSO,rx=3) + R(92,152,6,6,DK,rx=1)
b += hlR(92,104,4,40,rx=2,op=0.5)
b += P('M46 194 Q50 170 100 168 Q150 170 154 194 Z','#5d6b7a',DK)
b += R(40,190,120,10,'#3a4552',DK,rx=5)
b += P('M152 180 H184','none','#e0a14a',sw=7) + P('M152 180 H184','none','#ffffff',sw=1.5,ex=' stroke-opacity="0.5"')
icon(cat,'bunsen-burner','Bunsen burner',['burner','flame','sterile technique','gas burner','heat'],b)

# -80 freezer
b = R(44,12,152,196,INS,INSO,rx=10) + R(44,12,152,36,'#dde7f2',INSO,rx=10) + R(44,12,152,196,'none',INSO,rx=10)
b += scr(56,20,52,20) + R(62,26,6,8,'#9fd3f7',rx=1)+R(71,26,6,8,'#9fd3f7',rx=1)+R(80,26,6,8,'#9fd3f7',rx=1)+R(89,26,6,8,'#9fd3f7',rx=1)
b += C(182,30,5,LED)
b += L(52,52,188,52,INSO,sw=2.5)
b += R(176,80,10,70,'#c7d0da',INSO,rx=5)
sf = ''
for a in (0,60,120):
    sf += G(L(0,-22,0,22,ACC,sw=4)+P('M-7 -15 L0 -9 L7 -15','none',ACC,sw=3.5)+P('M-7 15 L0 9 L7 15','none',ACC,sw=3.5),f'rotate({a})')
b += G(sf,'translate(116 120)')
b += R(54,200,20,8,DK,rx=2)+R(166,200,20,8,DK,rx=2) + hlR(50,56,5,140,rx=2.5)
icon(cat,'freezer-minus-80','-80 freezer',['ultra-low freezer','minus 80','freezer','cold storage','sample storage','ult'],b)

# LN2 dewar
b = P('M44 150 Q50 136 64 132 Q62 118 76 112 Q90 98 106 108 Q120 96 134 108 Q152 104 156 120 Q170 126 164 140','#ffffff','#b8c7d6',sw=3,ex=' fill-opacity="0"')
vap = E(84,24,18,13,'#f4f8fb','#b8c7d6',sw=3)+E(108,16,20,14,'#f4f8fb','#b8c7d6',sw=3)+E(126,28,16,12,'#f4f8fb','#b8c7d6',sw=3)+E(102,32,22,12,'#f4f8fb')
b = P('M60 84 Q60 64 90 60 H110 Q140 64 140 84 Z',LT,INSO)
b += R(84,42,32,22,'#c7d0da',INSO,rx=3) + vap
b += P('M48 98 Q48 80 70 80 H130 Q152 80 152 98 V186 Q152 202 136 202 H64 Q48 202 48 186 Z','#c7d0da',INSO)
b += R(48,116,104,10,'#a3aebb') + R(48,166,104,10,'#a3aebb')
b += P('M48 98 Q48 80 70 80 H130 Q152 80 152 98 V186 Q152 202 136 202 H64 Q48 202 48 186 Z','none',INSO)
b += hlR(58,90,8,104,rx=4,op=0.5)
b += P('M44 104 Q30 104 30 120 V140 Q30 150 44 150','none',INSO,sw=4)+P('M156 104 Q170 104 170 120 V140 Q170 150 156 150','none',INSO,sw=4)
b += R(82,136,36,22,'#ffffff',INSO,rx=3,sw=2.5) + L(88,144,112,144,ACC,sw=3)+L(88,151,104,151,'#a3aebb',sw=3)
icon(cat,'liquid-nitrogen-dewar','Liquid nitrogen dewar',['ln2','dewar','cryogenic','liquid nitrogen','cryostorage','tank'],b)

save('lab2')
