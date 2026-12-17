from lib import *
cat = 'Lab_Equipment'
DK = '#3d4752'
# micropipette
b = ''
b += R(40,6,20,12,ACC,ACCO,rx=4) + R(46,18,8,16,INS,INSO,rx=2)
b += R(70,26,16,10,ACC,ACCO,rx=3) + P('M78 36 V152 Q78 160 70 160 H58',"none",INSO,sw=5)
b += P('M28 52 Q10 54 12 70 Q14 80 28 78',INS,INSO)
b += P('M34 34 H66 Q72 34 72 42 V128 Q72 138 62 146 H38 Q28 138 28 128 V42 Q28 34 34 34 Z',INS,INSO)
b += R(38,56,24,30,SCR,DK,rx=3,sw=2.5) + R(43,62,14,4,'#9fd3f7',rx=1) + R(43,70,14,4,'#9fd3f7',rx=1) + R(43,78,14,4,'#9fd3f7',rx=1)
b += R(36,100,28,8,ACC,ACCO,rx=3,sw=2.5)
b += hlR(31,40,5,84,rx=2.5)
b += P('M40 146 H60 L56 188 H44 Z',INS,INSO)
b += R(39,156,22,9,'#c7d0da',INSO,rx=2,sw=2.5)
b += P('M43 186 H57 L51.5 234 H48.5 Z',GL,GLO,sw=3)
b += P('M46.4 214 H53.6 L51.5 234 H48.5 Z',LIQ)
icon(cat,'micropipette','Micropipette',['pipette','pipettor','p200','p1000','gilson','liquid handling'],b)

# multichannel pipette
b = ''
b += R(90,4,20,12,ACC,ACCO,rx=4) + R(96,16,8,14,INS,INSO,rx=2)
b += P('M78 50 Q60 52 62 68 Q64 78 78 76',INS,INSO)
b += P('M84 30 H116 Q122 30 122 38 V106 Q122 114 114 118 H86 Q78 114 78 106 V38 Q78 30 84 30 Z',INS,INSO)
b += R(88,50,24,26,SCR,DK,rx=3,sw=2.5) + R(93,56,14,4,'#9fd3f7',rx=1) + R(93,64,14,4,'#9fd3f7',rx=1)
b += hlR(81,36,5,70,rx=2.5)
b += P('M92 116 H108 V124 H92 Z',INS,INSO,sw=3)
b += R(36,124,128,20,INS,INSO,rx=5) + R(36,138,128,6,'#c7d0da',rx=0)+ R(36,124,128,20,'none',INSO,rx=5)
for i in range(8):
    x = 43.5 + i*16.1
    b += P(f'M{x-4} 144 H{x+4} L{x+3} 152 H{x-3} Z',INS,INSO,sw=2.5)
    b += P(f'M{x-5} 152 H{x+5} L{x+1.2} 204 H{x-1.2} Z',GL,GLO,sw=2.5)
    b += P(f'M{x-2.9} 182 H{x+2.9} L{x+1.2} 204 H{x-1.2} Z',LIQ)
icon(cat,'multichannel-pipette','Multichannel pipette',['8-channel','pipette','multi pipette','plate pipetting'],b)

# serological pipette
b = ''
g = ''
g += R(94,0,12,22,'#f6f2e6',GLO,rx=2,sw=3)  # cotton plug end
g += P('M93 20 H107 V196 L102 222 H98 L93 196 Z',GL,GLO,sw=3)
g += P('M93.0 140 H107 V196 L102 222 H98 L93 196 Z',LIQ)
g += P('M93 20 H107 V196 L102 222 H98 L93 196 Z','none',GLO,sw=3)
for i,y in enumerate(range(40,190,12)):
    g += L(93, y, 100 if i%2 else 103, y, GLO, sw=2)
g += hlR(95.5,24,3,160,rx=1.5,op=0.6)
b = G(g,'rotate(35 100 110)')
icon(cat,'serological-pipette','Serological pipette',['strippette','pipette','glass pipette','10 ml pipette'],b)

# pipette tip
b = R(82,20,36,14,GL,GLO,rx=3) + P('M84 34 H116 L103 196 H97 Z',GL,GLO) + P('M88 44 L90 120',"none",'#ffffff',sw=4,ex=' stroke-opacity="0.7"')
for y in (24,29): b += L(86,y,114,y,GLO,sw=1.5)
b += P('M95.6 150 H104.4 L103 196 H97 Z',LIQ)
icon(cat,'pipette-tip','Pipette tip',['tip','filter tip','disposable tip'],b)

