from lib import *
import math
cat = 'Anatomy'
HT, HTO = '#e46b6b', '#a83a3a'
VB, VBO = '#7d9ae0', '#3f5fa6'
AO = '#d65454'
LU, LUO = '#f2a7a7', '#c05f6b'
LV, LVO = '#b5563e', '#7a3324'
KD, KDO = '#c9645b', '#8a3a33'
BR, BRO = '#f3c2c8', '#c27a86'
ST, STO = '#f5b39b', '#c4735a'
BN, BNO = '#f5ecd7', '#b8a581'
SKIN, SKINO, HAIRO = '#f2c7a5', '#b5835e', '#3a2b20'
SK1, SK2, FAT = '#f6d5bf', '#f0b9a0', '#f7e8a8'
SKO = '#c48a6a'
def tube(d, w, f, s, sw=3.5):
    return P(d,'none',s,sw=w+2*sw) + P(d,'none',f,sw=w)

# heart
b = tube('M76 96 V20',18,VB,VBO)
b += tube('M110 84 V44 Q110 22 132 22 Q156 22 158 46 V84',22,AO,HTO)
b += tube('M118 32 L112 6',9,AO,HTO)+tube('M131 22 L131 2',9,AO,HTO)+tube('M144 25 L152 6',9,AO,HTO)
b += P('M110 84 V44 Q110 22 132 22 Q156 22 158 46 V84','none',AO,sw=22)
b += tube('M100 96 Q104 66 130 60 L178 58',20,VB,VBO) + tube('M150 60 L164 80',12,VB,VBO)
b += P('M150 60 L164 80','none',VB,sw=12) + P('M100 96 Q104 66 130 60 L178 58','none',VB,sw=20)
b += E(64,104,22,28,'#d95e5e',HTO)
b += P('M62 84 Q40 104 48 142 Q62 182 112 200 Q152 176 164 134 Q172 96 148 76 Q128 64 108 76 Q84 66 62 84 Z',HT,HTO)
b += P('M150 80 Q170 84 168 100 Q160 96 150 98 Z','#d95e5e',HTO,sw=3)
b += P('M114 84 Q108 130 120 190','none',HTO,sw=3) + P('M116 100 Q132 124 152 132','none','#c94a4a',sw=3)
b += P('M66 98 Q80 86 94 90 Q76 98 70 122 Q64 116 66 98 Z','#ffffff',ex=' fill-opacity="0.35"')
icon(cat,'heart','Heart',['heart','cardiac','cardiovascular','organ','myocardium','cardiology'],b)

# lungs
b = ''
for x in range(92,110,1): pass
b += P('M88 100 Q86 120 70 128 M112 100 Q114 120 130 128','none',LUO,sw=10)
b += P('M90 96 Q60 70 52 50 Q40 60 30 100 Q20 150 24 180 Q28 196 46 192 Q70 184 90 178 Q96 140 90 96 Z',LU,LUO)
b += P('M110 96 Q140 70 148 50 Q160 60 170 100 Q180 150 176 180 Q172 196 154 192 Q140 188 128 186 Q120 170 136 156 Q114 150 110 96 Z',LU,LUO)
b += R(92,14,16,78,'#e9d3c8','#b08a80',rx=6)
for y in range(22,88,9): b += L(94,y,106,y,'#b08a80',sw=2)
b += P('M100 90 L86 104 Q74 112 70 126 M86 104 Q76 116 62 120 M100 90 L114 104 Q126 112 130 126 M114 104 Q124 116 138 120','none','#c97a80',sw=5)
b += P('M70 126 L60 146 M70 126 L74 150 M62 120 L46 130 M130 126 L140 146 M130 126 L126 150 M138 120 L154 130','none','#d98d93',sw=3)
b += P('M38 110 Q42 80 52 64 Q48 90 46 120 Z','#ffffff',ex=' fill-opacity="0.35"')+P('M160 110 Q158 80 150 64 Q154 92 154 120 Z','#ffffff',ex=' fill-opacity="0.35"')
b += P('M44 150 Q60 146 80 156','none',LUO,sw=2.5)+P('M168 134 Q150 138 136 128','none',LUO,sw=2.5)
icon(cat,'lungs','Lungs',['lungs','lung','respiratory','pulmonary','trachea','bronchi','organ'],b)

