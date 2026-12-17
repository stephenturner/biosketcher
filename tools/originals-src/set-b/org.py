from lib import *
import math
cat = 'Organisms'
MO, MOO, EAR = '#e9e4df', '#8c7f73', '#f3b6b6'
EARO = '#c98585'
SKIN, SKINO, HAIR, HAIRO = '#f2c7a5', '#b5835e', '#5a4636', '#3a2b20'
DKE = '#2f2a2a'
def eye(x,y,r=4): return C(x,y,r,DKE)+C(x+r*0.35,y-r*0.35,r*0.35,'#ffffff')

# mouse
b = P('M44 134 Q14 140 16 164 Q20 186 54 180 Q70 178 84 184','none',EARO,sw=7)+P('M44 134 Q14 140 16 164 Q20 186 54 180 Q70 178 84 184','none',EAR,sw=4)
b += E(74,150,9,5,EAR,EARO,sw=2.5)+E(138,148,9,5,EAR,EARO,sw=2.5)
b += P('M40 128 Q36 94 72 84 Q104 76 132 86 Q148 92 158 102 L186 118 Q194 123 187 128 Q178 134 160 136 Q140 150 110 150 H68 Q42 148 40 128 Z',MO,MOO)
b += E(144,88,15,17,MO,MOO) + E(144,90,9,11,EAR)
b += eye(166,110) + C(188,123,4.5,EAR,EARO,sw=2)
b += P('M182 128 L204 124 M182 130 L202 136','none',MOO,sw=1.8)
b += hlP('M60 96 Q90 82 124 88 Q96 92 70 104 Z',op=0.6)
icon(cat,'mouse','Laboratory mouse',['mouse','mus musculus','rodent','animal model','in vivo','murine'],b)

# rat
RT, RTO = '#ddd5cc', '#857668'
tail = 'M38 136 Q8 150 10 176 Q14 196 56 192 Q80 190 100 198'
b = P(tail,'none',EARO,sw=10)+P(tail,'none',EAR,sw=6.5)
for t in (0.2,0.4,0.6,0.8): pass
b += E(70,156,11,6,EAR,EARO,sw=2.5)+E(148,154,11,6,EAR,EARO,sw=2.5)
b += P('M34 130 Q30 92 70 82 Q110 72 148 84 Q168 92 178 104 L206 122 Q212 128 204 132 Q192 138 176 140 Q156 156 120 156 H64 Q36 154 34 130 Z',RT,RTO)
b += E(162,90,12,13,RT,RTO) + E(162,91,7,8,EAR)
b += eye(182,112,4.2) + C(207,127,5,EAR,EARO,sw=2)
b += P('M200 132 L222 128 M200 134 L220 140','none',RTO,sw=1.8)
b += hlP('M56 96 Q96 78 136 86 Q100 90 66 106 Z',op=0.5)
icon(cat,'rat','Laboratory rat',['rat','rattus norvegicus','rodent','animal model','in vivo'],b)

# zebrafish
ZF, ZFO, ZS = '#f7e7a6', '#b99a3e', '#4f6fb5'
b = P('M36 100 L8 76 Q16 100 8 124 Z',ZF,ZFO)
b += P('M72 84 Q80 60 104 66 Q100 76 96 82 Z',ZF,ZFO,sw=3)+P('M80 116 Q86 136 108 134 Q102 124 100 118 Z',ZF,ZFO,sw=3)
b += P('M30 100 Q66 72 132 76 Q172 80 198 98 Q174 120 132 124 Q66 128 30 100 Z',ZF,ZFO)
for dy,th in [(-14,3.2),(-4,4),(7,4),(17,3)]:
    y = 100+dy
    b += P(f'M40 {y} Q90 {y-th-2} 158 {y-1} Q90 {y+th+2} 40 {y} Z',ZS)
for x0,y0,x1,y1 in [(14,88,28,96),(14,112,28,104),(12,100,28,100)]: b += L(x0,y0,x1,y1,ZS,sw=2.5)
b += P('M30 100 Q66 72 132 76 Q172 80 198 98 Q174 120 132 124 Q66 128 30 100 Z','none',ZFO)
b += C(180,96,6,'#ffffff',ZFO,sw=2)+C(181,96,3.5,DKE)
b += P('M166 86 Q160 98 166 112','none',ZFO,sw=2.5)
b += P('M120 108 Q130 116 140 110 Q132 112 120 108 Z',ZF,ZFO,sw=2)
icon(cat,'zebrafish','Zebrafish',['danio rerio','fish','zebrafish','aquatic model'],b)