# pipette tip box
b = R(30,70,180,70,ACC,ACCO,rx=6) + hlR(36,76,168,8,rx=3,op=0.3)
b += P('M24 50 H216 V72 H24 Z',INS,INSO)
for r in range(2):
    for c in range(10):
        x = 38+c*18; y = 56+r*8
for c in range(10):
    x = 38 + c*18
    b += P(f'M{x-5} 22 H{x+5} V28 H{x-5} Z',GL,GLO,sw=2)+P(f'M{x-4} 28 H{x+4} L{x+1} 56 H{x-1} Z',GL,GLO,sw=2)
b += R(24,46,192,8,'#c7d0da',INSO,rx=2,sw=3)
icon(cat,'pipette-tip-box','Pipette tip box',['tip rack','tips','box'],b)

# microcentrifuge tube closed
def mtube(liq=LIQ):
    b = P('M70 72 H130 V140 L108 200 Q100 212 92 200 L70 140 Z',GL,GLO)
    b += P('M73.7 150 H126.3 L108 200 Q100 212 92 200 Z',liq)
    b += P('M70 72 H130 V140 L108 200 Q100 212 92 200 L70 140 Z','none',GLO)
    b += hlR(78,78,7,60,rx=3.5,op=0.5)
    b += R(64,62,72,12,GL,GLO,rx=3)
    return b
b = mtube() + R(67,44,66,18,GL,GLO,rx=5) + R(72,48,56,4,'#ffffff',rx=2,ex=' fill-opacity="0.6"')
b += P('M136 66 Q154 64 152 50 Q150 40 133 48','none',GLO,sw=5)
icon(cat,'microcentrifuge-tube-closed','Microcentrifuge tube (closed)',['eppendorf','1.5 ml tube','epi tube','snap cap tube','sample tube'],b)

# open
b = mtube() 
b += P('M136 64 Q156 58 160 40','none',GLO,sw=5)
b += G(R(-33,-9,66,18,GL,GLO,rx=5)+R(-26,9,52,10,GL,GLO,rx=3)+hlR(-28,-5,56,4,rx=2,op=0.6),'translate(176 30) rotate(-30)')
icon(cat,'microcentrifuge-tube-open','Microcentrifuge tube (open)',['eppendorf','1.5 ml tube','open tube','snap cap tube'],b)

def conical(x0,w,top,bot,tip,cap,capo,lab=True):
    x1 = x0+w; cx = x0+w/2
    b = P(f'M{x0} {top} H{x1} V{bot} L{cx+5} {tip} Q{cx} {tip+4} {cx-5} {tip} L{x0} {bot} Z',GL,GLO)
    lv = top + (bot-top)*0.45
    b += P(f'M{x0} {lv} H{x1} V{bot} L{cx+5} {tip} Q{cx} {tip+4} {cx-5} {tip} L{x0} {bot} Z',LIQ)
    b += P(f'M{x0} {top} H{x1} V{bot} L{cx+5} {tip} Q{cx} {tip+4} {cx-5} {tip} L{x0} {bot} Z','none',GLO)
    if lab:
        b += R(x0+w*0.42,top+12,w*0.5,(bot-top)*0.3,'#ffffff',GLO,rx=2,sw=2)
        for k in range(3):
            yy = top+20+k*((bot-top)*0.3-14)/2
            b += L(x0+w*0.5,yy,x0+w*0.84,yy,'#a9c6dc',sw=2)
    for k in range(6):
        y = lv + 6 + k*((bot-lv-10)/6)
        b += L(x0+3,y,x0+(w*0.3 if k%2 else w*0.2),y,GLO,sw=2)
    b += hlR(x0+4,top+4,5,bot-top-12,rx=2.5,op=0.55)
    ch = 30
    b += R(x0-4,top-ch,w+8,ch+2,cap,capo,rx=4)
    for k in range(1,int((w+8)/8)):
        b += L(x0-4+k*8,top-ch+5,x0-4+k*8,top-3,capo,sw=2)
    b += hlR(x0,top-ch+3,w,4,rx=2,op=0.4)
    return b
icon(cat,'conical-tube-15ml','15 mL conical tube',['falcon tube','15 ml tube','centrifuge tube','conical'],conical(80,40,50,190,220,'#f2a65a','#b96f2a'))
icon(cat,'conical-tube-50ml','50 mL conical tube',['falcon tube','50 ml tube','centrifuge tube','conical'],conical(64,72,56,172,206,BLUE,ACCO))

