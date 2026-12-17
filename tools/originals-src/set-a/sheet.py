import sys, os, json, glob, subprocess
# usage: sheet.py out.png file1.svg file2.svg ...  (or category dirs)
out = sys.argv[1]
SZ=int(os.environ.get('SZ','120'))
files = []
for a in sys.argv[2:]:
    if os.path.isdir(a): files += sorted(glob.glob(a + '/*.svg'))
    else: files.append(a)
cells = ''.join(f'<div class="c"><div class="i"><img src="file://{p}"></div><div class="n">{os.path.basename(p)[:-4]}</div></div>' for p in files)
html = f'''<html><body style="margin:0;background:#fff;font-family:sans-serif"><div style="display:flex;flex-wrap:wrap;width:1100px">
{cells}</div><style>.c{{width:{SZ+16}px;height:{SZ+36}px;margin:2px;border:1px solid #eee}}.i{{width:{SZ+16}px;height:{SZ+8}px;display:flex;align-items:center;justify-content:center}}
.i img{{width:{SZ}px;height:{SZ}px;object-fit:contain}}.n{{font-size:10px;text-align:center}}</style></body></html>'''
hp = out + '.html'
open(hp, 'w').write(html)
js = f'''const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1100,height:400}},deviceScaleFactor:1}});
await p.goto('file://{hp}');await p.waitForTimeout(300);await p.screenshot({{path:'{out}',fullPage:true}});await b.close();}})();'''
open(out + '.js', 'w').write(js)
subprocess.run(['node', out + '.js'], check=True)
print('ok', len(files))