# liver
b = P('M108 128 Q100 160 116 168 Q132 168 128 140 Q124 124 108 128 Z','#9ccf6a','#5f8f3a')
b += P('M18 82 Q36 50 110 50 Q168 52 198 68 Q208 78 194 88 Q164 100 142 118 Q112 146 80 150 Q38 148 24 124 Q12 104 18 82 Z',LV,LVO)
b += P('M130 54 Q122 90 132 124','none',LVO,sw=3)
b += P('M32 84 Q50 62 100 60 Q60 72 44 100 Z','#ffffff',ex=' fill-opacity="0.25"')
icon(cat,'liver','Liver',['liver','hepatic','gallbladder','organ','hepatocyte','digestive'],b)

# kidney
b = tube('M118 100 Q140 96 168 70',10,AO,HTO)+tube('M120 112 Q146 112 172 96',11,VB,VBO)
b += tube('M112 120 Q128 150 128 200',8,'#f2d3c0','#b08a70')
b += P('M96 26 Q140 26 144 66 Q146 86 130 96 Q118 104 118 116 Q118 128 132 138 Q146 150 140 172 Q132 200 96 200 Q46 198 40 128 Q36 52 96 26 Z',KD,KDO)
b += P('M96 40 Q128 42 130 66 Q130 82 116 90 Q104 98 104 116 Q104 132 118 146 Q128 156 124 172 Q118 186 96 186 Q58 184 54 128 Q52 62 96 40 Z','#d97a70')
for (x,y,a) in [(80,62,-40),(68,92,-80),(66,126,-100),(74,158,-130),(98,170,-170),(96,52,-10)]:
    b += G(P('M-11 -14 L11 -14 L2 12 H-2 Z','#a84c44'),f'translate({x} {y}) rotate({a+90})')
b += P('M118 104 Q100 100 92 110 Q90 120 100 128 Q110 132 116 124 Z','#f2d3c0','#b08a70',sw=2.5)
b += P('M60 70 Q72 48 92 42 Q76 58 68 84 Z','#ffffff',ex=' fill-opacity="0.3"')
icon(cat,'kidney','Kidney',['kidney','renal','nephron','ureter','organ','nephrology'],b)

# brain
b = tube('M128 140 Q130 170 124 198',22,'#e8aab4',BRO)
b += P('M136 136 Q130 122 152 120 Q186 118 194 136 Q196 160 166 166 Q140 166 136 136 Z','#e8aab4',BRO)
for k in range(4): b += P(f'M{142+k*1} {132+k*8} Q{165} {126+k*8} {190-k*3} {136+k*7}','none',BRO,sw=2)
b += P('M30 110 Q22 60 70 38 Q112 22 152 34 Q192 50 196 94 Q198 124 172 128 Q150 130 138 124 Q118 146 88 144 Q48 142 30 110 Z',BR,BRO)
for d in ['M44 76 Q58 66 66 78 Q74 90 86 82','M74 52 Q86 62 98 52 Q110 42 120 54','M128 44 Q140 56 154 50 Q166 46 172 60','M150 70 Q140 84 154 92 Q170 98 182 88','M100 72 Q110 86 124 78 Q136 70 142 84',
          'M50 100 Q64 96 72 108 Q80 120 94 112','M104 100 Q120 96 130 108','M160 108 Q172 116 186 110','M86 92 Q96 98 104 92 Q110 86 112 96']:
    b += P(d,'none',BRO,sw=3)
b += P('M64 120 Q100 102 150 112','none',BRO,sw=3.5)
b += P('M40 90 Q46 60 74 46 Q58 66 52 94 Z','#ffffff',ex=' fill-opacity="0.35"')
icon(cat,'brain','Brain',['brain','cerebrum','neuroscience','nervous system','cns','neurology','organ'],b)

# stomach
b = tube('M74 10 Q76 36 86 54',20,'#f0a58c',STO)
b += tube('M164 132 Q186 126 188 150 Q190 176 170 184',20,'#f0a58c',STO)
b += P('M78 50 Q50 54 46 92 Q42 142 84 166 Q124 184 160 150 Q170 140 164 128 Q150 140 128 134 Q110 126 112 96 Q114 64 96 52 Q88 46 78 50 Z',ST,STO)
for d in ['M62 96 Q70 120 92 138','M74 82 Q80 112 108 140','M60 120 Q76 146 108 156','M120 146 Q136 150 150 142']:
    b += P(d,'none','#e08e74',sw=3)
b += P('M56 84 Q60 62 76 58 Q64 74 62 100 Z','#ffffff',ex=' fill-opacity="0.35"')
icon(cat,'stomach','Stomach',['stomach','gastric','digestive','gi tract','organ','esophagus'],b)