# fruit fly (top view)
FL, FLO = '#c99a5b', '#8a6331'
b = ''
legs = [(-1,88,60,70),(-1,100,54,108),(-1,110,62,140)]
for s in (1,-1):
    for (_,y,x,y2) in legs:
        xx = 100 + s*(100-x)
        b += P(f'M{100+s*8} {y} Q{100+s*28} {y-6 if y<100 else y+2} {xx} {y2}','none',FLO,sw=3.5)
b += P('M98 92 Q60 70 34 88 Q20 108 44 122 Q72 130 98 104 Z','#e3f1fb','#8fb3cf',sw=3,ex=' fill-opacity="0.85"')
b += P('M102 92 Q140 70 166 88 Q180 108 156 122 Q128 130 102 104 Z','#e3f1fb','#8fb3cf',sw=3,ex=' fill-opacity="0.85"')
b += P('M48 100 Q70 96 92 98 M54 112 Q74 108 94 102','none','#8fb3cf',sw=1.8)+P('M152 100 Q130 96 108 98 M146 112 Q126 108 106 102','none','#8fb3cf',sw=1.8)
b += E(100,130,16,30,FL,FLO)
for y in (118,128,138,148): b += P(f'M{86 if y<146 else 90} {y} Q100 {y+4} {114 if y<146 else 110} {y}','none','#6b4a24',sw=3.5)
b += E(100,92,16,16,FL,FLO)
b += E(100,66,14,11,FL,FLO) + E(88,64,8,10,'#d04a3a','#8e2a20',sw=2.5)+E(112,64,8,10,'#d04a3a','#8e2a20',sw=2.5)
b += hlE(96,86,6,5,op=0.4)
b += P('M96 56 Q92 46 86 44 M104 56 Q108 46 114 44','none',FLO,sw=2.5)
icon(cat,'fruit-fly','Fruit fly (Drosophila)',['drosophila','drosophila melanogaster','fly','insect','fruit fly'],b)

# C. elegans
WM, WMO = '#e8c9a0', '#a8865a'
path = 'M30 150 Q40 100 80 110 Q120 122 130 86 Q140 50 180 58 Q196 62 204 70'
b = P(path,'none',WMO,sw=22) + P(path,'none',WM,sw=15)
b += P('M40 140 Q48 108 80 116 Q120 128 134 90 Q146 60 180 64','none','#c79e6a',sw=4,ex=' stroke-opacity="0.8"')
b += E(190,64,6,4.5,'#d6b07e',WMO,sw=2) 
b += P('M36 134 Q44 104 66 102','none','#ffffff',sw=3,ex=' stroke-opacity="0.5"')
for t in [(92,113),(104,114),(116,106)]: b += C(t[0],t[1],3,'#f4e2c6',WMO,sw=1.2)
icon(cat,'c-elegans','C. elegans',['caenorhabditis elegans','nematode','worm','roundworm','c elegans'],b)

# Arabidopsis
PL1, PLO = '#7cc27a', '#3f8a3c'
b = P('M100 172 V60','none',PLO,sw=6)+P('M100 172 V60','none','#9ad08f',sw=2.5)
b += P('M100 120 Q120 110 128 92','none',PLO,sw=4)+P('M100 96 Q82 86 78 66','none',PLO,sw=4)+P('M100 140 Q76 132 70 112','none',PLO,sw=4)
for (x,y,a) in [(130,96,30),(132,80,10),(76,70,-20),(70,50,-5),(68,114,-30),(108,72,40)]:
    b += G(R(-2.5,-12,5,24,'#a7d79b',PLO,rx=2.5,sw=2),f'translate({x} {y}) rotate({a})')
for (x,y) in [(100,44),(126,88),(80,60),(66,104)]:
    for k in range(4):
        a = k*math.pi/2 + 0.6
        b += C(round(x+4.5*math.cos(a),1),round(y+4.5*math.sin(a),1),4.2,'#ffffff','#9aa9a0',sw=1.6)
    b += C(x,y,2.4,'#f2c14e')
for i in range(8):
    a = i*45+10
    b += G(P('M0 0 Q-17 -26 -12 -50 Q0 -70 12 -50 Q17 -26 0 0 Z',PL1,PLO,sw=3)+L(0,-6,0,-52,PLO,sw=1.8),f'translate(100 172) scale(1 0.5) rotate({a})')
