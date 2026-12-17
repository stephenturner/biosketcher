import xml.etree.ElementTree as ET, glob, json, os, re
base = '/home/user/biosketcher/library/original'
man = json.load(open(base + '/manifest-a.json'))
bad = 0; ids = {}
allowed = {'svg','g','path','circle','ellipse','rect','polygon','polyline','line','defs','use','linearGradient','radialGradient','stop'}
for m in man:
    p = os.path.join(base, m['file'])
    t = ET.parse(p); r = t.getroot()
    sz = os.path.getsize(p)
    for el in r.iter():
        tag = el.tag.split('}')[1]
        if tag not in allowed: print('forbidden', tag, p); bad += 1
        for k in el.attrib:
            if k in ('class', 'style') or k.startswith('on'): print('attr', k, p); bad += 1
        for k in ('fill', 'stroke'):
            v = el.attrib.get(k)
            if v and v != 'none' and not re.fullmatch(r'#[0-9a-f]{6}', v): print('color', v, p); bad += 1
    if sz > 15000: print('big', sz, p)
    if r.attrib['width'] + ' ' + r.attrib['height'] != ' '.join(r.attrib['viewBox'].split()[2:]): print('dims', p); bad += 1
print('checked', len(man), 'bad', bad)
from collections import Counter
print(Counter(m['category'] for m in man))
