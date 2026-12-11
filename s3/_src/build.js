// Assemble s3/slides.html = head + partA1 (ouverture, ch. 1-2) + partA2 (ch. 3-6) + partC (le TP, le bilan) + tail.
// Tant que partA1 n'existe pas, l'ancienne partA est utilisée. Les parties absentes sont ignorées.
// Le jeton __V__ (cache) est remplacé par l'heure de l'assemblage.
const fs = require('fs'), path = require('path'); const d = __dirname;
const has = f => fs.existsSync(path.join(d, f));
const rd = f => has(f) ? fs.readFileSync(path.join(d, f), 'utf8') : '';
const A = has('partA1.html') ? rd('partA1.html') + rd('partA2.html') : rd('partA.html');
const out = (rd('head.html') + A + rd('partC.html') + rd('tail.html')).split('__V__').join(String(Date.now()));
fs.writeFileSync(path.join(d, '..', 'slides.html'), out);
console.log('s3/slides.html assemblé');