POT = P('M60 182 H140 L132 216 H68 Z','#d98c5f','#9a5a36') + R(54,176,92,12,'#e6a27a','#9a5a36',rx=4)
b = POT + b
for i in range(5):
    a = i*72+20
    b += G(P('M0 0 Q-12 -18 -8 -32 Q0 -44 8 -32 Q12 -18 0 0 Z','#9ad08f',PLO,sw=3),f'translate(100 170) scale(1 0.5) rotate({a})')
icon(cat,'arabidopsis','Arabidopsis plant',['arabidopsis thaliana','thale cress','plant','model plant','rosette'],b)

# budding yeast
YS, YSO = '#f2dfae', '#b8964a'
def ycell(x,y,rx,ry,a, bud=None):
    s = G(E(0,0,rx,ry,YS,YSO)+E(-rx*0.25,ry*0.1,rx*0.38,ry*0.36,'#e6cf93')+hlE(-rx*0.35,-ry*0.45,rx*0.32,ry*0.16,op=0.6),f'translate({x} {y}) rotate({a})')
    return s
b = ''
b += ycell(150,76,18,15,30)  # bud
b += ycell(112,96,36,30,20)
b += ycell(62,128,30,25,-20)
b += ycell(150,146,32,27,10) + ycell(196,132,13,11,0)
b += ycell(40,90,14,12,-30)
b += C(98,120,3,'#c9ab66')+C(120,124,2.5,'#c9ab66')
icon(cat,'budding-yeast','Budding yeast',['saccharomyces cerevisiae','yeast','fungi','budding','s cerevisiae'],b)

# Xenopus frog (top view)
FR, FRO = '#a9b56e', '#5f6b30'
parts = []
for sx in (1,-1):
    m = lambda x: round(100 + sx*(x-100),1)
    parts += [uT(f'M{m(86)} 148 Q{m(54)} 146 {m(52)} 164 Q{m(52)} 178 {m(68)} 182',20),
              uP(f'M{m(64)} 178 L{m(40)} 204 Q{m(46)} 212 {m(54)} 208 Q{m(58)} 218 {m(66)} 212 Q{m(76)} 216 {m(78)} 206 L{m(76)} 184 Z'),
              uT(f'M{m(76)} 92 Q{m(54)} 96 {m(50)} 76',10),
              uP(f'M{m(50)} 82 L{m(40)} 66 M{m(50)} 80 L{m(50)} 62 M{m(50)} 80 L{m(58)} 64')]
parts.append(uP('M100 40 Q130 40 136 74 Q144 120 126 156 Q114 172 100 172 Q86 172 74 156 Q56 120 64 74 Q70 40 100 40 Z'))
b = U(parts,FR,FRO)
b += E(86,62,9,8,'#c9d38c',FRO,sw=3)+E(114,62,9,8,'#c9d38c',FRO,sw=3)+C(86,61,3.5,DKE)+C(114,61,3.5,DKE)
for (x,y) in [(92,96),(110,104),(96,142),(108,130)]: b += C(x,y,3.5,'#8a9653')
b += hlP('M74 96 Q74 80 80 74 Q80 90 80 112 Z',op=0.4)
icon(cat,'xenopus-frog','Frog (Xenopus)',['xenopus laevis','frog','amphibian','xenopus','tadpole'],b)

# chicken egg
b = P('M100 20 Q150 20 160 110 Q166 180 100 186 Q34 180 40 110 Q50 20 100 20 Z','#f6e7cf','#c4a77c')
b += hlP('M70 60 Q84 34 100 32 Q82 52 76 86 Q70 92 68 82 Z',op=0.7) + sh('M152 120 Q150 172 100 178 Q140 160 148 110 Z','#c4a77c',0.25)
icon(cat,'chicken-egg','Chicken egg',['egg','chick embryo','embryonated egg','ovum','poultry'],b)

# rabbit
RB, RBO = '#ece8e3', '#8c7f73'
parts = [uE(144,58,10,32,'rotate(-12 144 58)'), uE(160,62,10,30,'rotate(14 160 62)'),
         uE(92,138,58,46), uC(156,104,30), uC(40,128,13), uE(128,180,20,9), uE(66,182,24,10)]
