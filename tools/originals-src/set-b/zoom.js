const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const files=process.argv.slice(3);const b=await chromium.launch();const p=await b.newPage();
await p.setViewportSize({width:1240,height:300});
const hp=__dirname+'/zoom.html';
fs.writeFileSync(hp,`<body style="margin:0;background:#fff">${files.map(f=>`<img src="file:///home/user/biosketcher/library/original/${f}" style="width:300px;height:290px;object-fit:contain;border:1px solid #ddd">`).join('')}</body>`);
await p.goto('file://'+hp);
await p.waitForTimeout(300);await p.screenshot({path:process.argv[2],fullPage:true});await b.close();})();