# cryovial
b = P('M78 84 H122 V176 Q122 196 100 196 Q78 196 78 176 Z',GL,GLO)
b += P('M78 140 H122 V176 Q122 196 100 196 Q78 196 78 176 Z',LIQ)
b += P('M78 84 H122 V176 Q122 196 100 196 Q78 196 78 176 Z','none',GLO)
b += P('M88 196 L84 206 H116 L112 196',GL,GLO,sw=3)
b += R(92,100,26,32,'#ffffff',GLO,rx=2,sw=2)+L(96,110,114,110,'#a9c6dc',2)+L(96,118,110,118,'#a9c6dc',2)
b += hlR(82,90,4,80,rx=2,op=0.55)
b += R(72,46,56,40,INS,INSO,rx=5)
for k in range(1,7): b += L(72+k*8,52,72+k*8,80,INSO,sw=2)
b += R(76,36,48,12,PURP,PURPO,rx=4)
icon(cat,'cryovial','Cryovial',['cryotube','freezer vial','cryogenic vial','screw cap vial'],b)

# test tube
b = P('M82 30 H118 V176 Q118 196 100 196 Q82 196 82 176 Z',GL,GLO)
b += P('M82 120 H118 V176 Q118 196 100 196 Q82 196 82 176 Z',PINK)
b += E(100,120,18,3,'#f7bdd0')
b += P('M82 30 H118 V176 Q118 196 100 196 Q82 196 82 176 Z','none',GLO)
b += R(77,24,46,8,GL,GLO,rx=4)
b += hlR(87,36,5,130,rx=2.5,op=0.6)
icon(cat,'test-tube','Test tube',['glass tube','culture tube','tube'],b)

# test tube rack
b = ''
cols = [PINK, LIQ, YEL, GREEN]
tubes = ''
for i,cl in enumerate(cols):
    x = 46 + i*46
    tubes += P(f'M{x-11} 20 H{x+11} V130 Q{x+11} 142 {x} 142 Q{x-11} 142 {x-11} 130 Z',GL,GLO,sw=3)
    tubes += P(f'M{x-11} {70+i*8} H{x+11} V130 Q{x+11} 142 {x} 142 Q{x-11} 142 {x-11} 130 Z',cl)
    tubes += P(f'M{x-11} 20 H{x+11} V130 Q{x+11} 142 {x} 142 Q{x-11} 142 {x-11} 130 Z','none',GLO,sw=3)
    tubes += R(x-14,16,28,6,GL,GLO,rx=3,sw=3) + hlR(x-8,26,3,100,rx=1.5,op=0.6)
b += R(14,64,8,92,'#d7dde5',INSO,rx=2) + R(198,64,8,92,'#d7dde5',INSO,rx=2)
b += R(18,126,184,10,'#d7dde5',INSO,rx=3)
b += tubes
b += R(12,60,196,16,INS,INSO,rx=4)
for i in range(4):
    x = 46+i*46
    b += R(x-13,62,26,6,'#c7d0da',rx=2)
b += R(8,150,204,10,INS,INSO,rx=4)
icon(cat,'test-tube-rack','Test tube rack',['tube rack','rack','test tubes','samples'],b)

# beaker
b = P('M52 40 H150 V180 Q150 192 138 192 H62 Q50 192 50 180 V52 L40 44 Q38 40 44 40 Z',GL,GLO)
b += P('M50 110 H150 V180 Q150 192 138 192 H62 Q50 192 50 180 Z',LIQ)
b += E(100,110,50,4,'#a9d0f0')
b += P('M52 40 H150 V180 Q150 192 138 192 H62 Q50 192 50 180 V52 L40 44 Q38 40 44 40 Z','none',GLO)
for k,y in enumerate(range(60,180,20)):
    b += L(122 if k%2 else 128,y,150,y,GLO,sw=2.5)
b += hlR(58,50,7,126,rx=3.5,op=0.55)
icon(cat,'beaker','Beaker',['glassware','glass beaker','solution','chemistry'],b)