b = U(parts,RB,RBO)
b += G(E(144,60,4.5,22,EAR),'rotate(-12 144 58)')+G(E(160,64,4.5,20,EAR),'rotate(14 160 62)')
b += eye(166,98,4.5) + P('M182 112 L186 110 L184 115 Z',EAR,EARO,sw=2)
b += P('M184 116 L204 112 M184 118 L202 124','none',RBO,sw=1.6)
b += P('M110 172 Q118 150 136 158','none',RBO,sw=3)
b += hlP('M50 116 Q70 96 104 96 Q74 104 60 126 Z',op=0.6)
icon(cat,'rabbit','Rabbit',['rabbit','bunny','oryctolagus','antibody production','animal'],b)

# pig
PG, PGO = '#f6b9c0', '#c4707e'
parts = [uR(58,140,16,40,6), uR(140,140,16,40,6), uR(84,142,14,36,6), uR(116,142,14,36,6),
         uE(104,116,74,46), uC(172,104,30), uR(190,92,24,30,8), uP('M152 82 L150 56 L172 72 Z'), uP('M170 80 L178 54 L190 76 Z')]
b = P('M32 108 Q16 104 20 92 Q26 84 32 92 Q34 100 26 102','none',PGO,sw=3.5)
b += U(parts,PG,PGO)
b += R(204,94,10,26,'#f0a1ab',PGO,rx=5,sw=3)+E(209,102,2,3,'#a8505e')+E(209,112,2,3,'#a8505e')
b += eye(178,96,4.2) + P('M58 84 Q90 70 130 76 Q90 80 66 96 Z','#ffffff',ex=' fill-opacity="0.45"')
icon(cat,'pig','Pig',['pig','swine','porcine','sus scrofa','livestock','minipig'],b)

# macaque
MQ, MQO, MF = '#c8a882', '#8a6a45', '#f2c2b0'
b = P('M128 160 Q172 170 176 130 Q178 106 164 100','none',MQO,sw=9)+P('M128 160 Q172 170 176 130 Q178 106 164 100','none',MQ,sw=5)
parts = [uP('M64 104 Q60 80 100 78 Q140 80 136 104 L144 160 Q146 184 120 186 H80 Q54 184 56 160 Z'),
         uE(70,184,22,10), uE(130,184,22,10), uC(100,62,34), uC(64,62,10), uC(136,62,10)]
b += U(parts,MQ,MQO)
b += C(64,62,5,MF)+C(136,62,5,MF)
b += P('M100 40 Q122 40 124 60 Q126 74 116 84 Q108 92 100 92 Q92 92 84 84 Q74 74 76 60 Q78 40 100 40 Z',MF,'#c48f7b',sw=3)
b += eye(90,62,4)+eye(110,62,4) + P('M95 74 Q100 77 105 74','none','#a0665a',sw=2.5) + P('M92 82 Q100 86 108 82','none','#a0665a',sw=2.5)
b += P('M76 120 Q100 132 124 120','none',MQO,sw=3) + P('M70 140 Q60 160 72 176 M130 140 Q140 160 128 176','none',MQO,sw=3)
b += E(100,150,20,18,'#ddc4a6')
icon(cat,'macaque','Monkey (macaque)',['macaque','monkey','primate','rhesus','non-human primate','nhp'],b)

# dog
DG, DGO, DGE = '#e2b47a', '#94683a', '#9a6838'
parts = [uR(52,118,18,62,7), uR(72,120,16,60,7), uR(136,118,18,62,7), uR(156,118,16,60,7),
         uR(44,90,128,54,26), uP('M150 100 L162 52 Q170 34 188 42 L206 54 Q216 60 208 70 L188 76 L178 110 Z')]
b = P('M50 100 Q30 90 26 66','none',DGO,sw=10)+P('M50 100 Q30 90 26 66','none',DG,sw=5.5)
b += U(parts,DG,DGO)
b += P('M170 46 Q156 50 158 72 Q160 86 168 88 Q176 74 176 52 Z',DGE,DGO,sw=3)
b += eye(186,54,3.8) + C(210,62,4,DKE)
b += P('M90 92 Q120 112 150 100 Q130 124 100 124 Q80 120 90 92 Z','#f4e3c8')
b += P('M60 98 Q90 90 120 92 Q86 98 68 112 Z','#ffffff',ex=' fill-opacity="0.4"')
icon(cat,'dog','Dog',['dog','canine','beagle','canis familiaris','animal'],b)