# small intestine
si = 'M44 44 H156 Q176 44 176 64 Q176 84 156 84 H64 Q44 84 44 104 Q44 124 64 124 H156 Q176 124 176 144 Q176 164 156 164 H68 Q48 164 48 184 V200'
b = tube(si,30,ST,STO) + P(si,'none','#ffffff',sw=4,ex=' stroke-opacity="0.35" transform="translate(-4 -7)"')
for x in (60,90,120,150):
    for y in (44,84,124,164):
        b += L(x,y-12,x+4,y+12,'#e08e74',sw=2)
icon(cat,'small-intestine','Small intestine',['small intestine','bowel','gut','ileum','jejunum','digestive','gi tract'],b)

# colon
cl = 'M52 176 V60 Q52 36 76 36 H144 Q168 36 168 60 V150 Q168 172 146 172 Q120 172 120 188 V204'
b = tube(cl,32,'#eaa58d',STO)
pts = [(52,160),(52,136),(52,112),(52,88),(52,64),(80,36),(104,36),(128,36),(152,40),(168,66),(168,90),(168,114),(168,138)]
for (x,y) in pts:
    if x in (52,168) and y>50: b += P(f'M{x-15} {y} Q{x} {y+5} {x+15} {y}','none',STO,sw=2.5)
    else: b += P(f'M{x} {y-15} Q{x+5} {y} {x} {y+15}','none',STO,sw=2.5)
b += tube('M44 186 Q40 200 48 206',7,'#eaa58d',STO)
b += P('M44 70 Q46 46 68 42','none','#ffffff',sw=5,ex=' stroke-opacity="0.4"')
icon(cat,'colon','Colon (large intestine)',['colon','large intestine','bowel','gut microbiome','rectum','digestive','gi tract'],b)

# pancreas
PA, PAO = '#f2c98a', '#b58a44'
b = P('M30 118 Q22 90 44 82 Q62 78 76 92 Q110 98 150 84 Q180 72 196 60 Q206 58 204 70 Q196 92 160 108 Q120 126 84 128 Q74 152 50 150 Q32 146 30 118 Z',PA,PAO)
b += P('M48 118 Q80 112 120 108 Q160 98 194 70','none','#d9a456',sw=3)
for (x,y) in [(60,100),(96,108),(130,98),(160,88),(46,132),(70,140),(110,120),(150,106),(182,80)]:
    b += C(x,y,4,'#f7dbaa')
b += P('M40 96 Q52 86 64 90 Q50 96 44 108 Z','#ffffff',ex=' fill-opacity="0.4"')
icon(cat,'pancreas','Pancreas',['pancreas','pancreatic','islets','insulin','diabetes','organ','endocrine'],b)

# spleen
SP, SPO = '#a8506a', '#6e2a40'
b = P('M60 40 Q120 20 160 60 Q186 92 172 140 Q160 176 120 180 Q130 150 116 130 Q100 116 104 96 Q108 76 80 70 Q56 64 60 40 Z',SP,SPO)
b += tube('M116 128 Q90 130 66 150',7,AO,HTO)+tube('M110 112 Q84 112 60 128',8,VB,VBO)
b += P('M80 50 Q120 36 150 64 Q120 52 92 58 Z','#ffffff',ex=' fill-opacity="0.3"')
icon(cat,'spleen','Spleen',['spleen','splenic','lymphoid organ','immune','organ'],b)

# bladder
BL, BLO = '#f2b8a0', '#b87560'
b = tube('M60 10 Q60 50 78 76',8,'#f2d3c0','#b08a70')+tube('M140 10 Q140 50 122 76',8,'#f2d3c0','#b08a70')
b += tube('M100 170 V204',12,'#f2b8a0',BLO)
b += P('M100 60 Q160 60 164 120 Q164 160 118 172 H82 Q36 160 36 120 Q40 60 100 60 Z',BL,BLO)
b += P('M56 110 Q90 128 140 108 M60 136 Q100 150 144 134','none','#de9a80',sw=2.5)
b += P('M54 104 Q58 76 84 70 Q66 86 64 112 Z','#ffffff',ex=' fill-opacity="0.4"')
icon(cat,'bladder','Bladder',['bladder','urinary','urology','urine','organ','ureter'],b)

# thyroid
TH, THO = '#d0716b', '#8e3d39'
b = R(84,10,32,190,'#e9d3c8','#b08a80',rx=12)
for y in range(20,196,12): b += P(f'M86 {y} Q100 {y+4} 114 {y}','none','#b08a80',sw=2.5)
b += P('M98 120 Q72 132 60 160 Q46 176 34 160 Q20 120 40 80 Q52 56 66 70 Q76 90 86 108 Q96 116 100 116 Q104 116 114 108 Q124 90 134 70 Q148 56 160 80 Q180 120 166 160 Q154 176 140 160 Q128 132 102 120 Z',TH,THO)
b += P('M42 100 Q48 76 60 74 Q52 92 50 120 Z','#ffffff',ex=' fill-opacity="0.35"')+P('M144 84 Q154 80 158 96 Q150 90 146 100 Z','#ffffff',ex=' fill-opacity="0.35"')
icon(cat,'thyroid','Thyroid',['thyroid','endocrine','gland','neck','trachea','hormone'],b)