# Erlenmeyer
b = P('M84 28 H116 V84 L160 176 Q166 192 150 192 H50 Q34 192 40 176 L84 84 Z',GL,GLO)
b += P('M64.5 135 H135.5 L160 176 Q166 192 150 192 H50 Q34 192 40 176 Z',YEL)
b += P('M84 28 H116 V84 L160 176 Q166 192 150 192 H50 Q34 192 40 176 L84 84 Z','none',GLO)
b += R(80,22,40,8,GL,GLO,rx=4)
b += hlP('M88 34 H93 V86 L58 166 Q55 172 51 170 Q49 168 52 162 L88 84 Z',op=0.5)
for k,y in enumerate((150,165,180)): b += L(100,y,112 if k%2 else 118,y,'#b8952c',sw=2)
icon(cat,'erlenmeyer-flask','Erlenmeyer flask',['conical flask','flask','culture flask','glassware'],b)

# round bottom flask
b = P('M88 26 H112 V82 A50 50 0 1 1 88 82 Z',GL,GLO)
b += P('M54.6 150 H145.4 A50 50 0 0 1 54.6 150 Z',PINK)
b += P('M88 26 H112 V82 A50 50 0 1 1 88 82 Z','none',GLO)
b += R(84,20,32,8,GL,GLO,rx=4)
b += hlP('M70 110 Q78 96 92 92 Q84 104 78 122 Q74 128 70 122 Z',op=0.6) + hlR(92,32,4,46,rx=2,op=0.55)
icon(cat,'round-bottom-flask','Round-bottom flask',['rbf','boiling flask','flask','glassware','synthesis'],b)

# graduated cylinder
b = P('M76 26 H124 V176 H76 V34 L68 30 Q66 26 72 26 Z',GL,GLO)
b += P('M76 92 Q100 100 124 92 V176 H76 Z',LIQ)
b += P('M76 26 H124 V176 H76 V34 L68 30 Q66 26 72 26 Z','none',GLO)
for k,y in enumerate(range(44,172,12)):
    b += L(102 if k%2 else 96,y,124,y,GLO,sw=2)
b += hlR(81,34,5,136,rx=2.5,op=0.55)
b += P('M64 176 H136 L146 192 H54 Z',GL,GLO)
icon(cat,'graduated-cylinder','Graduated cylinder',['measuring cylinder','cylinder','volume','glassware'],b)

# petri dish empty (3/4 view)
def dish(inner):
    b = P('M20 104 V122 A80 30 0 0 0 180 122 V104',GL,GLO)
    b += E(100,104,80,30,'#eef7fd',GLO)
    b += inner
    b += P('M16 92 V102 A84 32 0 0 0 184 102 V92','#ffffff',GLO,sw=3,ex=' fill-opacity="0.35"')
    b += E(100,92,84,32,'#ffffff',GLO,sw=3,ex=' fill-opacity="0.35"')
    b += P('M40 84 Q70 68 120 68','none','#ffffff',sw=5,ex=' stroke-opacity="0.9"')
    return b
icon(cat,'petri-dish','Petri dish',['culture dish','plate','petri plate','dish'],dish(''))
col = E(100,108,72,25,'#f7e3a1','#d9b85c',sw=2.5)
import random
random.seed(4)
pts=[]
while len(pts)<13:
    x = random.uniform(-0.85,0.85); y = random.uniform(-0.8,0.8)
    if x*x+y*y < 0.7 and all((x-a)**2+(y-b_)**2>0.09 for a,b_ in pts): pts.append((x,y))
for i,(x,y) in enumerate(pts):
    r = random.choice([7,8,9,10])
    cl,co = (('#ffffff','#c9a64a') if i%3 else ('#f3f0e8','#c9a64a'))
    col += E(round(100+x*70,1),round(108+y*24,1),r,round(r*0.4,1),cl,co,sw=2)
icon(cat,'petri-dish-colonies','Petri dish with colonies',['agar plate','bacterial colonies','culture','colonies','plate'],dish(col))

# T75 flask
b = P('M30 62 H146 L174 92 V136 L146 166 H30 Q20 166 20 156 V72 Q20 62 30 62 Z',GL,GLO)
b += P('M20 124 H174 V136 L146 166 H30 Q20 166 20 156 Z',PINK)
b += P('M30 62 H146 L174 92 V136 L146 166 H30 Q20 166 20 156 V72 Q20 62 30 62 Z','none',GLO)
b += R(34,74,56,22,'#ffffff',GLO,rx=2,sw=2) + L(40,82,80,82,'#a9c6dc',2) + L(40,89,70,89,'#a9c6dc',2)
b += hlR(26,104,140,5,rx=2.5,op=0.6)
neck = R(-4,-15,26,30,GL,GLO,rx=2) + R(20,-19,28,38,ACC,ACCO,rx=4)
for k in (27,34,41): neck += L(k,-14,k,14,ACCO,sw=2)
b += G(neck,'translate(172 114) rotate(-28)')
icon(cat,'cell-culture-flask','Cell culture flask (T75)',['t75','t25','tissue culture flask','canted neck flask','cell culture','media'],b)