# cow
CW, CWO, CP = '#f7f5f1', '#6b6660', '#3a3f4a'
parts = [uR(46,124,20,60,7), uR(70,126,18,56,7), uR(140,124,20,60,7), uR(162,126,18,56,7),
         uR(36,70,150,72,28), uP('M168 80 L176 62 Q186 52 200 56 L214 70 Q222 82 218 104 Q216 118 204 120 Q190 120 186 106 L176 104 Z')]
b = P('M40 84 Q22 96 24 132','none',CWO,sw=6)+P('M40 84 Q22 96 24 132','none',CW,sw=2.5)+E(24,136,4,7,CP)
b += U(parts,CW,CWO)
b += P('M60 72 Q80 78 84 98 Q78 118 58 112 Q44 100 46 84 Q50 74 60 72 Z',CP) + P('M120 72 H150 Q148 96 132 100 Q116 96 120 72 Z',CP)+ P('M150 120 Q160 108 176 114 Q178 132 168 140 H146 Q142 130 150 120 Z',CP)
b += P('M196 56 L190 42 Q196 40 200 52 Z','#d9cbb0',CWO,sw=2.5) + E(184,64,10,6,CW,CWO,sw=3)
b += R(202,96,20,24,'#f3b6b6','#c98585',rx=9,sw=3)+C(209,108,2,'#8a4a4a')+C(216,108,2,'#8a4a4a')
b += eye(200,78,4)
b += P('M100 142 Q112 158 124 142 Z','#f3b6b6','#c98585',sw=3)
icon(cat,'cow','Cow',['cow','cattle','bovine','bos taurus','livestock'],b)

# human figure
HU, HUO = '#b9c6d6', '#6b7c91'
parts = [uC(100,30,18), uP('M84 50 Q100 56 116 50 Q132 52 136 68 L146 128 Q148 136 140 136 Q134 136 132 128 L124 84 L124 120 L122 196 Q122 204 112 204 Q104 204 104 196 L102 132 H98 L96 196 Q96 204 88 204 Q78 204 78 196 L76 120 L76 84 L68 128 Q66 136 60 136 Q52 136 54 128 L64 68 Q68 52 84 50 Z')]
b = U(parts,HU,HUO)
b += hlP('M86 58 Q78 62 76 80 L80 110 Q84 80 92 60 Z',op=0.45)
icon(cat,'human-figure','Human figure',['person','human','body','patient','subject','individual','people'],b)

# patient in bed
b = R(14,90,8,110,INSO,rx=3)+R(196,120,8,80,INSO,rx=3)
b += R(176,10,4,150,'#a3aebb',INSO,rx=2,sw=2)+P('M178 18 H164','none',INSO,sw=3)+R(154,20,20,30,'#cfe6f7',GLO,rx=6,sw=2.5)+R(156,32,16,16,LIQ,rx=4)+P('M164 50 Q160 80 140 100','none','#a9c6dc',sw=2)
b += R(16,140,190,22,INS,INSO,rx=5) + R(18,124,180,18,'#ffffff',INSO,rx=6)
b += R(26,108,46,20,'#ffffff',INSO,rx=10)
b += C(54,98,16,SKIN,SKINO) + P('M40 94 Q42 80 56 80 Q68 82 70 92 Q60 88 40 94 Z',HAIR,HAIRO,sw=2.5)
b += P('M66 112 Q90 98 130 104 Q170 106 190 116 Q194 124 186 128 H70 Q62 124 66 112 Z','#8fbbe8','#4f7fb5')
b += P('M80 112 Q120 104 180 116','none','#4f7fb5',sw=2)
b += R(34,192,14,10,DK if False else '#3a4552',rx=3)+R(176,192,14,10,'#3a4552',rx=3) + C(28,196,6,'#3a4552')+C(196,196,6,'#3a4552')
icon(cat,'patient-in-bed','Patient in bed',['patient','hospital bed','inpatient','clinic','hospital','clinical'],b)