# skin cross-section
b = R(12,92,216,92,FAT,'#c9a84a')
for (x,y,r) in [(30,120,12),(58,112,14),(88,124,12),(118,112,13),(150,122,14),(182,112,12),(208,124,13),(40,154,14),(72,160,12),(104,152,14),(136,162,12),(168,152,14),(200,160,12),(24,176,8),(220,178,8)]:
    b += C(x,y,r,'#fbf1c4','#d9bf6a',sw=2)
b += P('M12 46 Q40 40 68 46 Q96 52 124 46 Q152 40 180 46 Q208 52 228 46 V96 H12 Z',SK2,SKO)
b += P('M12 34 Q40 26 68 34 Q96 42 124 34 Q152 26 180 34 Q208 42 228 34 V48 Q208 56 180 48 Q152 40 124 48 Q96 56 68 48 Q40 40 12 48 Z',SK1,SKO,sw=3)
b += P('M12 92 Q60 84 110 92 Q160 100 228 92','none','#d99a80',sw=2.5)
b += P('M60 132 Q66 100 64 70 Q62 50 66 10','none',HAIRO if False else '#5a4636',sw=4)
b += P('M54 136 Q50 116 56 96 Q58 78 58 60 H70 Q70 78 72 96 Q78 116 72 136 Q64 142 54 136 Z','#f6cdb6',SKO,sw=2.5)
b += P('M64 136 V60','none','#5a4636',sw=4)
b += E(80,84,6,9,'#f7e3a1','#c9a84a',sw=2)
b += P('M166 140 Q150 140 156 128 Q162 118 172 126 Q180 136 166 140 Z M164 128 V60 Q164 44 168 34','none','#7d9ae0',sw=3)
b += P('M12 84 Q60 76 100 84 Q140 92 180 80 Q210 72 228 78','none','#e0605c',sw=3.5)
b += P('M12 70 Q50 66 90 72 Q140 80 228 66','none','#6f8fd6',sw=3)
b += P('M12 34 Q40 26 68 34 Q96 42 124 34 Q152 26 180 34 Q208 42 228 34 V184 H12 Z','none',SKO,sw=3.5)
icon(cat,'skin-cross-section','Skin cross-section',['skin','epidermis','dermis','hypodermis','hair follicle','dermatology','layers','tissue'],b)

# long bone
parts = [uR(-12,-70,24,140,10), uC(-14,-80,20), uC(14,-80,20), uC(-14,80,18), uC(14,80,18), uR(-26,-86,52,20,10), uR(-24,66,48,20,10)]
b = G(U(parts,BN,BNO),'translate(100 110) rotate(-35)')
b += G(hlR(-7,-62,5,120,rx=2.5,op=0.6)+hlE(-18,-86,7,5,op=0.6),'translate(100 110) rotate(-35)')
icon(cat,'bone','Bone (long bone)',['bone','femur','skeleton','skeletal','osteology','humerus'],b)

# knee joint
CA, CAO = '#d6ecf6', '#6d9fc4'
b = P('M64 10 H116 V80 Q138 90 138 116 Q136 134 112 132 Q100 126 90 132 Q64 136 60 116 Q60 92 64 80 Z',BN,BNO)
b += P('M60 152 Q58 140 76 138 H124 Q140 138 140 152 Q138 164 122 168 V210 H78 V168 Q60 164 60 152 Z',BN,BNO)
b += R(126,166,14,44,BN,BNO,rx=5)
b += P('M62 118 Q74 140 92 136 Q100 130 108 136 Q126 140 138 118','none',CA,sw=6)
b += P('M60 140 Q72 134 84 138 M116 138 Q128 134 140 140','none','#9fc4dd',sw=7)
b += E(148,96,12,20,BN,BNO)
b += P('M72 16 V78','none','#ffffff',sw=5,ex=' stroke-opacity="0.5"') + P('M86 174 V204','none','#ffffff',sw=5,ex=' stroke-opacity="0.5"')
icon(cat,'knee-joint','Knee joint',['knee','joint','cartilage','femur','tibia','patella','arthritis','orthopedics'],b)

