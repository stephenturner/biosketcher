import json, glob, os, re, xml.etree.ElementTree as ET
OUT = '/home/user/biosketcher/library/original'
icons = []
for n in ['lab1','lab2','org','ana','data']:
    icons += json.load(open(f'stage/{n}.json'))
bad = 0
allowed = {'svg','g','path','rect','circle','ellipse','polygon','line','polyline','defs','use'}
for i in icons:
    fp = os.path.join(OUT, i['file'])
    txt = open(fp).read()
    root = ET.fromstring(txt)
    for el in root.iter():
        tag = el.tag.split('}')[1]
        if tag not in allowed: print('bad tag', tag, fp); bad += 1
        for k,v in el.attrib.items():
            if k in ('class','style','id','href') or k.startswith('{'): print('bad attr', k, fp); bad += 1
            if k in ('fill','stroke') and v != 'none' and not re.fullmatch(r'#[0-9a-f]{6}', v): print('bad color', v, fp); bad += 1
    vb = root.get('viewBox').split()
    assert vb[2] == root.get('width') and vb[3] == root.get('height'), fp
    if len(txt) > 15000: print('big', len(txt), fp)
man = [dict(file=i['file'], name=i['name'], category=i['category'], tags=i['tags']) for i in icons]
assert len({m['file'] for m in man}) == len(man)
json.dump(man, open(os.path.join(OUT,'manifest-b.json'),'w'), indent=1)
from collections import Counter
print('total', len(man), Counter(m['category'] for m in man), 'bad', bad)
