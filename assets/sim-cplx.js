/* Simulations de la séance 3, partie complexité (aucun serveur nécessaire). S'ajoutent à l'objet Sim de sim.js.
   Sim.guessGame('#id')  : deviner un nombre entre 1 et 100, deux stratégies côte à côte, compteur d'essais.
   Sim.opCount('#id')    : suivre somme(notes) en comptant les opérations (modèle de coût unique : T(n) = 3n + 3).
   Sim.searchRace('#id') : recherche séquentielle contre dichotomie sur un tableau trié de 16 cases.
   Sim.raceBars('#id')   : barres A contre B pour n = 16, 1 024, un million, un milliard (échelle logarithmique).
   Sim.twoWritings('#id'): deux écritures de la somme (3n + 3 et 5n + 4), doubler n et lire les rapports.
   Sim.doubling('#id')   : doubler n pour une famille de croissance et lire le rapport des travaux.
   Sim.growthLab('#id')  : courbes des familles, curseur sur n, tableau d'opérations et temps estimé.
   Sim.loopCount('#id')  : deux boucles (imbriquées ou à la suite), régler n et m, voir le nombre d'exécutions. */
(function () {
  window.Sim = window.Sim || {};
  function $(s) { return typeof s === 'string' ? document.querySelector(s) : s; }
  function h(tag, attrs) {
    var e = document.createElement(tag); attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i]; if (c == null) continue;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function q(s) { return '<span class="y">"' + esc(s) + '"</span>'; }
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  /* Un nombre lisible : 1 234 567 ou 3,4 × 10³⁸ */
  function fmt(x) {
    if (x < 1e7) return (Math.round(x * 100) / 100).toLocaleString('fr-FR').replace(/ /g, ' ');
    var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    return (Math.round(m * 10) / 10).toString().replace('.', ',') + ' × 10' + sup(e);
  }
  function fr(x) { return Math.round(x).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u00a0'); }
  function fmtTime(s) {
    if (s < 1e-6) return 'moins d’une microseconde';
    if (s < 1e-3) return Math.round(s * 1e6) + ' µs';
    if (s < 1) return Math.round(s * 1e3) + ' ms';
    if (s < 60) return (Math.round(s * 10) / 10).toString().replace('.', ',') + ' s';
    if (s < 3600) return Math.round(s / 60) + ' min';
    if (s < 86400) return Math.round(s / 3600) + ' h';
    if (s < 86400 * 365) return Math.round(s / 86400) + ' jours';
    var y = s / (86400 * 365);
    if (y < 1e6) return Math.round(y).toLocaleString('fr-FR').replace(/ /g, ' ') + ' ans';
    return fmt(y) + ' ans';
  }

  /* ========== 1. Deviner un nombre : deux stratégies ========== */
  function guessGame(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var secret = 73, A, B, essais;
    var inSecret = h('input', { class: 'cx-in', type: 'text', inputmode: 'numeric', value: '73', 'aria-label': 'Le nombre secret, entre 1 et 100' });
    var panels = {}, notes = {}, cells = {}, counts = {}, msgs = {};
    var summary = h('div', { class: 'cx-sum' });
    function mkPanel(k, titre, sous) {
      var grid = h('div', { class: 'cx-grid' }); cells[k] = [];
      for (var i = 1; i <= 100; i++) { var c = h('i', { class: 'cx-c' }, String(i)); grid.appendChild(c); cells[k].push(c); }
      counts[k] = h('span', { class: 'cx-cnt' }, '0');
      msgs[k] = h('div', { class: 'cx-msg' }, ' ');
      panels[k] = h('div', { class: 'cx-pan' }, h('div', { class: 'cx-pt' }, h('b', null, titre), h('small', null, sous), h('span', { class: 'cx-row' }, 'Essais : ', counts[k])), grid, msgs[k]);
      return panels[k];
    }
    function reset() {
      var v = parseInt(inSecret.value.trim(), 10);
      if (!(v >= 1 && v <= 100)) { v = 73; inSecret.value = '73'; }
      secret = v; essais = 0;
      A = { g: 0, done: false, n: 0 }; B = { lo: 1, hi: 100, g: 0, done: false, n: 0 };
      draw('A'); draw('B');
      msgs.A.textContent = 'Pas encore d’essai.'; msgs.B.textContent = 'Pas encore d’essai.';
      summary.textContent = 'Le nombre secret est ' + secret + '. Cliquez sur « Essai suivant ».'; summary.className = 'cx-sum';
    }
    function draw(k) {
      var S = k === 'A' ? A : B;
      cells[k].forEach(function (c, i) {
        var v = i + 1, cls = 'cx-c';
        if (k === 'A') { if (v < S.g || (S.done && v < S.g)) cls += ' out'; }
        else { if (v < S.lo || v > S.hi) cls += ' out'; }
        if (v === S.g) cls += S.done ? ' win' : ' cur';
        c.className = cls;
      });
      counts[k].textContent = String(S.n);
    }
    function say(k, g, S) {
      var rest;
      if (g === secret) { msgs[k].innerHTML = 'Je propose <b>' + g + '</b> : <b class="ok">trouvé !</b> En <b>' + S.n + '</b> essai' + (S.n > 1 ? 's' : '') + '.'; return; }
      rest = k === 'A' ? (100 - g) : (S.hi - S.lo + 1);
      msgs[k].innerHTML = 'Je propose <b>' + g + '</b> : ' + (g < secret ? 'trop petit' : 'trop grand') + '. Il reste <b>' + rest + '</b> possibilité' + (rest > 1 ? 's' : '') + '.';
    }
    function step() {
      if (A.done && B.done) return;
      if (!A.done) {
        A.g += 1; A.n += 1; if (A.g === secret) A.done = true;
        say('A', A.g, A); draw('A');
      }
      if (!B.done) {
        B.g = Math.floor((B.lo + B.hi) / 2); B.n += 1;
        if (B.g === secret) B.done = true;
        else if (B.g < secret) B.lo = B.g + 1;
        else B.hi = B.g - 1;
        say('B', B.g, B); draw('B');
      }
      finish();
    }
    function finish() {
      if (A.done && B.done) {
        summary.className = 'cx-sum fin';
        summary.innerHTML = 'Pour trouver <b>' + secret + '</b> : stratégie A en <b>' + A.n + '</b> essais, stratégie B en <b>' + B.n + '</b> essais.';
      } else { summary.className = 'cx-sum'; summary.textContent = 'Le nombre secret est ' + secret + '. Continuez.'; }
    }
    function all() { var guard = 0; while (!(A.done && B.done) && guard++ < 200) step(); }
    function rnd() { inSecret.value = String(1 + Math.floor(Math.random() * 100)); reset(); }
    inSecret.addEventListener('change', reset);
    root.append(
      h('div', { class: 'cx-two' }, mkPanel('A', 'Stratégie A', 'un par un : 1, 2, 3…'), mkPanel('B', 'Stratégie B', 'toujours le milieu des possibilités')),
      summary,
      h('div', { class: 'ctl' }, h('label', { class: 'cx-lab' }, 'Nombre secret : ', inSecret), btn('Essai suivant ▶', step, 'pri'), btn('Tout jouer ▶▶', all), btn('Nombre au hasard', rnd), btn('↺ Recommencer', reset)));
    reset();
  }

  /* ========== 2. Compter les opérations d'une somme (modèle de coût unique) ========== */
  /* Modèle : ranger, additionner, comparer, lire une case = 1 chacun ; l'en-tête d'un for coûte 1 à chaque tour
     (prendre l'élément suivant) plus 1 pour le constat final « la liste est épuisée » : n + 1 en tout.
     Entrer dans une fonction et créer les données de l'appel ne se comptent pas.
     somme : total = 0 (1) + for (n + 1) + total = total + note (2n) + return (1) = 3n + 3. */
  function opCount(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var POOL = [12, 15, 9, 14, 7, 11, 8, 13];
    var n = 3, idx = 0, S = [];
    var codeBox = h('div', { class: 'cx-code' }), varsBox = h('div', { class: 'cx-vars' }), tblBox = h('div', { class: 'cx-ops' });
    var big = h('div', { class: 'cx-big' }), note = h('div', { class: 'ls-note cx-note' }), pos = h('span', { class: 'pos' });
    var nLab = h('span', { class: 'cx-nlab' }), call = h('div', { class: 'cx-call' });
    var LINES = [
      '<span class="k">def</span> somme(notes):',
      '    total = <span class="y">0</span>',
      '    <span class="k">for</span> note <span class="k">in</span> notes:',
      '        total = total + note',
      '    <span class="k">return</span> total'
    ];
    function build() {
      var vals = POOL.slice(0, n), total = 0, cnt = 0, tours = 0;
      var listTxt = '[' + vals.join(', ') + ']';
      S = [];
      /* r = [total=0 fait, passages par l'en-tête du for, passages par le corps, return fait] */
      function push(line, vars, note2, r) { S.push({ line: line, vars: vars, cnt: cnt, r: r, note: note2 }); }
      push(null, [], 'Le programme n’a pas encore démarré. On va l’appeler avec la liste <span class="mono">' + listTxt + '</span> : elle contient <b>' + n + '</b> notes, donc n = ' + n + '.', [0, 0, 0, 0]);
      push(0, [['notes', listTxt]], 'L’appel donne la liste à la fonction, qui l’appelle <span class="mono">notes</span>. <b>Entrer dans une fonction ne se compte pas</b>, pas plus que la préparation des données. Compteur : <b>0</b>.', [0, 0, 0, 0]);
      cnt += 1; push(1, [['notes', listTxt], ['total', '0']], '<span class="mono">total = 0</span> : on range la valeur 0 : <b>1</b> opération. Compteur : <b>' + cnt + '</b>.', [1, 0, 0, 0]);
      vals.forEach(function (v, i) {
        tours = i + 1; cnt += 1;
        push(2, [['notes', listTxt], ['total', String(total)], ['note', String(v)]], '<b>Tour ' + tours + '</b> : le <span class="mono">for</span> prend l’élément suivant, <span class="mono">note</span> vaut ' + v + ' : <b>1</b> opération. Compteur : <b>' + cnt + '</b>.', [1, tours, tours - 1, 0]);
        cnt += 2; total += v;
        push(3, [['notes', listTxt], ['total', String(total)], ['note', String(v)]], 'On additionne <b>puis</b> on range le résultat dans <span class="mono">total</span> : <b>2</b> opérations. Compteur : <b>' + cnt + '</b>.', [1, tours, tours, 0]);
      });
      cnt += 1;
      push(2, [['notes', listTxt], ['total', String(total)]], 'Il n’y a plus d’élément : le <span class="mono">for</span> le constate, <b>1</b> dernière opération. Compteur : <b>' + cnt + '</b>. C’est le « + 1 » de « n + 1 ».', [1, n + 1, n, 0]);
      cnt += 1;
      push(4, [['notes', listTxt], ['total', String(total)]], '<span class="mono">return total</span> renvoie le résultat : <b>1</b> opération. Compteur final : <b>' + cnt + '</b>.', [1, n + 1, n, 1]);
      push(null, [['notes', listTxt], ['total', String(total)]], 'Total : <b>' + cnt + '</b> opérations pour n = ' + n + '. La formule <b>3n + 3</b> donne 3 × ' + n + ' + 3 = <b>' + (3 * n + 3) + '</b> : elle est juste. Changez n avec « + une note » et recommencez.', [1, n + 1, n, 1]);
    }
    function render() {
      var st = S[idx];
      codeBox.innerHTML = '';
      LINES.forEach(function (l, i) { codeBox.appendChild(h('div', { class: 'cx-ln' + (st.line === i ? ' on' : '') }, h('span', { class: 'cx-no' }, String(i + 1)), h('span', { class: 'cx-tx', html: l }))); });
      call.innerHTML = '<span class="cx-cl">Appel</span> <span class="mono">somme(' + '[' + POOL.slice(0, n).join(', ') + ']' + ')</span> <span class="cx-nn">n = ' + n + '</span>';
      varsBox.innerHTML = '';
      if (!st.vars.length) varsBox.appendChild(h('div', { class: 'ls-none' }, 'Aucune variable pour l’instant.'));
      st.vars.forEach(function (v) {
        var prev = idx > 0 ? S[idx - 1].vars.filter(function (p) { return p[0] === v[0]; })[0] : null;
        varsBox.appendChild(h('div', { class: 'cx-var' + (!prev || prev[1] !== v[1] ? ' ch' : '') }, h('span', { class: 'cx-vn' }, v[0]), h('span', { class: 'cx-vv' }, v[1])));
      });
      big.innerHTML = 'Opérations comptées : <b>' + st.cnt + '</b>';
      var r = st.r, c = function (k, cost) { return r[k] ? r[k] : '·'; };
      function row(lineIdx, code, cost, fois, total) {
        return '<tr class="' + (st.line === lineIdx ? 'me' : '') + '"><td class="mono">' + code + '</td><td>' + cost + '</td><td>' + fois + '</td><td>' + total + '</td></tr>';
      }
      tblBox.innerHTML = '<table class="tbl cx-tbl"><tr><th>Ligne</th><th>Coût</th><th>Fois</th><th>Total</th></tr>' +
        row(1, 'total = 0', 1, r[0] ? 1 : '·', r[0] ? 1 : '·') +
        row(2, 'for note in notes', 1, r[1] || '·', r[1] || '·') +
        row(3, 'total = total + note', 2, r[2] || '·', r[2] ? 2 * r[2] : '·') +
        row(4, 'return total', 1, r[3] ? 1 : '·', r[3] ? 1 : '·') + '</table>';
      note.innerHTML = '<b>Étape ' + idx + ' / ' + (S.length - 1) + '</b> · ' + st.note;
      nLab.textContent = 'n = ' + n;
    }
    function go(i) { idx = Math.max(0, Math.min(S.length - 1, i)); render(); }
    function resize(d) { var m = Math.max(1, Math.min(POOL.length, n + d)); if (m === n) return; n = m; build(); go(0); }
    build();
    root.append(
      h('div', { class: 'cx-grid2' }, h('div', { class: 'cx-lft' }, call, h('div', { class: 'cx-cap' }, 'Le programme'), codeBox, h('div', { class: 'cx-cap' }, 'Les variables'), varsBox),
        h('div', { class: 'cx-rgt' }, big, h('div', { class: 'cx-cap' }, 'Le décompte, ligne par ligne'), tblBox)),
      note,
      h('div', { class: 'ctl' }, btn('◀ Précédent', function () { go(idx - 1); }), btn('Étape suivante ▶', function () { go(idx + 1); }, 'pri'), btn('↺ Recommencer', function () { go(0); }),
        h('span', { class: 'cx-sp' }), btn('− une note', function () { resize(-1); }), nLab, btn('+ une note', function () { resize(1); }), pos));
    go(0);
  }

  /* ========== 2b. Recherche séquentielle contre recherche dichotomique sur un tableau trié de 16 cases ========== */
  var SORTED = [3, 8, 11, 15, 19, 23, 27, 31, 38, 42, 47, 51, 56, 63, 71, 84];
  function traceSeq(x) {
    var tr = [{ i: null, q: 0, found: false, text: 'On cherche <b>' + x + '</b>. On commence par la première case.' }], q = 0;
    for (var i = 0; i < SORTED.length; i++) {
      q++; var hit = SORTED[i] === x;
      tr.push({ i: i, q: q, found: hit, text: 'Case ' + i + ' : on lit <b>' + SORTED[i] + '</b>. ' + (hit ? '<b class="ok">C’est ' + x + ' ! Trouvé en ' + q + ' comparaison' + (q > 1 ? 's' : '') + '.</b>' : 'Ce n’est pas ' + x + ', case suivante.') });
      if (hit) return tr;
    }
    tr.push({ i: null, q: q, found: false, done: true, text: 'Toutes les cases sont lues : <b class="bad">' + x + ' est absent</b>, après ' + q + ' comparaisons.' });
    return tr;
  }
  function traceDicho(x) {
    var lo = 0, hi = SORTED.length - 1, q = 0;
    var tr = [{ lo: lo, hi: hi, mid: null, q: 0, found: false, text: 'On cherche <b>' + x + '</b>. Au départ, les 16 cases (0 à 15) sont possibles.' }];
    while (lo <= hi) {
      var mid = (lo + hi) >> 1; q++;
      var v = SORTED[mid];
      if (v === x) { tr.push({ lo: lo, hi: hi, mid: mid, q: q, found: true, text: 'Case du milieu ' + mid + ' : <b>' + v + '</b>. <b class="ok">C’est ' + x + ' ! Trouvé en ' + q + ' comparaison' + (q > 1 ? 's' : '') + '.</b>' }); return tr; }
      if (v < x) { tr.push({ lo: lo, hi: hi, mid: mid, q: q, found: false, text: 'Case du milieu ' + mid + ' : <b>' + v + '</b>, plus petit que ' + x + '. On jette la moitié gauche.' }); lo = mid + 1; }
      else { tr.push({ lo: lo, hi: hi, mid: mid, q: q, found: false, text: 'Case du milieu ' + mid + ' : <b>' + v + '</b>, plus grand que ' + x + '. On jette la moitié droite.' }); hi = mid - 1; }
    }
    tr.push({ lo: lo, hi: hi, mid: null, q: q, found: false, done: true, text: 'Il ne reste plus aucune case : <b class="bad">' + x + ' est absent</b>, après ' + q + ' comparaisons.' });
    return tr;
  }
  function searchRace(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var target = 56, k = 0, TA, TB;
    var sel = h('select', { 'aria-label': 'Valeur cherchée', onchange: function () { target = +sel.value; reset(); } });
    SORTED.forEach(function (v) { sel.appendChild(h('option', { value: String(v) }, String(v))); });
    sel.appendChild(h('option', { value: '99' }, '99 (absent)'));
    sel.value = '56';
    function mk(titre) {
      var cells = [], row = h('div', { class: 'cx-arr' });
      for (var i = 0; i < SORTED.length; i++) {
        var c = h('div', { class: 'cx-ac' }, h('div', { class: 'cx-cell' }, String(SORTED[i])), h('div', { class: 'cx-idx' }, String(i)), h('div', { class: 'cx-ptr' }, ' '));
        row.appendChild(c); cells.push(c);
      }
      var cnt = h('span', { class: 'cx-cnt' }, '0'), msg = h('div', { class: 'cx-msg2' }, ' ');
      return { cells: cells, cnt: cnt, msg: msg, box: h('div', { class: 'cx-pan' }, h('div', { class: 'cx-pt' }, h('b', null, titre), h('span', { class: 'cx-row' }, 'Comparaisons : ', cnt)), row, msg) };
    }
    var A = mk('Méthode A · une case après l’autre'), B = mk('Méthode B · on coupe en deux');
    var sum = h('div', { class: 'cx-sum' });
    function paint() {
      var a = TA[Math.min(k, TA.length - 1)], b = TB[Math.min(k, TB.length - 1)], i;
      for (i = 0; i < SORTED.length; i++) {
        var ca = '', pa = ' ';
        if (a.i !== null) { if (i < a.i) ca = 'done'; if (i === a.i) { ca = a.found ? 'found' : 'cur'; pa = 'ici'; } }
        if (a.done) ca = 'done';
        A.cells[i].className = 'cx-ac ' + ca; A.cells[i].lastChild.textContent = pa;
        var cb = '', pb = ' ';
        if (b.mid !== null || b.done) cb = (i < b.lo || i > b.hi) ? 'out' : 'range';
        if (b.done) cb = 'out';
        if (b.mid !== null) {
          if (i === b.mid) { cb = b.found ? 'found' : 'cur'; pb = 'milieu'; }
          else if (i === b.lo) pb = 'début'; else if (i === b.hi) pb = 'fin';
        }
        B.cells[i].className = 'cx-ac ' + cb; B.cells[i].lastChild.textContent = pb;
      }
      A.cnt.textContent = String(a.q); B.cnt.textContent = String(b.q);
      A.msg.innerHTML = a.text; B.msg.innerHTML = b.text;
      var fin = k >= TA.length - 1 && k >= TB.length - 1;
      if (fin) {
        var qa = TA[TA.length - 1].q, qb = TB[TB.length - 1].q;
        sum.className = 'cx-sum fin';
        sum.innerHTML = 'Pour chercher <b>' + target + '</b> : méthode A en <b>' + qa + '</b> comparaisons, méthode B en <b>' + qb + '</b>. ' + (qa < qb ? 'Ici A gagne : la valeur était tout au début.' : (qa === qb ? 'Égalité.' : 'B gagne.'));
      } else { sum.className = 'cx-sum'; sum.innerHTML = 'On cherche <b>' + target + '</b> dans un tableau <b>trié</b>. Cliquez sur « Comparaison suivante ».'; }
    }
    function reset() { TA = traceSeq(target); TB = traceDicho(target); k = 0; paint(); }
    function next() { var m = Math.max(TA.length, TB.length) - 1; if (k < m) { k++; paint(); } }
    function all() { k = Math.max(TA.length, TB.length) - 1; paint(); }
    root.append(h('div', { class: 'cx-pair' }, A.box, B.box), sum,
      h('div', { class: 'ctl' }, h('label', { class: 'cx-lab' }, 'Valeur cherchée : ', sel), btn('Comparaison suivante ▶', next, 'pri'), btn('Tout jouer ▶▶', all), btn('↺ Recommencer', reset)));
    reset();
  }

  /* ========== 2c. Barres comparatives : A contre B quand n devient énorme (échelle logarithmique) ========== */
  function raceBars(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var rows = [[16, 16, 4], [1024, 1024, 10], [1e6, 1e6, 20], [1e9, 1e9, 30]];
    var wrap = h('div', { class: 'cx-bars' });
    rows.forEach(function (r) {
      wrap.appendChild(h('div', { class: 'cx-bt' }, 'Un tableau de ', h('b', null, fr(r[0])), ' cases'));
      var w1 = Math.log10(r[1]) / 9 * 100 + 1.5, w2 = Math.log10(r[2]) / 9 * 100 + 1.5;
      var b1 = h('div', { class: 'cx-bar a', style: 'width:' + w1 + '%' }), b2 = h('div', { class: 'cx-bar b', style: 'width:' + w2 + '%' });
      wrap.appendChild(h('div', { class: 'cx-br' }, h('span', { class: 'cx-bl' }, 'Méthode A'), h('div', { class: 'cx-trk' }, b1), h('span', { class: 'cx-bv' }, fr(r[1]))));
      wrap.appendChild(h('div', { class: 'cx-br' }, h('span', { class: 'cx-bl' }, 'Méthode B'), h('div', { class: 'cx-trk' }, b2), h('span', { class: 'cx-bv' }, fr(r[2]))));
    });
    root.append(wrap, h('div', { class: 'cx-bn' }, 'Nombre de comparaisons au pire. Les barres sont tracées à l’échelle logarithmique : sans cela, la barre de B serait invisible.'));
  }

  /* ========== 2d. Deux écritures de la même somme : doubler n ========== */
  function twoWritings(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var f1 = function (n) { return 3 * n + 3; }, f2 = function (n) { return 5 * n + 4; };
    var rows = [4], out = h('div', { class: 'cx-dbl' }), verdict = h('div', { class: 'cx-verdict' });
    var code1 = h('div', { class: 'cx-code cx-mini', html:
      '<div class="cx-ln"><span class="cx-tx"><span class="k">def</span> somme(notes):</span></div>' +
      '<div class="cx-ln"><span class="cx-tx">    total = <span class="y">0</span></span></div>' +
      '<div class="cx-ln"><span class="cx-tx">    <span class="k">for</span> note <span class="k">in</span> notes:</span></div>' +
      '<div class="cx-ln"><span class="cx-tx">        total = total + note</span></div>' +
      '<div class="cx-ln"><span class="cx-tx">    <span class="k">return</span> total</span></div>' });
    var code2 = h('div', { class: 'cx-code cx-mini', html:
      '<div class="cx-ln"><span class="cx-tx"><span class="k">def</span> somme_et_compte(notes):</span></div>' +
      '<div class="cx-ln"><span class="cx-tx">    total = <span class="y">0</span></span></div>' +
      '<div class="cx-ln hl"><span class="cx-tx">    compteur = <span class="y">0</span></span></div>' +
      '<div class="cx-ln"><span class="cx-tx">    <span class="k">for</span> note <span class="k">in</span> notes:</span></div>' +
      '<div class="cx-ln"><span class="cx-tx">        total = total + note</span></div>' +
      '<div class="cx-ln hl"><span class="cx-tx">        compteur = compteur + <span class="y">1</span></span></div>' +
      '<div class="cx-ln"><span class="cx-tx">    <span class="k">return</span> total</span></div>' });
    function draw() {
      var html = '<table class="tbl cx-tbl"><tr><th>n</th><th>3n + 3</th><th>Rapport</th><th>5n + 4</th><th>Rapport</th></tr>';
      rows.forEach(function (n, i) {
        var a = f1(n), b = f2(n), ra = i ? '× ' + fmt(a / f1(rows[i - 1])) : '·', rb = i ? '× ' + fmt(b / f2(rows[i - 1])) : '·';
        html += '<tr class="' + (i === rows.length - 1 && i > 0 ? 'me' : '') + '"><td>' + fmt(n) + '</td><td>' + fmt(a) + '</td><td>' + ra + '</td><td>' + fmt(b) + '</td><td>' + rb + '</td></tr>';
      });
      out.innerHTML = html + '</table>';
      var on = rows.length >= 5;
      verdict.className = 'cx-verdict' + (on ? ' on' : '');
      verdict.innerHTML = on ? '<b>Verdict.</b> Les deux rapports se rapprochent de <b>2</b>. Les constantes (3 ou 5, + 3 ou + 4) changent le <b>total</b>, pas la <b>façon de grandir</b> : les deux écritures sont <b>linéaires</b>.' : 'Doublez n plusieurs fois et regardez les colonnes « Rapport ».';
    }
    function more() { if (rows.length >= 8) return; rows.push(rows[rows.length - 1] * 2); draw(); }
    function reset() { rows = [4]; draw(); }
    root.append(h('div', { class: 'cx-two2' }, h('div', null, h('div', { class: 'cx-cap' }, 'Écriture 1'), code1, h('div', { class: 'cx-cap' }, 'Écriture 2 : une ligne de plus dans la boucle'), code2), h('div', null, out, verdict)),
      h('div', { class: 'ctl' }, btn('Doubler n ▶', more, 'pri'), btn('↺ Recommencer', reset)));
    draw();
  }

  /* ========== 3. Le test du doublement ========== */
  var FAM = [
    { id: 'c', nom: '1', lib: 'constante', f: function () { return 1; }, verdict: 'Le travail <b>ne bouge pas</b> quand n double : famille <b>constante</b>, notée 1.' },
    { id: 'l', nom: 'log n', lib: 'logarithmique', f: function (n) { return Math.log2(n); }, verdict: 'Quand n double, le travail augmente de <b>1 seul pas</b> : famille <b>log n</b>. Très efficace.' },
    { id: 'n', nom: 'n', lib: 'linéaire', f: function (n) { return n; }, verdict: 'Quand n double, le travail <b>double</b> : famille <b>linéaire</b>, notée n.' },
    { id: 'n2', nom: 'n²', lib: 'quadratique', f: function (n) { return n * n; }, verdict: 'Quand n double, le travail est <b>multiplié par 4</b> : famille <b>n²</b>.' },
    { id: 'e', nom: '2ⁿ', lib: 'exponentielle', f: function (n) { return Math.pow(2, n); }, verdict: 'Le rapport <b>explose</b> : chaque fois qu’on double n, le travail est <b>élevé au carré</b>. Famille <b>exponentielle</b>, inutilisable.' },
    { id: 't', nom: '3n + 3', lib: 'notre somme', f: function (n) { return 3 * n + 3; }, verdict: 'Le rapport se rapproche de <b>2</b> : notre programme de somme est de la famille <b>linéaire</b>.' }
  ];
  function doubling(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var fam = FAM[2], rows = [], n0 = 4;
    var tabs = h('div', { class: 'cx-tabs' }), out = h('div', { class: 'cx-dbl' }), verdict = h('div', { class: 'cx-verdict' });
    function reset() { rows = [{ n: n0 }]; draw(); }
    function more() { if (rows.length >= 7) return; rows.push({ n: rows[rows.length - 1].n * 2 }); draw(); }
    function pick(f) { fam = f; reset(); }
    function draw() {
      [].forEach.call(tabs.children, function (b, i) { b.classList.toggle('on', FAM[i] === fam); });
      var html = '<table class="tbl cx-tbl"><tr><th>n</th><th>Opérations : ' + fam.nom + '</th><th>Rapport avec la ligne précédente</th></tr>';
      rows.forEach(function (r, i) {
        var v = fam.f(r.n), prev = i ? fam.f(rows[i - 1].n) : null, rap = '';
        if (prev !== null) {
          if (fam.id === 'l') rap = '+ ' + fmt(v - prev) + ' pas';
          else if (fam.id === 'c') rap = '× 1';
          else rap = '× ' + fmt(v / prev);
        }
        html += '<tr class="' + (i === rows.length - 1 && i > 0 ? 'me' : '') + '"><td>' + fmt(r.n) + '</td><td>' + fmt(v) + '</td><td>' + (rap || '·') + '</td></tr>';
      });
      out.innerHTML = html + '</table>';
      verdict.innerHTML = rows.length >= 4 ? '<b>Verdict.</b> ' + fam.verdict : 'Doublez n plusieurs fois et regardez la dernière colonne.';
      verdict.className = 'cx-verdict' + (rows.length >= 4 ? ' on' : '');
    }
    FAM.forEach(function (f) { tabs.appendChild(btn(f.nom, function () { pick(f); }, 'cx-tab')); });
    root.append(h('div', { class: 'cx-cap' }, 'Choisissez une famille, puis doublez n : 4, 8, 16, 32…'), tabs, out, verdict,
      h('div', { class: 'ctl' }, btn('Doubler n ▶', more, 'pri'), btn('↺ Recommencer', reset)));
    reset();
  }

  /* ========== 4. Les courbes ========== */
  var CURVES = [
    { nom: '1', f: function () { return 1; }, col: 'var(--muted)' },
    { nom: 'log n', f: function (n) { return Math.max(0, Math.log2(n)); }, col: '#1D8FC4' },
    { nom: 'n', f: function (n) { return n; }, col: 'var(--ok)' },
    { nom: 'n²', f: function (n) { return n * n; }, col: 'var(--orange)' },
    { nom: '2ⁿ', f: function (n) { return Math.pow(2, n); }, col: 'var(--bad)' }
  ];
  function growthLab(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var NS = 'http://www.w3.org/2000/svg', W = 760, H = 430, PL = 56, PB = 40, PT = 16, PR = 18;
    var n = 10;
    var slider = h('input', { type: 'range', min: '2', max: '60', value: String(n), 'aria-label': 'La taille n' });
    var nOut = h('b', { class: 'cx-nval' });
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'cx-svg'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Courbes de croissance des cinq familles');
    var tbl = h('div', { class: 'cx-tblw' }), legend = h('div', { class: 'cx-leg' });
    CURVES.forEach(function (c) { legend.appendChild(h('span', { class: 'cx-lg' }, h('i', { style: 'background:' + c.col }), c.nom)); });
    function s(tag, attrs, txt) { var e = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (txt != null) e.textContent = txt; return e; }
    function draw() {
      n = parseInt(slider.value, 10); nOut.textContent = String(n);
      var ymax = Math.max(10, n * n), iw = W - PL - PR, ih = H - PT - PB;
      var X = function (x) { return PL + (x / n) * iw; }, Y = function (y) { return PT + ih - (y / ymax) * ih; };
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(s('rect', { x: PL, y: PT, width: iw, height: ih, fill: 'var(--surface)', stroke: 'var(--line)', 'stroke-width': 2 }));
      [0, 0.5, 1].forEach(function (t) {
        var yy = PT + ih - t * ih;
        svg.appendChild(s('line', { x1: PL, x2: PL + iw, y1: yy, y2: yy, stroke: 'var(--line)', 'stroke-width': 1 }));
        svg.appendChild(s('text', { x: PL - 8, y: yy + 6, 'text-anchor': 'end', 'font-size': 18, fill: 'var(--muted)' }, fmt(t * ymax)));
      });
      svg.appendChild(s('text', { x: PL + iw / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': 19, fill: 'var(--muted)' }, 'n : la taille (de 1 à ' + n + ')'));
      svg.appendChild(s('text', { x: 18, y: PT + 20, 'font-size': 19, fill: 'var(--muted)' }, ''));
      CURVES.forEach(function (c) {
        var pts = [], steps = 120, off = false;
        for (var i = 0; i <= steps; i++) {
          var x = 1 + (n - 1) * i / steps, y = c.f(x);
          if (y > ymax) { var xp = i ? 1 + (n - 1) * (i - 1) / steps : x, yp = i ? c.f(xp) : y; var t = (ymax - yp) / (y - yp); pts.push(X(xp + (x - xp) * t) + ',' + Y(ymax)); off = true; break; }
          pts.push(X(x) + ',' + Y(y));
        }
        svg.appendChild(s('polyline', { points: pts.join(' '), fill: 'none', stroke: c.col, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        if (off) svg.appendChild(s('text', { x: pts[pts.length - 1].split(',')[0], y: PT + 16, 'font-size': 18, fill: c.col, 'text-anchor': 'middle', 'font-weight': 800 }, c.nom + ' ↑'));
      });
      var html = '<table class="tbl cx-tbl"><tr><th>Famille</th><th>Opérations pour n = ' + n + '</th><th>Temps (100 millions d’op./s)</th></tr>';
      CURVES.forEach(function (c) {
        var v = c.f(n);
        html += '<tr><td><i class="cx-sw" style="background:' + c.col + '"></i><b>' + c.nom + '</b></td><td>' + fmt(v) + '</td><td>' + fmtTime(v / 1e8) + '</td></tr>';
      });
      tbl.innerHTML = html + '</table>';
    }
    slider.addEventListener('input', draw);
    root.append(h('div', { class: 'cx-lab2' }, h('label', null, 'Faites grandir n : '), slider, h('span', null, 'n = '), nOut),
      h('div', { class: 'cx-two2' }, h('div', { class: 'cx-chart' }, svg, legend), tbl));
    draw();
  }

  /* ========== 5. Deux boucles : imbriquées ou à la suite ========== */
  var FRUITS = ['pomme', 'poire', 'kiwi', 'mangue', 'datte', 'figue'], COULEURS = ['rouge', 'vert', 'jaune', 'bleu'];
  function loopCount(root) {
    root = $(root); root.classList.add('sim', 'cx');
    var n = 3, m = 2, mode = 'in';
    var code = h('div', { class: 'cx-code' }), out = h('div', { class: 'cx-chips' }), res = h('div', { class: 'cx-res' });
    var nLab = h('b', { class: 'cx-nval' }), mLab = h('b', { class: 'cx-nval' });
    var tabs = h('div', { class: 'cx-tabs' });
    var bIn = btn('Boucles imbriquées', function () { mode = 'in'; draw(); }, 'cx-tab'), bSu = btn('Boucles à la suite', function () { mode = 'su'; draw(); }, 'cx-tab');
    tabs.append(bIn, bSu);
    function list(a, k) { return '[' + a.slice(0, k).map(q).join(', ') + ']'; }
    function draw() {
      bIn.classList.toggle('on', mode === 'in'); bSu.classList.toggle('on', mode === 'su');
      var L = [
        'fruits = ' + list(FRUITS, n),
        'couleurs = ' + list(COULEURS, m)
      ];
      if (mode === 'in') L = L.concat(['<span class="k">for</span> fruit <span class="k">in</span> fruits:', '    <span class="k">for</span> couleur <span class="k">in</span> couleurs:', '        print(fruit, couleur)']);
      else L = L.concat(['<span class="k">for</span> fruit <span class="k">in</span> fruits:', '    print(fruit)', '<span class="k">for</span> couleur <span class="k">in</span> couleurs:', '    print(couleur)']);
      code.innerHTML = '';
      L.forEach(function (l, i) { code.appendChild(h('div', { class: 'cx-ln' + (i < 2 ? ' init' : '') }, h('span', { class: 'cx-no' }, String(i + 1)), h('span', { class: 'cx-tx', html: l }))); });
      out.innerHTML = '';
      var count = 0, i, j;
      if (mode === 'in') { for (i = 0; i < n; i++) for (j = 0; j < m; j++) { out.appendChild(h('span', { class: 'cx-chip' }, FRUITS[i] + ' ' + COULEURS[j])); count++; } }
      else { for (i = 0; i < n; i++) { out.appendChild(h('span', { class: 'cx-chip a' }, FRUITS[i])); count++; } for (j = 0; j < m; j++) { out.appendChild(h('span', { class: 'cx-chip b' }, COULEURS[j])); count++; } }
      nLab.textContent = String(n); mLab.textContent = String(m);
      if (mode === 'in') res.innerHTML = 'La ligne <span class="mono">print</span> s’exécute <b>' + count + '</b> fois : <b>n × m</b> = ' + n + ' × ' + m + ' = ' + count + '.<br><span class="cx-sm">On <b>multiplie</b>. Si n = m, cela donne <b>n × n = n²</b>.</span>';
      else res.innerHTML = 'Les deux <span class="mono">print</span> s’exécutent en tout <b>' + count + '</b> fois : <b>n + m</b> = ' + n + ' + ' + m + ' = ' + count + '.<br><span class="cx-sm">On <b>additionne</b>. Si n = m, cela donne <b>2n</b> : la famille reste <b>n</b>.</span>';
    }
    function ch(which, d) { if (which === 'n') n = Math.max(1, Math.min(FRUITS.length, n + d)); else m = Math.max(1, Math.min(COULEURS.length, m + d)); draw(); }
    root.append(tabs,
      h('div', { class: 'cx-grid2' }, h('div', { class: 'cx-lft' }, h('div', { class: 'cx-cap' }, 'Le programme'), code), h('div', { class: 'cx-rgt' }, h('div', { class: 'cx-cap' }, 'Ce que le terminal affiche'), out)),
      res,
      h('div', { class: 'ctl' }, h('span', null, 'n (fruits) : '), btn('−', function () { ch('n', -1); }), nLab, btn('+', function () { ch('n', 1); }),
        h('span', { class: 'cx-sp' }), h('span', null, 'm (couleurs) : '), btn('−', function () { ch('m', -1); }), mLab, btn('+', function () { ch('m', 1); })));
    draw();
  }

  window.Sim.guessGame = guessGame; window.Sim.opCount = opCount; window.Sim.searchRace = searchRace; window.Sim.raceBars = raceBars; window.Sim.twoWritings = twoWritings; window.Sim.doubling = doubling;
  window.Sim.growthLab = growthLab; window.Sim.loopCount = loopCount;
})();