# eye (cross-section)
b = tube('M44 100 Q24 102 6 96',22,'#f2d99a','#b8964a')
b += C(100,100,64,'#f7f3ec','#b8a99a')
b += P('M100 40 A60 60 0 0 0 100 160','none','#e46b6b',sw=8)
b += C(100,100,56,'#eef5fb')
b += P('M148 56 Q194 100 148 144','#e3f1fb',GLO,sw=3)
b += P('M156 66 L150 86 M156 134 L150 114','none','#5a7fb5',sw=7)
b += E(140,100,10,20,'#d9ecf9',GLO,sw=3)
b += C(100,100,64,'none','#b8a99a')
b += P('M64 60 Q84 46 108 46','none','#ffffff',sw=6,ex=' stroke-opacity="0.8"')
icon(cat,'eye','Eye',['eye','eyeball','ocular','retina','lens','vision','ophthalmology'],b)

# ear (pinna)
b = P('M70 70 Q70 20 120 20 Q170 22 170 80 Q170 112 146 132 Q128 148 128 168 Q126 196 100 196 Q80 196 80 176','#f2c7a5',SKINO,sw=4)
b = P('M78 80 Q70 30 120 24 Q168 24 168 80 Q168 110 146 130 Q128 146 128 168 Q126 196 102 196 Q80 196 82 172 Q84 160 96 154 Q78 130 78 80 Z',SKIN,SKINO)
b += P('M96 80 Q96 44 124 44 Q150 46 150 78 Q150 100 134 114','none',SKINO,sw=3.5)
b += P('M112 72 Q118 58 132 64 Q140 72 132 90 Q124 104 120 120 Q116 132 104 132 Q96 124 104 110','none','#d9a07e',sw=7)
b += P('M106 92 Q118 96 116 112','none',SKINO,sw=3)
b += P('M90 52 Q100 30 124 30','none','#ffffff',sw=5,ex=' stroke-opacity="0.45"')
icon(cat,'ear','Ear',['ear','pinna','auricle','hearing','auditory','otology'],b)

# tooth
TO, TOO = '#f8f6ef', '#b3aa95'
b = P('M50 50 Q46 20 74 20 Q88 20 100 28 Q112 20 126 20 Q154 20 150 50 Q148 80 140 96 Q136 140 128 186 Q124 196 116 186 L104 130 Q100 122 96 130 L84 186 Q76 196 72 186 Q64 140 60 96 Q52 80 50 50 Z',TO,TOO)
b += P('M80 60 Q84 44 100 46 Q116 44 120 60 Q122 84 114 100 L110 160 Q108 166 106 160 L102 118 Q100 112 98 118 L94 160 Q92 166 90 160 L86 100 Q78 84 80 60 Z','#f3b6b6','#d08a8a',sw=2.5)
b += P('M58 52 Q58 34 72 30 Q66 46 66 70 Z','#ffffff',ex=' fill-opacity="0.8"')
b += P('M56 96 Q100 104 144 96','none','#d9cfb8',sw=3)
icon(cat,'tooth','Tooth',['tooth','molar','dental','teeth','enamel','dentistry','oral'],b)

# artery cross-section
b = C(100,100,84,'#f6d1b8','#c48a6a')
b += C(100,100,66,'#e07a7a','#a84a4a')
for k in range(24):
    a = k*math.pi/12
    b += L(round(100+52*math.cos(a),1),round(100+52*math.sin(a),1),round(100+62*math.cos(a),1),round(100+62*math.sin(a),1),'#c95e5e',sw=2.5)
b += C(100,100,48,'#f7dada','#c98585',sw=2.5)
b += C(100,100,42,'#fff6f4')
for (x,y,a) in [(84,86,20),(112,82,-30),(100,108,60),(78,114,-10),(122,112,30)]:
    b += G(E(0,0,11,7,'#e04848','#9a2a2a',sw=2)+E(0,0,4.5,2.5,'#b83434'),f'translate({x} {y}) rotate({a})')
b += P('M40 60 Q60 30 100 24','none','#ffffff',sw=5,ex=' stroke-opacity="0.5"')
icon(cat,'artery-cross-section','Artery (cross-section)',['artery','blood vessel','vascular','lumen','endothelium','tunica','cardiovascular'],b)

# capillary bed
b = ''
b += tube('M10 50 Q60 40 100 46 Q150 52 210 40',20,'#e46b6b',HTO)
b += tube('M10 160 Q60 170 100 164 Q150 158 210 170',20,'#7d9ae0',VBO)
cols = ['#d97a8e','#c48aa8','#a99ac0']
for (x0,x1) in [(40,48),(80,70),(120,128),(170,160)]:
    b += P(f'M{x0} 56 Q{x0+20} 90 {(x0+x1)//2} 105 Q{x1-20} 130 {x1} 154','none','#8a5a70',sw=10)
