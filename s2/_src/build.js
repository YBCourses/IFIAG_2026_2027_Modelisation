// Assemble s2/slides.html = head + partA1 (intro, ch.1) + partC1 (ch.2) + partA2 (ch.3) + partC2 (ch.4, 5, bilan) + tail.
// Les parties absentes sont ignorées.
const fs = require('fs'), path = require('path'); const d = __dirname;
const rd = f => fs.existsSync(path.join(d, f)) ? fs.readFileSync(path.join(d, f), 'utf8') : '';
fs.writeFileSync(path.join(d, '..', 'slides.html'),
  rd('head.html') + rd('partA1.html') + rd('partC1.html') + rd('partA2.html') + rd('partC2.html') + rd('tail.html'));
console.log('s2/slides.html assemblé');
