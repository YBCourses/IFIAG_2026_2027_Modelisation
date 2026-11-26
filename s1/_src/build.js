// Assemble s1/slides.html = head + partA + partC + tail (les parties absentes sont ignorées).
const fs=require('fs'),path=require('path');const d=__dirname;
const rd=f=>fs.existsSync(path.join(d,f))?fs.readFileSync(path.join(d,f),'utf8'):'';
fs.writeFileSync(path.join(d,'..','slides.html'),rd('head.html')+rd('partA.html')+rd('partC.html')+rd('tail.html'));
console.log('slides.html assemblé');