for (x0,x1) in [(40,48),(80,70),(120,128),(170,160)]:
    b += P(f'M{x0} 56 Q{x0+20} 90 {(x0+x1)//2} 105 Q{x1-20} 130 {x1} 154','none','#c98aa8',sw=5)
b += P('M50 105 Q80 96 100 108 Q130 116 165 105','none','#8a5a70',sw=10)+P('M50 105 Q80 96 100 108 Q130 116 165 105','none','#c98aa8',sw=5)
for (x,y) in [(30,46),(70,44),(120,48),(170,46),(40,164),(90,165),(150,160),(196,168)]:
    b += E(x,y,5,3,'#ffffff',ex=' fill-opacity="0.5"')
icon(cat,'capillary-bed','Capillary bed',['capillary','capillaries','microcirculation','arteriole','venule','blood vessel','vascular'],b)

# lymph node
LN, LNO = '#c9e3a0', '#6f9a3f'
b = tube('M40 30 Q50 50 66 60',8,'#e7f2c9',LNO)+tube('M100 14 V40',8,'#e7f2c9',LNO)+tube('M160 30 Q150 50 136 60',8,'#e7f2c9',LNO)+tube('M30 110 Q40 100 54 100',8,'#e7f2c9',LNO)
b += tube('M150 140 Q178 150 196 176',10,'#e7f2c9',LNO)
b += P('M100 40 Q160 40 172 92 Q176 120 156 130 Q146 136 148 150 Q140 176 100 178 Q36 176 30 110 Q30 40 100 40 Z',LN,LNO)
for (x,y,r) in [(62,80,14),(96,62,14),(134,72,14),(52,118,13),(80,150,13),(118,156,12)]:
    b += C(x,y,r,'#a8d06f','#6f9a3f',sw=2.5)+C(x,y,r*0.45,'#e2f0c6')
b += P('M100 110 Q120 118 146 138','none','#8fb85a',sw=4)
icon(cat,'lymph-node','Lymph node',['lymph node','lymphatic','immune','germinal center','follicle','lymphoid'],b)

# muscle bundle
MU, MUO = '#d9625e', '#9a3a36'
b = P('M150 64 L196 76 Q206 100 196 124 L150 136 Z','#f3ece0','#b3aa95')
b += P('M40 60 H150 Q162 100 150 140 H40 Z',MU,MUO)
for y in (76,92,108,124): b += P(f'M48 {y} Q100 {y-3} 148 {y}','none','#c24d4a',sw=2.5)
b += E(40,100,22,40,'#f0a8a0',MUO)
for (x,y,r) in [(32,78,8),(46,80,8),(30,96,9),(46,98,8),(36,114,8),(50,116,7),(38,130,6),(28,128,5)]:
    b += E(x,y,r*0.62,r,'#e47a74','#b84a46',sw=1.8)
b += P('M60 66 H140','none','#ffffff',sw=4,ex=' stroke-opacity="0.35"')
icon(cat,'muscle','Muscle bundle',['muscle','skeletal muscle','fascicle','myofiber','tendon','tissue'],b)

# uterus
UT, UTO = '#f2a7b3', '#c0607a'
OV, OVO = '#f5c6a5', '#c48a5a'
b = tube('M74 66 Q50 40 26 56',10,UT,UTO)+tube('M126 66 Q150 40 174 56',10,UT,UTO)
for s in (1,-1):
    x = 100 + s*80
    b += P(f'M{x} 50 L{x+s*10} 42 M{x} 56 L{x+s*12} 56 M{x} 62 L{x+s*10} 70','none',UTO,sw=3)
b += E(40,92,16,10,OV,OVO)+E(160,92,16,10,OV,OVO)
b += P('M66 60 Q100 52 134 60 Q140 100 116 132 V150 H84 V132 Q60 100 66 60 Z',UT,UTO)
b += P('M84 150 H116 V196 Q100 204 84 196 Z','#f7bfc9',UTO)
b += P('M80 72 Q100 66 120 72 Q114 100 100 118 Q86 100 80 72 Z','#e88a9c')
b += P('M74 66 Q80 62 88 62 Q78 80 80 100 Z','#ffffff',ex=' fill-opacity="0.35"')
icon(cat,'uterus','Uterus',['uterus','female reproductive','womb','fallopian tube','ovary','gynecology','reproductive'],b)

# ovary
b = tube('M44 70 Q30 40 60 30',10,UT,UTO)
b += P('M100 40 Q170 40 176 100 Q176 160 100 164 Q30 160 26 104 Q26 40 100 40 Z',OV,OVO)
for (x,y,r,c) in [(70,86,16,'#fbe6d4'),(122,76,12,'#fbe6d4'),(140,120,22,'#fdf3e7'),(78,134,10,'#fbe6d4'),(104,110,7,'#fbe6d4'),(54,112,7,'#fbe6d4')]:
    b += C(x,y,r,c,OVO,sw=2.5)