# doctor
COAT, COATO = '#f8fafc', '#8a96a3'
b = P('M40 200 Q40 140 76 128 L100 150 L124 128 Q160 140 160 200 Z',COAT,COATO)
b += P('M80 128 L100 150 L120 128 L114 122 H86 Z','#7fb0e0','#4f7fb5',sw=3)
b += P('M76 128 L92 178 L100 150 Z','#eef1f5',COATO,sw=3)+P('M124 128 L108 178 L100 150 Z','#eef1f5',COATO,sw=3)
b += R(90,106,20,20,SKIN,SKINO,rx=4)
b += C(100,78,32,SKIN,SKINO)
b += P('M68 76 Q66 44 100 42 Q134 44 132 76 Q124 60 100 58 Q80 58 68 76 Z',HAIR,HAIRO)
b += eye(88,80,3.5)+eye(112,80,3.5)+P('M92 94 Q100 100 108 94','none',SKINO,sw=2.5)
b += P('M84 132 Q74 160 88 172 Q96 176 98 166','none','#3a4552',sw=3.5) + P('M116 132 Q130 150 124 168','none','#3a4552',sw=3.5) + C(124,172,6,'#c7d0da','#3a4552',sw=3)
b += R(128,158,18,4,ACC,rx=2)
icon(cat,'doctor','Doctor',['physician','clinician','doctor','medical','healthcare','stethoscope'],b)

# scientist at bench
b = P('M44 170 Q44 116 76 106 L100 124 L124 106 Q156 116 156 170 Z',COAT,COATO)
b += P('M80 106 L100 124 L120 106 L114 100 H86 Z','#9b7fd1','#6a4fa3',sw=3)
b += R(90,86,20,18,SKIN,SKINO,rx=4)+C(100,62,28,SKIN,SKINO)
b += P('M72 60 Q70 30 100 30 Q130 30 128 60 Q118 46 100 46 Q84 46 72 60 Z',HAIR,HAIRO)
b += R(78,58,44,12,'#cfe6f7',GLO,rx=6,sw=2.5)+L(100,62,100,66,GLO,sw=2)
b += P('M90 82 Q100 86 110 82','none',SKINO,sw=2.5)
b += G(R(-5,-28,10,30,INS,INSO,rx=3,sw=2.5)+P('M-3 2 H3 L1 20 H-1 Z',GL,GLO,sw=2),'translate(150 120) rotate(15)')
b += C(150,136,9,SKIN,SKINO,sw=3)
b += P('M28 164 H186 V176 H28 Z','#9aa6b4',INSO) + R(36,176,10,30,'#c7d0da',INSO,rx=2,sw=3)+R(168,176,10,30,'#c7d0da',INSO,rx=2,sw=3)
b += P('M152 160 V146 L144 140 V136 H170 V140 L162 146 V160 Z',GL,GLO,sw=2.5)+R(146,152,22,8,PINK,rx=1)
b += P('M44 160 H76 L70 140 H50 Z',GL,GLO,sw=2.5)+P('M47 152 H73 L76 160 H44 Z',LIQ)+ P('M44 160 H76 L70 140 H50 Z','none',GLO,sw=2.5)
icon(cat,'scientist','Scientist at bench',['researcher','scientist','lab worker','bench','experiment','person'],b)

# tree
b = P('M92 200 L96 130 Q80 118 70 112 L76 108 Q90 116 98 120 L100 98 H108 L108 124 Q120 114 132 108 L136 112 Q122 122 110 134 L114 200 Z','#a97a52','#6e4b2c')
parts = [uC(70,96,34), uC(130,96,36), uC(100,64,40), uC(84,118,24), uC(122,120,26)]
b2 = U(parts,'#7cc27a','#3f8a3c')
b = b2.replace('','') 
b = P('M94 200 L96 140 H112 L114 200 Z','#a97a52','#6e4b2c') + b2 + P('M98 150 Q90 140 82 136 M110 146 Q118 138 126 134','none','#6e4b2c',sw=4)
b += hlP('M72 54 Q86 32 110 30 Q86 44 80 66 Z',op=0.3) + C(130,92,5,'#5ea95c')+C(80,92,5,'#5ea95c')+C(104,62,5,'#5ea95c')
b += P('M60 200 H150','none','#6e4b2c',sw=4)
icon(cat,'tree','Tree',['tree','plant','forest','ecology','environment','phylogeny'],b)

# mosquito (side view)
MS, MSO = '#8a7a6a', '#4a3e33'
b = ''
for (x0,y0,x1,y1,x2,y2) in [(96,108,70,150,50,196),(102,110,96,150,92,200),(108,108,130,148,150,196)]:
    b += P(f'M{x0} {y0} Q{x1} {y1-10} {x1} {y1} L{x2} {y2}','none',MSO,sw=2.5)