# 6-well plate
b = R(10,26,220,8,'#c9d9e8',GLO,rx=4) + R(10,10,220,148,GL,GLO,rx=12)
b += P('M22 10 L10 22','none',GLO,sw=3)
for r in range(2):
    for c in range(3):
        x = 50+c*70; y = 50+r*68
        b += C(x,y,29,'#f8fcff',GLO,sw=3)+C(x,y,24,PINK,'#d7809a',sw=2)+P(f'M{x-14} {y-12} A18 18 0 0 1 {x+4} {y-18}','none','#ffffff',sw=3.5,ex=' stroke-opacity="0.8"')
icon(cat,'6-well-plate','6-well plate',['multiwell plate','culture plate','tissue culture plate','well plate'],b)

# 96-well plate
b = R(6,6,228,156,GL,GLO,rx=10) + R(18,18,204,132,'#eef7fd',GLO,rx=4,sw=2.5)
b += P('M6 26 L26 6','none',GLO,sw=3)
for r in range(8):
    for c in range(12):
        b += C(round(30+c*16.36,2),round(29+r*15.7,2),6.2,PINK if (c<6 and r<4) else ('#f7f1c4' if c>=9 else '#ffffff'),GLO,sw=1.6)
icon(cat,'96-well-plate','96-well plate',['microplate','microtiter plate','assay plate','8x12','well plate','elisa'],b)

# syringe
g = R(30,86,120,28,GL,GLO,rx=3)
g += R(90,88,58,24,LIQ) + R(30,86,120,28,'none',GLO,rx=3)
g += R(84,86,8,28,SCR,SCR,rx=1,sw=1)
g += R(-6,96,90,8,INS,INSO,rx=2) + R(-14,84,10,32,INS,INSO,rx=3)
g += R(26,76,8,48,GL,GLO,rx=3)
for k,x in enumerate(range(100,146,9)): g += L(x,86,x,96 if k%2 else 100,GLO,sw=2)
g += P('M150 92 H160 L164 96 V104 L160 108 H150 Z',GL,GLO,sw=3)
g += R(164,97,16,6,'#7fcf9b','#3d8a5a',rx=1,sw=2.5)
g += P('M180 99 H226 L232 100 L226 101 H180 Z','#c7d0da',INSO,sw=2)
g += hlR(36,90,46,4,rx=2,op=0.6)
b = G(g,'rotate(-30 110 100)')
icon(cat,'syringe','Syringe',['injection','needle','syringe','dose','vaccine'],b)

# needle
g = P('M20 92 H66 L74 96 V104 L66 108 H20 Z','#7fcf9b','#3d8a5a')
g += L(30,92,30,108,'#3d8a5a',2) + L(40,92,40,108,'#3d8a5a',2)
g += R(74,96,12,8,'#c7d0da',INSO,rx=1,sw=2.5)
g += P('M86 98 H200 L214 100.5 L200 102 H86 Z','#d7dde5',INSO,sw=2.2)
g += hlR(24,95,38,3,rx=1.5,op=0.6)
b = G(g,'rotate(-30 110 100)')
icon(cat,'needle','Hypodermic needle',['needle','injection','hypodermic','sharps'],b)

# scalpel
g = P('M14 94 H112 Q118 94 118 100 Q118 106 112 106 H14 Q8 106 8 100 Q8 94 14 94 Z','#c7d0da',INSO)
for x in range(24,62,8): g += L(x,96,x,104,INSO,sw=1.8)
g += R(118,95,14,10,'#d7dde5',INSO,rx=1,sw=3)
g += P('M132 96 H170 Q196 96 206 108 Q186 112 150 106 L132 104 Z','#eef2f6',INSO)
g += P('M136 99 H170 Q186 99 196 105 Q180 104 150 102 L136 101 Z','#ffffff',ex=' fill-opacity="0.7"')
b = G(g,'rotate(-30 110 100)')
icon(cat,'scalpel','Scalpel',['blade','surgery','dissection','knife','surgical'],b)

save('lab1')