b += C(140,120,6,'#f2c14e','#b08622',sw=2)+C(70,86,4,'#f2a7b3')
b += C(98,148,10,'#f2c14e','#b08622',sw=2.5)
b += P('M40 90 Q50 56 84 50 Q60 66 52 100 Z','#ffffff',ex=' fill-opacity="0.35"')
icon(cat,'ovary','Ovary',['ovary','follicle','oocyte','corpus luteum','female reproductive','ovarian'],b)

# testis
TE, TEO = '#f2b9a7', '#b8715a'
b = tube('M134 52 Q150 20 132 6',10,'#e8a090',TEO)
b += P('M100 40 Q150 42 150 110 Q150 176 100 178 Q50 176 50 110 Q50 42 100 40 Z',TE,TEO)
b += P('M118 40 Q150 40 158 70 Q166 110 156 150 Q150 176 130 180 Q146 150 146 110 Q146 70 118 40 Z','#e8a090',TEO,sw=3)
b += P('M70 70 Q90 90 80 120 M90 60 Q110 90 100 140 M110 70 Q124 100 116 150','none','#d9907a',sw=2.5)
b += P('M64 80 Q66 56 86 50 Q74 66 72 96 Z','#ffffff',ex=' fill-opacity="0.4"')
icon(cat,'testis','Testis',['testis','testicle','testes','epididymis','male reproductive','sperm'],b)

# placenta
PC, PCO = '#c95b6a', '#8a3040'
b = E(100,110,90,64,PC,PCO)
b += E(100,106,80,54,'#d8707e')
for a in range(0,360,40):
    r = math.radians(a)
    x1,y1 = 100+64*math.cos(r), 106+44*math.sin(r)
    xm,ym = 100+36*math.cos(r+0.2), 106+24*math.sin(r+0.2)
    b += P(f'M100 106 Q{xm:.1f} {ym:.1f} {x1:.1f} {y1:.1f}','none','#6f8fd6',sw=4)
    b += P(f'M100 106 Q{100+30*math.cos(r-0.25):.1f} {106+20*math.sin(r-0.25):.1f} {100+58*math.cos(r-0.18):.1f} {106+40*math.sin(r-0.18):.1f}','none','#e04848',sw=2.5)
b += tube('M100 106 Q120 70 104 44 Q90 20 112 6',14,'#f0e4d8','#b8a581')
b += P('M100 100 Q118 70 104 46 Q92 24 110 10','none','#6f8fd6',sw=3,ex=' stroke-dasharray="6 5"')
b += C(100,106,8,'#f0e4d8','#b8a581',sw=3)
icon(cat,'placenta','Placenta',['placenta','umbilical cord','pregnancy','fetal','maternal','obstetrics'],b)

# spinal cord cross section
WM2, GM = '#f5ecdc', '#c9a8c0'
b = tube('M44 100 Q24 92 6 70',10,'#f2d99a','#b8964a')+tube('M156 100 Q176 92 194 70',10,'#f2d99a','#b8964a')
b += tube('M44 112 Q24 120 6 142',10,'#f2d99a','#b8964a')+tube('M156 112 Q176 120 194 142',10,'#f2d99a','#b8964a')
b += E(20,84,8,10,'#f7e3a1','#b8964a',sw=2.5) + E(180,84,8,10,'#f7e3a1','#b8964a',sw=2.5)
b += E(100,106,62,48,WM2,'#b8a581')
b += P('M100 96 Q86 80 72 66 Q66 62 68 72 Q76 88 84 98 Q70 108 64 128 Q62 140 72 136 Q86 122 100 116 Q114 122 128 136 Q138 140 136 128 Q130 108 116 98 Q124 88 132 72 Q134 62 128 66 Q114 80 100 96 Z',GM,'#8e6a86',sw=3)
b += C(100,106,3,'#ffffff','#8e6a86',sw=1.5)
b += P('M100 58 V70','none','#b8a581',sw=3)+P('M100 154 V142','none','#b8a581',sw=3)
icon(cat,'spinal-cord','Spinal cord (cross-section)',['spinal cord','cns','gray matter','white matter','nerve roots','neuroscience','spine'],b)