b += P('M100 96 Q120 40 172 30 Q160 64 108 100 Z','#e3f1fb','#8fb3cf',sw=2.5,ex=' fill-opacity="0.85"')
b += P('M98 100 Q60 70 52 40 Q84 52 104 96 Z','#e3f1fb','#8fb3cf',sw=2.5,ex=' fill-opacity="0.6"')
b += G(E(0,0,48,9,MS,MSO,sw=3)+''.join(L(-36+k*12,-8,-36+k*12,8,'#e9e1d6',sw=3) for k in range(7)),'translate(150 116) rotate(18)')
b += E(100,102,15,12,MS,MSO,sw=3)
b += C(74,96,10,MS,MSO,sw=3)+C(70,94,5,'#d04a3a')
b += P('M66 100 L20 124','none',MSO,sw=2.5) + P('M68 90 L44 72 M70 88 L52 66','none',MSO,sw=2)
icon(cat,'mosquito','Mosquito',['aedes','anopheles','mosquito','vector','insect','malaria','dengue'],b)

# tick (top view)
TK, TKO, TS = '#b5644a', '#6e3424', '#5a3326'
b = ''
for s in (1,-1):
    for (y,dx,dy) in [(84,52,-30),(98,58,-6),(112,56,16),(124,48,40)]:
        b += P(f'M{100+s*20} {y} Q{100+s*(20+dx*0.6)} {y+dy*0.2-8} {100+s*(20+dx)} {y+dy}','none',TS,sw=5)
b += P('M92 60 L96 44 H104 L108 60 Z',TS,TKO,sw=2.5)
b += E(100,118,36,46,TK,TKO)
b += P('M80 80 Q100 66 120 80 Q124 104 100 112 Q76 104 80 80 Z',TS,TKO,sw=2.5)
b += P('M84 132 Q100 140 116 132 M88 148 Q100 154 112 148','none','#8e4a35',sw=2.5)
b += hlP('M76 110 Q78 92 90 86 Q84 100 84 120 Z',op=0.3)
icon(cat,'tick','Tick',['tick','ixodes','lyme','arachnid','vector','parasite'],b)

# bat
BT, BTO = '#7a6a80', '#3e3242'
parts = [uP('M100 84 Q120 82 124 100 Q150 70 196 62 Q186 80 192 96 Q172 92 170 108 Q154 104 150 120 Q136 116 122 132 L100 150 L78 132 Q64 116 50 120 Q46 104 30 108 Q28 92 8 96 Q14 80 4 62 Q50 70 76 100 Q80 82 100 84 Z'),
         uC(100,76,16), uP('M88 66 L86 50 L96 62 Z'), uP('M112 66 L114 50 L104 62 Z')]
b = U(parts,BT,BTO)
b += E(100,112,14,22,'#9a8aa0')
b += C(94,76,3,'#ffffff')+C(106,76,3,'#ffffff')+C(94,76,1.5,DKE)+C(106,76,1.5,DKE)
b += P('M124 100 L150 120 M124 100 L170 108 M124 100 L192 96 M76 100 L50 120 M76 100 L30 108 M76 100 L8 96','none',BTO,sw=1.8)
icon(cat,'bat','Bat',['bat','chiroptera','reservoir host','flying mammal','zoonosis'],b)

# bird
BD, BDO = '#79a9d9', '#3f6f9f'
b = P('M74 150 L70 186 M90 152 L92 188 M62 186 H78 M84 188 H100','none','#c9823a',sw=3.5)
parts = [uP('M30 96 Q60 90 70 108 Q80 150 110 150 Q150 150 160 110 Q164 90 150 74 Q140 60 124 64 Q110 70 114 90 Q100 98 84 98 Q60 88 30 96 Z'), uC(138,74,24)]
b = b + U(parts,BD,BDO)
b += P('M160 70 L184 78 L160 86 Z','#f2a65a','#c9823a',sw=3)
b += P('M118 140 Q132 140 140 116 Q130 124 120 124 Q104 126 96 140 Q106 146 118 140 Z','#d9e8f6')
b += P('M70 104 Q100 98 124 112 Q112 130 84 128 Q70 120 70 104 Z','#5f8fc0',BDO,sw=3)
b += eye(146,70,4)
icon(cat,'bird','Bird',['bird','avian','songbird','finch','animal'],b)
save('org')