# human body with organs
HU, HUO = '#e8eef5', '#8a9bb0'
body = [uC(100,26,20), uP('M76 52 Q100 60 124 52 Q144 54 148 74 L158 150 Q160 160 152 160 Q144 160 144 150 L134 96 L134 136 L132 218 Q132 228 120 228 Q110 228 110 218 L104 150 H96 L90 218 Q90 228 80 228 Q68 228 68 218 L66 136 L66 96 L56 150 Q56 160 48 160 Q40 160 42 150 L52 74 Q56 54 76 52 Z')]
b = U(body,HU,HUO)
b += P('M88 22 Q90 10 100 10 Q112 10 114 22 Q112 32 100 32 Q88 32 88 22 Z',BR,BRO,sw=2.5)
b += P('M96 66 Q84 64 80 76 Q76 96 78 108 Q90 108 96 102 Z',LU,LUO,sw=2.5)+P('M104 66 Q116 64 120 76 Q124 96 122 108 Q110 108 104 102 Z',LU,LUO,sw=2.5)
b += P('M98 84 Q90 84 92 94 Q96 104 106 108 Q112 98 110 88 Q104 82 98 84 Z',HT,HTO,sw=2.5)
b += P('M78 112 Q90 106 104 112 Q100 124 86 126 Q78 124 78 112 Z',LV,LVO,sw=2.5)
b += P('M106 112 Q118 108 122 118 Q120 128 108 126 Z',ST,STO,sw=2.5)
b += P('M84 132 Q100 126 116 132 Q120 146 116 154 Q100 160 84 154 Q80 146 84 132 Z','#eaa58d',STO,sw=2.5)
b += P('M90 138 Q100 134 110 138 M88 146 Q100 142 112 146','none',STO,sw=2)
b += E(84,124,4,6,KD,KDO,sw=2)+E(116,124,4,6,KD,KDO,sw=2)
b += E(100,164,7,5,BL,BLO,sw=2)
icon(cat,'human-body-organs','Human body with organs',['body','anatomy','organs','human','systemic','whole body'],b)

# tumor mass
TU, TUO = '#b07cc6', '#6e3d8a'
b = tube('M20 170 Q50 150 70 140',8,'#e46b6b',HTO)+tube('M190 40 Q168 54 150 64',8,'#e46b6b',HTO)+tube('M186 168 Q160 156 146 142',7,'#7d9ae0',VBO)
b += P('M60 70 Q70 40 100 46 Q120 30 144 48 Q172 52 166 82 Q184 104 164 126 Q166 156 136 156 Q118 176 96 160 Q66 168 60 144 Q34 132 46 108 Q36 84 60 70 Z',TU,TUO)
for (x,y,r) in [(86,74,10),(120,66,12),(146,90,10),(72,110,11),(104,104,14),(140,126,11),(96,140,10),(120,146,7),(64,134,6)]:
    b += C(x,y,r,'#c49ad6','#8a5aa6',sw=2)+C(x+r*0.2,y+r*0.1,r*0.35,'#7d4a9a')
b += P('M70 140 Q86 120 96 110 M150 64 Q134 78 124 94','none','#c94a5a',sw=2.5)
b += P('M66 84 Q76 56 100 54 Q80 66 74 96 Z','#ffffff',ex=' fill-opacity="0.3"')
icon(cat,'tumor','Tumor mass',['tumor','cancer','neoplasm','oncology','malignancy','mass','angiogenesis'],b)

# breast (sagittal)
b = R(20,10,40,190,'#e8a090','#b8715a',rx=4)
for y in range(24,196,16): b += P(f'M24 {y} Q40 {y+6} 56 {y}','none','#c97a6a',sw=2.5)
b += P('M60 10 Q70 50 96 60 Q170 80 176 124 Q180 140 168 146 Q160 176 112 182 Q80 186 60 200 Z',SK1,SKO)
b += P('M62 20 Q74 56 98 66 Q164 86 168 122 Q170 138 160 140 Q150 168 112 174 Q80 178 62 190 Z',FAT,'#d9bf6a',sw=2)
for (x,y) in [(96,96),(112,122),(98,150),(124,92),(82,126),(132,150)]:
    b += C(x,y,7,'#f2a7b3','#c0607a',sw=2)+C(x+8,y-5,5,'#f2a7b3','#c0607a',sw=1.8)+C(x+6,y+7,5,'#f2a7b3','#c0607a',sw=1.8)
for (x,y) in [(104,96),(118,124),(104,152),(130,94),(88,128),(138,152)]:
    b += P(f'M{x} {y} Q{(x+172)/2} {(y+132)/2+4} 172 132','none','#d07890',sw=2.5)
b += E(178,132,8,9,'#e0909a',SKO,sw=3)
icon(cat,'breast','Breast',['breast','mammary gland','lobules','ducts','breast cancer','oncology'],b)

save('ana')
