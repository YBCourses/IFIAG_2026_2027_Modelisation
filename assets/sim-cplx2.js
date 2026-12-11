/* Simulations de la séance 3, partie complexité, chapitres 3 à 6 (JavaScript sans bibliothèque, chargé après sim.js).
   Toutes les fonctions sont préfixées « cy » pour ne jamais entrer en collision avec celles des autres parties.
   Sim.cyDoubling('#id')   : le test du doublement, famille par famille
   Sim.cyHalving('#id')    : combien de coupes avant d'arriver à 1 (famille log n)
   Sim.cyHandshake('#id')  : les poignées de main (famille n²)
   Sim.cyMenus('#id')      : tous les menus possibles (famille 2ⁿ)
   Sim.cyGrowth('#id')     : les courbes de croissance, avec échelle logarithmique
   Sim.cyTimes('#id')      : combien de temps en vrai (tableau calculé)
   Sim.cyShare('#id')      : la part de chaque terme dans T(n)
   Sim.cySimplify('#id')   : simplifier une expression en deux gestes
   Sim.cyBound('#id')      : trouver le plafond et le plancher de 3n² + 5n + 2
   Sim.cyCases('#id')      : meilleur, moyen et pire cas d'une recherche dans une liste
   Sim.cyLoops('#id')      : du programme au nombre d'exécutions (boucles)
   Sim.cyExercises(root)   : boutons « Voir la solution » des exercices
   Tout est simulé dans la page : aucun serveur n'est nécessaire. */
(function () {
  window.Sim = window.Sim || {};
  function $(q) { return typeof q === 'string' ? document.querySelector(q) : q; }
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
      if (typeof c === 'number') c = String(c);
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null) e.appendChild(typeof x === 'object' ? x : document.createTextNode(String(x))); });
      else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: function (ev) { fn(ev); if (ev && ev.currentTarget) ev.currentTarget.blur(); } }, label); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, txt) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (txt != null) e.textContent = txt;
    return e;
  }
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  /* Nombre à la française, espace insécable entre les milliers ; grand nombre en notation scientifique. */
  function fr(x) {
    if (!isFinite(x)) return '∞';
    if (x >= 1e15) return sci(x);
    return Math.round(x).toLocaleString('fr-FR').replace(/\s/g, ' ');
  }
  function sci(x) {
    var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    return (Math.round(m * 10) / 10).toString().replace('.', ',') + ' × 10' + sup(e);
  }
  function dec(x, d) { return (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toString().replace('.', ','); }

  /* ---------- Lecteur d'étapes commun ---------- */
  function stepper(total, render, o) {
    o = o || {};
    var idx = 0, timer = null, delay = o.delay || 900, T = typeof total === 'function' ? total : function () { return total; };
    var play = btn('▶ Lecture', toggle, 'pri'), pos = h('span', { class: 'pos' });
    var el = h('div', { class: 'ctl' },
      btn('⏮ Début', function () { stop(); go(0); }), btn('◀ Précédent', function () { stop(); go(idx - 1); }),
      btn('Étape suivante ▶', function () { stop(); go(idx + 1); }, 'pri'), play, pos);
    function go(i) { idx = Math.max(0, Math.min(T() - 1, i)); render(idx); pos.textContent = 'étape ' + (idx + 1) + ' / ' + T(); }
    function start() { play.textContent = '❚❚ Pause'; go(idx + 1); timer = setInterval(function () { if (idx >= T() - 1) stop(); else go(idx + 1); }, delay); }
    function stop() { if (timer) clearInterval(timer); timer = null; play.textContent = '▶ Lecture'; }
    function toggle() { if (timer) stop(); else { if (idx >= T() - 1) go(0); start(); } }
    go(0);
    return { el: el, go: go, stop: stop, reset: function () { stop(); go(0); } };
  }
  function codeBox(lines) {
    var box = h('div', { class: 'cy-code' }), els = [];
    lines.forEach(function (l, i) {
      var ln = h('div', { class: 'cy-ln', html: '<span class="cy-no">' + (i + 1) + '</span><span class="cy-tx">' + l + '</span>' });
      box.appendChild(ln); els.push(ln);
    });
    return { el: box, lines: els };
  }
  function varsBox() { return h('div', { class: 'cy-vars' }); }
  function setVars(box, list) {
    box.innerHTML = '';
    if (!list.length) box.appendChild(h('div', { class: 'cy-var', html: '<span class="vn" style="color:var(--muted);font-weight:600">aucune variable pour l’instant</span>' }));
    list.forEach(function (v) { box.appendChild(h('div', { class: 'cy-var', html: '<span class="vn">' + v[0] + '</span><span class="vv">' + v[1] + '</span>' })); });
  }
  function str(s) { return '<span class="y">"' + esc(s) + '"</span>'; }

  /* =====================================================================
     Le test du doublement
     ===================================================================== */
  var DBL = [
    { id: 'one', lab: '1', f: function () { return 1; }, fam: 'constante',
      say: function (r) { return 'Le travail <b>ne change pas</b> : l’écart reste 0, le rapport reste 1. Famille <b>constante</b>.'; } },
    { id: 'log', lab: 'log n', f: function (n) { return Math.log2(n); }, fam: 'logarithmique',
      say: function (r) { return 'À chaque doublement, le travail augmente de <b>1 seul pas</b> (écart + 1). Famille <b>logarithmique</b>.'; } },
    { id: 'n', lab: 'n', f: function (n) { return n; }, fam: 'linéaire',
      say: function (r) { return 'Le rapport vaut <b>2</b> : le travail double quand n double. Famille <b>linéaire</b>.'; } },
    { id: 'n2', lab: 'n²', f: function (n) { return n * n; }, fam: 'quadratique',
      say: function (r) { return 'Le rapport vaut <b>4</b> : le travail est multiplié par 4. Famille <b>quadratique</b>.'; } },
    { id: 'exp', lab: '2ⁿ', f: function (n) { return Math.pow(2, n); }, fam: 'exponentielle', max: 5,
      say: function (r) { return 'Le rapport <b>explose</b> : il double lui-même à chaque fois. Famille <b>exponentielle</b>.'; } },
    { id: 'sum', lab: '3n + 3', f: function (n) { return 3 * n + 3; }, fam: 'linéaire',
      say: function (r) { return 'Notre somme du chapitre 2 : le rapport s’approche de <b>2</b>. Famille <b>linéaire</b>.'; } },
    { id: 'poly', lab: '3n² + 5n + 2', f: function (n) { return 3 * n * n + 5 * n + 2; }, fam: 'quadratique',
      say: function (r) { return 'Avec des termes en plus, le rapport s’approche quand même de <b>4</b>. Famille <b>quadratique</b>.'; } }
  ];
  function cyDoubling(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var cur = DBL[2], rows = [4];
    var tabs = h('div', { class: 'cy-tabs' }, h('span', { class: 'cy-lbl' }, 'Le travail vaut :'));
    var body = h('div'), msg = h('div', { class: 'cy-msg' });
    DBL.forEach(function (F) {
      var b = btn(F.lab, function () { cur = F; rows = [4]; mark(); draw(); }, 'cy-tab');
      b._f = F; tabs.appendChild(b);
    });
    function mark() { [].forEach.call(tabs.querySelectorAll('.cy-tab'), function (b) { b.classList.toggle('on', b._f === cur); }); }
    var dbl = btn('Doubler n ×2', function () {
      if (rows.length >= (cur.max || 7)) return;
      rows.push(rows[rows.length - 1] * 2); draw();
    }, 'pri');
    root.append(tabs, body, msg, h('div', { class: 'ctl' }, dbl, btn('↺ Recommencer', function () { rows = [4]; draw(); })));
    function draw() {
      mark(); var F = cur;
      var t = h('table', { class: 'cy-tbl' }, h('tr', null, h('th', null, 'Taille n'), h('th', { class: 'num' }, 'Travail T(n)'), h('th', { class: 'num' }, 'Écart'), h('th', { class: 'num' }, 'Rapport')));
      rows.forEach(function (n, i) {
        var v = F.f(n), pv = i ? F.f(rows[i - 1]) : null;
        t.appendChild(h('tr', { class: i === rows.length - 1 && i ? 'new' : '' },
          h('td', { class: 'mono' }, fr(n)), h('td', { class: 'num' }, fr(v < 100 && F.id === 'log' ? Math.round(v * 100) / 100 : v)),
          h('td', { class: 'num' }, pv === null ? '·' : '+ ' + fr(v - pv)), h('td', { class: 'num' }, pv === null ? '·' : '× ' + (v / pv >= 1e4 ? sci(v / pv) : dec(v / pv, 2)))));
      });
      body.innerHTML = ''; body.appendChild(t);
      dbl.disabled = rows.length >= (F.max || 7);
      if (rows.length < 3) { msg.className = 'cy-msg'; msg.innerHTML = 'Fonction : <b class="mono">' + F.lab + '</b>. Cliquez sur « Doubler n » au moins trois fois et regardez la colonne <b>Rapport</b>.'; }
      else { msg.className = 'cy-msg ok'; msg.innerHTML = F.say(); }
    }
    draw();
  }

  /* =====================================================================
     log n : couper en deux
     ===================================================================== */
  function cyHalving(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var p = 4, box = h('div', { class: 'cy-bars' }), lab = h('span', { class: 'cy-val' });
    var rng = h('input', { type: 'range', min: 1, max: 10, value: p, 'aria-label': 'Exposant p', oninput: function () { p = +rng.value; draw(); } });
    root.append(box, h('div', { class: 'ctl' }, h('label', null, 'La taille est n = 2 puissance p, avec p =', rng, lab)));
    function draw() {
      var n = Math.pow(2, p), size = n, k = 0, bars = [];
      lab.textContent = p + '  (n = ' + fr(n) + ')'; box.innerHTML = '';
      var bh = p > 8 ? 20 : (p > 6 ? 28 : 34);
      while (true) {
        var fill = h('div', { class: 'fill', style: 'height:' + bh + 'px' });
        box.appendChild(h('div', { class: 'cy-bar' }, h('span', { class: 'lb' }, k === 0 ? 'Au départ' : 'Après ' + k + ' coupe' + (k > 1 ? 's' : '')), h('div', { class: 'tk' }, fill), h('span', { class: 'vl' }, fr(size) + (size === 1 ? ' ✔' : ''))));
        bars.push([fill, Math.max(size / n * 100, 1.2)]);
        if (size <= 1) break; size = size / 2; k++;
      }
      setTimeout(function () { bars.forEach(function (b) { b[0].style.width = b[1] + '%'; }); }, 30);
      box.appendChild(h('div', { class: 'cy-callout', html: 'Pour <b>n = ' + fr(n) + '</b> : <b>' + p + ' coupes</b> suffisent pour arriver à 1 élément. Doublez n : il suffit d’<b>une seule coupe de plus</b>.' }));
    }
    draw();
  }

  /* =====================================================================
     n² : poignées de main
     ===================================================================== */
  function cyHandshake(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var n = 4, lab = h('span', { class: 'cy-val' }), svgBox = h('div'), info = h('div');
    var rng = h('input', { type: 'range', min: 2, max: 12, value: n, 'aria-label': 'Nombre de personnes', oninput: function () { n = +rng.value; draw(); } });
    root.append(h('div', { class: 'cy-hand' }, svgBox, info), h('div', { class: 'ctl' }, h('label', null, 'Nombre de personnes n =', rng, lab)));
    function draw() {
      lab.textContent = n; svgBox.innerHTML = ''; info.innerHTML = '';
      var S = 520, c = S / 2, R = 205, pts = [], i, a, b;
      var svg = sv('svg', { viewBox: '0 0 ' + S + ' ' + S, role: 'img', 'aria-label': n + ' personnes reliées deux à deux' });
      for (i = 0; i < n; i++) { var ang = -Math.PI / 2 + 2 * Math.PI * i / n; pts.push([c + R * Math.cos(ang), c + R * Math.sin(ang)]); }
      for (a = 0; a < n; a++) for (b = a + 1; b < n; b++) svg.appendChild(sv('line', { x1: pts[a][0], y1: pts[a][1], x2: pts[b][0], y2: pts[b][1], stroke: 'var(--cy-n2)', 'stroke-width': 3, opacity: 0.7 }));
      pts.forEach(function (p, k) {
        svg.appendChild(sv('circle', { cx: p[0], cy: p[1], r: 24, fill: 'var(--cover-bg)' }));
        svg.appendChild(sv('text', { x: p[0], y: p[1] + 8, 'text-anchor': 'middle', 'font-size': 22, style: 'fill:#fff;font-weight:700' }, k + 1));
      });
      svgBox.appendChild(svg);
      var pairs = n * (n - 1) / 2;
      info.append(h('div', { class: 'cy-n2', html: fr(pairs) + '<small>poignées de main</small>' }),
        h('p', { html: 'Chacune des <b>' + n + '</b> personnes serre la main des <b>' + (n - 1) + '</b> autres, mais une poignée compte pour deux personnes : <b class="mono">' + n + ' × ' + (n - 1) + ' ÷ 2 = ' + fr(pairs) + '</b>.' }),
        h('div', { class: 'cy-callout', html: 'Quand n est grand, c’est à peu près <b class="mono">n² ÷ 2</b>. Si n <b>double</b>, le nombre de poignées est multiplié par <b>4</b>. Essayez : 4 personnes, 6 poignées ; 8 personnes, 28 poignées.' }));
    }
    draw();
  }

  /* =====================================================================
     2ⁿ : tous les menus
     ===================================================================== */
  function cyMenus(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var DISH = [['Soupe', 'So'], ['Poulet', 'Po'], ['Gâteau', 'Ga'], ['Salade', 'Sa'], ['Thé', 'Th']];
    var k = 3, lab = h('span', { class: 'cy-val' }), grid = h('div', { class: 'cy-menus' }), leg = h('div', { class: 'cy-legend' }), info = h('div');
    var rng = h('input', { type: 'range', min: 1, max: 5, value: k, 'aria-label': 'Nombre de plats', oninput: function () { k = +rng.value; draw(); } });
    root.append(leg, grid, info, h('div', { class: 'ctl' }, h('label', null, 'Nombre de plats n =', rng, lab)));
    function draw() {
      var dishes = DISH.slice(0, k), total = Math.pow(2, k);
      lab.textContent = k; grid.innerHTML = '';
      leg.innerHTML = 'Plats : ' + dishes.map(function (d) { return '<b>' + d[1] + '</b> = ' + d[0]; }).join(' · ') + '. Chaque menu liste les plats pris.';
      for (var mask = 0; mask < total; mask++) {
        var items = dishes.filter(function (_, i) { return mask & (1 << i); }).map(function (d) { return d[1]; });
        var chip = h('div', { class: 'cy-menu' + (items.length ? '' : ' vide') }, items.length ? items.join(' + ') : 'rien');
        grid.appendChild(chip);
        setTimeout((function (c, d) { return function () { c.classList.add('on'); }; })(chip, mask), 20 + mask * 25);
      }
      info.innerHTML = '';
      info.append(h('div', { class: 'cy-callout warn', html: 'Chaque plat a <b>2 choix</b> (pris ou laissé) : <b class="mono">2 × 2 × … × 2 = 2' + sup(k) + ' = ' + fr(total) + '</b> menus. Un plat de plus : le nombre de menus <b>double</b>. Avec 10 plats : 1 024. Avec 30 : plus d’un milliard.' }));
    }
    draw();
  }

  /* =====================================================================
     Les courbes
     ===================================================================== */
  var CURVES = [
    { id: 'one', lab: '1', f: function () { return 1; }, col: '--cy-one' },
    { id: 'log', lab: 'log n', f: function (n) { return Math.log2(n); }, col: '--cy-log' },
    { id: 'n', lab: 'n', f: function (n) { return n; }, col: '--cy-n' },
    { id: 'nlog', lab: 'n log n', f: function (n) { return n * Math.log2(n); }, col: '--cy-nlog' },
    { id: 'n2', lab: 'n²', f: function (n) { return n * n; }, col: '--cy-n2' },
    { id: 'exp', lab: '2ⁿ', f: function (n) { return Math.pow(2, n); }, col: '--cy-exp' }
  ];
  function cyGrowth(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var N = 10, logY = false, on = { one: 1, log: 1, n: 1, nlog: 1, n2: 1, exp: 1 };
    var W = 1200, H = 520, m = { l: 96, r: 24, t: 16, b: 56 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    var svg = sv('svg', { class: 'cy-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Courbes de croissance' });
    var lab = h('span', { class: 'cy-val' });
    var rng = h('input', { type: 'range', min: 4, max: 60, value: N, 'aria-label': 'n maximum', oninput: function () { N = +rng.value; draw(); } });
    var leg = h('div', { class: 'cy-leg' }), tableBox = h('div');
    CURVES.forEach(function (F) {
      var c = h('button', { class: 'chip cy-chip', type: 'button', onclick: function () { on[F.id] = on[F.id] ? 0 : 1; c.classList.toggle('off', !on[F.id]); draw(); } }, h('i', { style: 'background:var(' + F.col + ')' }), F.lab);
      leg.appendChild(c);
    });
    var lg = btn('Échelle logarithmique : non', function () { logY = !logY; lg.textContent = 'Échelle logarithmique : ' + (logY ? 'oui' : 'non'); lg.classList.toggle('on', logY); draw(); }, 'cy-tog');
    root.append(h('div', { class: 'cy-grow' }, h('div', null, svg, leg), tableBox), h('div', { class: 'ctl' }, h('label', null, 'n va jusqu’à', rng, lab), lg));
    function draw() {
      lab.textContent = N; svg.innerHTML = '';
      var act = CURVES.filter(function (F) { return on[F.id]; });
      var X = function (v) { return m.l + (v - 1) / (N - 1) * pw; }, Y, yTop;
      if (logY) {
        var mx = Math.max.apply(null, act.map(function (F) { return F.f(N); }).concat([10]));
        yTop = Math.ceil(Math.log10(mx));
        Y = function (v) { return m.t + ph - Math.log10(Math.max(v, 1)) / yTop * ph; };
        var stepE = Math.max(1, Math.ceil(yTop / 6));
        for (var e = 0; e <= yTop; e += stepE) {
          svg.appendChild(sv('line', { x1: m.l, x2: W - m.r, y1: Y(Math.pow(10, e)), y2: Y(Math.pow(10, e)), class: 'gl' }));
          svg.appendChild(sv('text', { x: m.l - 12, y: Y(Math.pow(10, e)) + 8, 'text-anchor': 'end', 'font-size': 24 }, '10' + sup(e)));
        }
      } else {
        var yMax = N * N;
        Y = function (v) { return m.t + ph - v / yMax * ph; };
        for (var g = 0; g <= 4; g++) {
          var v = yMax * g / 4;
          svg.appendChild(sv('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: 'gl' }));
          svg.appendChild(sv('text', { x: m.l - 12, y: Y(v) + 8, 'text-anchor': 'end', 'font-size': 24 }, fr(v)));
        }
      }
      var tk = Math.max(1, Math.round(N / 6));
      for (var x = 1; x <= N; x += tk) svg.appendChild(sv('text', { x: X(x), y: H - 22, 'text-anchor': 'middle', 'font-size': 24 }, x));
      svg.appendChild(sv('text', { x: W - m.r, y: H - 2, 'text-anchor': 'end', 'font-size': 22 }, 'n (taille du problème)'));
      svg.appendChild(sv('text', { x: m.l + 14, y: m.t + 26, 'font-size': 22 }, 'nombre d’opérations'));
      svg.appendChild(sv('line', { x1: m.l, x2: m.l, y1: m.t, y2: m.t + ph, class: 'ax' }));
      svg.appendChild(sv('line', { x1: m.l, x2: W - m.r, y1: m.t + ph, y2: m.t + ph, class: 'ax' }));
      var cid = 'cyclip' + Math.floor(Math.random() * 1e6);
      var cp = sv('clipPath', { id: cid }); cp.appendChild(sv('rect', { x: m.l, y: m.t, width: pw, height: ph })); svg.appendChild(cp);
      act.forEach(function (F) {
        var d = '';
        for (var i = 0; i <= 200; i++) { var nv = 1 + (N - 1) * i / 200; d += (i ? 'L' : 'M') + X(nv).toFixed(1) + ' ' + Y(F.f(nv)).toFixed(1); }
        svg.appendChild(sv('path', { d: d, fill: 'none', stroke: 'var(' + F.col + ')', 'stroke-width': 5, 'clip-path': 'url(#' + cid + ')', 'stroke-linejoin': 'round' }));
      });
      var t = h('table', { class: 'cy-tbl' }, h('tr', null, h('th', null, 'Pour n = ' + N), h('th', { class: 'num' }, 'Opérations')));
      CURVES.forEach(function (F) { t.appendChild(h('tr', null, h('td', { class: 'mono' }, F.lab), h('td', { class: 'num' }, fr(F.f(N) < 1.5 && F.id === 'one' ? 1 : F.f(N))))); });
      tableBox.innerHTML = ''; tableBox.appendChild(t);
    }
    draw();
  }

  /* =====================================================================
     Combien de temps en vrai ?
     ===================================================================== */
  function cyTimes(root) {
    root = $(root); root.classList.add('sim', 'cy', 'cy-times');
    var SPEED = 1e8;
    var ns = [10, 100, 1000, 1e6], nl = ['10', '100', '1 000', '1 000 000'];
    var L = [
      ['1', function () { return 0; }], ['log n', function (n) { return Math.log10(Math.log2(n)); }],
      ['n', function (n) { return Math.log10(n); }], ['n log n', function (n) { return Math.log10(n * Math.log2(n)); }],
      ['n²', function (n) { return 2 * Math.log10(n); }], ['2ⁿ', function (n) { return n * Math.log10(2); }]
    ];
    function fmt(ls) {
      if (ls > 8) {
        var ly = ls - Math.log10(3.156e7);
        if (ly < 3) return Math.round(Math.pow(10, ly)) + ' ans';
        if (ly > 40) return 'impossible';
        var ex = Math.floor(ly), mt = Math.round(Math.pow(10, ly - ex) * 10) / 10;
        if (mt >= 10) { mt = 1; ex++; }
        return '≈ ' + String(mt).replace('.', ',') + ' × 10' + sup(ex) + ' ans';
      }
      var s = Math.pow(10, ls);
      if (s < 1e-6) return 'instantané';
      if (s < 1e-3) return Math.round(s * 1e6) + ' µs';
      if (s < 1) return Math.round(s * 1e3) + ' ms';
      if (s < 60) return Math.round(s) + ' s';
      if (s < 3600) return Math.round(s / 60) + ' min';
      if (s < 86400) return Math.round(s / 3600) + ' h';
      if (s < 3.156e7) return Math.round(s / 86400) + ' jours';
      return Math.round(s / 3.156e7) + ' ans';
    }
    function cls(ls) { return ls < -1 ? 't-ok' : (ls < 5.5 ? 't-warn' : 't-bad'); }
    var t = h('table', { class: 'cy-tbl' }, h('tr', null, h('th', null, 'Famille'), nl.map(function (x) { return h('th', { class: 'num' }, 'n = ' + x); })));
    L.forEach(function (r) {
      t.appendChild(h('tr', null, h('td', { class: 'mono' }, r[0]), ns.map(function (n) { var ls = r[1](n) - Math.log10(SPEED); return h('td', { class: 'num ' + cls(ls) }, fmt(ls)); })));
    });
    root.append(t, h('div', { class: 'cy-sub' }, 'Pour un ordinateur qui fait 100 millions d’opérations par seconde (ordre de grandeur pour des opérations simples).'));
  }

  /* =====================================================================
     La part de chaque terme
     ===================================================================== */
  function cyShare(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var ns = [10, 100, 1000, 10000], cur = 10;
    var terms = [['2n²', function (n) { return 2 * n * n; }, 'var(--cy-n2)'], ['50n', function (n) { return 50 * n; }, 'var(--cy-log)'], ['1000', function () { return 1000; }, 'var(--cy-one)']];
    var bar = h('div', { class: 'cy-share' }), legend = h('div', { class: 'cy-sleg' }), tot = h('div', { class: 'cy-callout' });
    var segs = terms.map(function (t) { var s = h('div'); bar.appendChild(s); return s; });
    var row = h('div', { class: 'cy-tabs' }, h('span', { class: 'cy-lbl' }, 'Taille n :'));
    ns.forEach(function (n) { var b = btn(fr(n), function () { cur = n; draw(); }, 'cy-tab'); b._n = n; row.appendChild(b); });
    root.append(h('div', { style: 'font-size:30px;margin-bottom:6px' }, 'Programme imaginaire : ', h('b', { class: 'mono' }, 'T(n) = 2n² + 50n + 1000')), row, bar, legend, tot);
    function draw() {
      [].forEach.call(row.querySelectorAll('.cy-tab'), function (b) { b.classList.toggle('on', b._n === cur); });
      var vals = terms.map(function (t) { return t[1](cur); }), sum = vals.reduce(function (a, b) { return a + b; }, 0);
      segs.forEach(function (s, i) { var pct = vals[i] / sum * 100; s.style.background = terms[i][2]; s.style.width = pct + '%'; s.textContent = pct > 7 ? Math.round(pct) + ' %' : ''; });
      legend.innerHTML = '';
      terms.forEach(function (t, i) {
        legend.appendChild(h('div', null, h('i', { style: 'background:' + t[2] }), h('span', { class: 'mono' }, t[0]), h('b', null, fr(vals[i])), h('span', { style: 'color:var(--muted)' }, '  soit ' + dec(vals[i] / sum * 100, 1) + ' %')));
      });
      tot.innerHTML = 'Pour n = <b>' + fr(cur) + '</b> : <b class="mono">' + fr(sum) + '</b> opérations au total. ' + (cur <= 10 ? 'Ici la <b>constante</b> pèse le plus.' : (cur < 1000 ? 'Le terme en <b>n²</b> prend le dessus.' : 'Le terme en <b>n²</b> fait presque tout le travail.'));
    }
    draw();
  }

  /* =====================================================================
     Simplifier en deux gestes
     ===================================================================== */
  function cySimplify(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var T = [{ id: 'a', co: '7', rest: 'n²' }, { id: 'b', co: '100', rest: 'n' }, { id: 'c', co: '5', rest: ' log n' }, { id: 'd', co: '9', rest: '' }];
    var expr = h('div', { class: 'cy-expr' }, h('span', null, 'T(n) ='));
    var els = {};
    T.forEach(function (t, i) {
      if (i) expr.appendChild(h('span', { class: 'plus' }, '+'));
      var co = h('span', { class: 'co' }, t.co);
      var s = h('span', null, co, t.rest); s.dataset.id = t.id; els[t.id] = s; expr.appendChild(s);
    });
    var res = h('span', { style: 'opacity:0;color:var(--accent)' }, '= O(n²)'); expr.appendChild(res);
    var cap = h('div', { class: 'cy-callout', style: 'min-height:128px;font-size:33px;margin-top:6px' }), rank = h('div', { class: 'cy-rank' });
    var steps = [
      { c: 'Voici le coût d’un programme. Il a <b>quatre termes</b>. Lequel pèse vraiment quand n devient grand ?', f: function () { } },
      { c: 'Classons-les du <b>plus rapide à grandir</b> au plus lent : n², puis n, puis log n, puis la constante 9.', f: function () { ['n² ≫ n', 'n ≫ log n', 'log n ≫ 9'].forEach(function (t) { rank.appendChild(h('span', { class: 'cy-pill' }, t)); }); } },
      { c: '<b>Geste 1.</b> On ne garde que le <b>terme dominant</b> : les autres deviennent invisibles quand n est grand.', f: function () { ['b', 'c', 'd'].forEach(function (k) { els[k].style.opacity = .18; els[k].style.transform = 'scale(.85)'; }); [].forEach.call(expr.querySelectorAll('.plus'), function (p) { p.style.opacity = .18; }); } },
      { c: '<b>Geste 2.</b> On enlève le <b>coefficient</b> : 7n² et n² ont la même croissance (si n double, les deux sont multipliés par 4).', f: function () { var co = els.a.querySelector('.co'); co.style.textDecoration = 'line-through'; co.style.opacity = .3; } },
      { c: '<b>Résultat :</b> T(n) = O(n²). On lit : « de l’ordre de n au carré ». La famille est <b>quadratique</b>.', f: function () { res.style.opacity = 1; els.a.style.color = 'var(--accent)'; } }
    ];
    function render(k) {
      ['a', 'b', 'c', 'd'].forEach(function (id) { els[id].style.opacity = 1; els[id].style.transform = 'none'; els[id].style.color = ''; });
      [].forEach.call(expr.querySelectorAll('.plus'), function (p) { p.style.opacity = 1; });
      var co = els.a.querySelector('.co'); co.style.textDecoration = 'none'; co.style.opacity = 1; res.style.opacity = 0; rank.innerHTML = '';
      for (var i = 0; i <= k; i++) steps[i].f();
      cap.innerHTML = steps[k].c;
    }
    var sp = stepper(steps.length, render, { delay: 2200 });
    root.append(expr, rank, cap, sp.el);
  }

  /* =====================================================================
     À vous : trouver le plafond et le plancher
     ===================================================================== */
  function cyBound(root) {
    root = $(root); root.classList.add('sim', 'cy', 'cy-bound');
    var c1 = 3, c2 = 5, NMAX = 12;
    var W = 1500, H = 250, m = { l: 80, r: 20, t: 12, b: 40 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    var svg = sv('svg', { class: 'cy-svg', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Plafond et plancher de f' });
    var out = h('div', { class: 'cy-st' }), chk = h('div');
    var f = function (n) { return 3 * n * n + 5 * n + 2; };
    function n0(test) { for (var n = 1; n <= 200; n++) { var ok = true; for (var k = n; k <= 200; k++) if (!test(k)) { ok = false; break; } if (ok) return n; } return null; }
    var s2 = h('input', { type: 'range', min: 3, max: 10, step: 0.5, value: c2, 'aria-label': 'Plafond c2', oninput: upd });
    var s1 = h('input', { type: 'range', min: 0.5, max: 4, step: 0.5, value: c1, 'aria-label': 'Plancher c1', oninput: upd });
    var l2 = h('span', { class: 'cy-val' }), l1 = h('span', { class: 'cy-val' });
    root.append(svg, h('div', { class: 'ctl' }, h('label', null, 'Plafond c₂ =', s2, l2), h('label', null, 'Plancher c₁ =', s1, l1)), chk, out);
    function upd() { c2 = +s2.value; c1 = +s1.value; draw(); }
    function table() {
      var ns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], t = h('table', { class: 'cy-chk' });
      t.appendChild(h('tr', null, h('th', null, 'n'), ns.map(function (n) { return h('th', null, n); })));
      t.appendChild(h('tr', null, h('td', null, 'f(n)'), ns.map(function (n) { return h('td', null, fr(f(n))); })));
      t.appendChild(h('tr', null, h('td', null, 'c₂ · n²'), ns.map(function (n) { return h('td', null, dec(c2 * n * n, 1)); })));
      t.appendChild(h('tr', null, h('td', null, 'f ≤ c₂·n² ?'), ns.map(function (n) { var ok = f(n) <= c2 * n * n; return h('td', { class: ok ? 't-ok' : 't-bad' }, ok ? '✓' : '✗'); })));
      t.appendChild(h('tr', null, h('td', null, 'f ≥ c₁·n² ?'), ns.map(function (n) { var ok = f(n) >= c1 * n * n; return h('td', { class: ok ? 't-ok' : 't-bad' }, ok ? '✓' : '✗'); })));
      return t;
    }
    function draw() {
      l2.textContent = String(c2).replace('.', ','); l1.textContent = String(c1).replace('.', ','); svg.innerHTML = '';
      var yMax = Math.max(f(NMAX), c2 * NMAX * NMAX) * 1.05;
      var X = function (v) { return m.l + v / NMAX * pw; }, Y = function (v) { return m.t + ph - v / yMax * ph; };
      var up = n0(function (n) { return f(n) <= c2 * n * n; }), lo = n0(function (n) { return f(n) >= c1 * n * n; });
      if (up !== null && up <= NMAX) svg.appendChild(sv('rect', { x: X(up), y: m.t, width: X(NMAX) - X(up), height: ph, fill: 'var(--accent-soft)' }));
      for (var g = 0; g <= 4; g++) { var v = yMax * g / 4; svg.appendChild(sv('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: 'gl' })); svg.appendChild(sv('text', { x: m.l - 10, y: Y(v) + 7, 'text-anchor': 'end', 'font-size': 22 }, Math.round(v))); }
      for (var x = 0; x <= NMAX; x += 2) svg.appendChild(sv('text', { x: X(x), y: H - 12, 'text-anchor': 'middle', 'font-size': 22 }, x));
      svg.appendChild(sv('line', { x1: m.l, x2: W - m.r, y1: m.t + ph, y2: m.t + ph, class: 'ax' }));
      function path(fn, col, w, dash) { var d = ''; for (var i = 0; i <= 120; i++) { var nv = NMAX * i / 120; d += (i ? 'L' : 'M') + X(nv).toFixed(1) + ' ' + Y(fn(nv)).toFixed(1); } svg.appendChild(sv('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-dasharray': dash || '' })); }
      path(function (n) { return c2 * n * n; }, 'var(--cy-exp)', 4, '12 8');
      path(function (n) { return c1 * n * n; }, 'var(--cy-one)', 4, '12 8');
      path(f, 'var(--cy-n)', 7);
      svg.appendChild(sv('text', { x: m.l + 16, y: m.t + 30, 'text-anchor': 'start', 'font-size': 26, style: 'fill:var(--cy-n);font-weight:700' }, 'f(n) = 3n² + 5n + 2   (courbe violette)'));
      chk.innerHTML = ''; chk.appendChild(table());
      out.innerHTML = '';
      var l1h = up === null ? '<span class="bad">c₂ = ' + String(c2).replace('.', ',') + ' est trop petit : aucun seuil n₀ ne convient, f dépasse toujours c₂·n².</span>'
        : '<span class="ok">f(n) ≤ ' + String(c2).replace('.', ',') + '·n² dès n₀ = ' + up + '</span>, donc <b>f = O(n²)</b>.';
      var l2h = lo === null ? '<span class="bad">c₁ = ' + String(c1).replace('.', ',') + ' est trop grand : f passe sous c₁·n².</span>'
        : '<span class="ok">f(n) ≥ ' + String(c1).replace('.', ',') + '·n² dès n₀ = ' + lo + '</span>, donc <b>f = Ω(n²)</b>.';
      out.innerHTML = '<div>' + l1h + '</div><div>' + l2h + '</div>' + ((up !== null && lo !== null) ? '<div class="ok">Les deux bornes existent : f est « exactement de l’ordre de n² », on écrit <b>Θ(n²)</b>.</div>' : '');
    }
    draw();
  }

  /* =====================================================================
     Meilleur, moyen, pire cas
     ===================================================================== */
  function cyCases(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var A = [14, 3, 27, 9, 21, 6, 18, 11];
    var CODE = [
      'notes = [' + A.map(function (v) { return '<span class="y">' + v + '</span>'; }).join(', ') + ']',
      '<span class="k">def</span> chercher(notes, x):',
      '    <span class="k">for</span> note <span class="k">in</span> notes:',
      '        <span class="k">if</span> note == x:',
      '            <span class="k">return</span> <span class="y">True</span>',
      '    <span class="k">return</span> <span class="y">False</span>',
      'print(chercher(notes, XX))'
    ];
    var X0 = 14, tr = [];
    function mk(x) {
      var t = [], ops = 0, i;
      t.push({ line: -1, i: -1, ops: 0, found: false, note: 'On cherche <b>x = ' + x + '</b> dans une liste de <b>' + A.length + '</b> notes. Rien n’est encore exécuté.' });
      t.push({ line: [0], i: -1, ops: 0, found: false, note: 'La liste est créée : c’est une donnée, on ne la compte pas.' });
      t.push({ line: [6], i: -1, ops: 0, found: false, note: 'Appel de <b>chercher(notes, ' + x + ')</b> : la fonction démarre.' });
      for (i = 0; i < A.length; i++) {
        t.push({ line: [2], i: i, ops: ops, found: false, note: 'La boucle prend la case <b>n° ' + i + '</b> : note = <b>' + A[i] + '</b>.' });
        ops++;
        var hit = A[i] === x;
        t.push({ line: [3], i: i, ops: ops, found: hit, note: 'Comparaison n° <b>' + ops + '</b> : ' + A[i] + (hit ? ' = ' : ' ≠ ') + x + (hit ? ' : <b>trouvé</b> !' : '.') });
        if (hit) { t.push({ line: [4], i: i, ops: ops, found: true, note: '<b>return True</b> : la fonction s’arrête <b>tout de suite</b>, sans regarder les autres cases. Total : <b>' + ops + ' comparaison' + (ops > 1 ? 's' : '') + '</b>.' }); return t; }
      }
      t.push({ line: [5], i: A.length, ops: ops, found: false, note: 'Toute la liste a été parcourue sans trouver : <b>return False</b>. Total : <b>' + ops + ' comparaisons</b>, une par case.' });
      return t;
    }
    var codeHold = h('div'), vars = varsBox(), count = h('div', { class: 'cy-count' }), note = h('div', { class: 'cy-note' }), arr = h('div', { class: 'cy-arr' });
    var cb = null, sp = null, scen = h('div', { class: 'cy-tabs' }, h('span', { class: 'cy-lbl' }, 'Chercher :'));
    function load(x) {
      X0 = x; tr = mk(x);
      cb = codeBox(CODE.map(function (l) { return l.replace('XX', '<span class="y">' + x + '</span>'); }));
      codeHold.innerHTML = ''; codeHold.appendChild(cb.el);
      if (sp) sp.reset();
    }
    [['Meilleur cas : 14 (1ʳᵉ case)', 14], ['Cas moyen : 21 (au milieu)', 21], ['Pire cas : 99 (absent)', 99]].forEach(function (c, k) {
      var b = btn(c[0], function () { load(c[1]); [].forEach.call(scen.querySelectorAll('.cy-tab'), function (z) { z.classList.toggle('on', z === b); }); }, 'cy-tab' + (k === 0 ? ' on' : ''));
      scen.appendChild(b);
    });
    load(14);
    function render(k) {
      var st = tr[k];
      cb.lines.forEach(function (l, ix) { l.classList.toggle('on', st.line !== -1 && st.line.indexOf(ix) >= 0); });
      var vs = [['x', '<span class="y">' + X0 + '</span>']];
      if (st.i >= 0 && st.i < A.length) vs.push(['note', '<span class="y">' + A[st.i] + '</span>']);
      setVars(vars, st.line === -1 ? [] : vs);
      count.innerHTML = '<b>' + st.ops + '</b>comparaison' + (st.ops > 1 ? 's' : '');
      note.innerHTML = '<b>Étape ' + (k + 1) + ' / ' + tr.length + '</b> · ' + st.note;
      arr.innerHTML = '';
      A.forEach(function (v, i) {
        var cl = 'cy-ac';
        if (st.i > i) cl += ' done'; else if (st.i === i) cl += st.found ? ' found' : ' cur';
        arr.appendChild(h('div', { class: cl }, h('div', { class: 'cyp' }, st.i === i ? 'note ▼' : ''), h('div', { class: 'bx' }, v), h('div', { class: 'ix' }, '[' + i + ']')));
      });
    }
    sp = stepper(function () { return tr.length; }, render, { delay: 800 });
    root.append(scen, arr, h('div', { class: 'cy-grid2' }, h('div', { class: 'cy-lft' }, codeHold), h('div', { class: 'cy-rgt' }, vars, count, note)), sp.el);
    sp.go(0);
  }

  /* =====================================================================
     Du programme au nombre d'exécutions
     ===================================================================== */
  var ELEV = ['Amina', 'Karim', 'Sara', 'Omar', 'Lina', 'Yassir'], JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi'];
  function cyLoops(root) {
    root = $(root); root.classList.add('sim', 'cy');
    var kind = 'imb', n = 3, mm = 2, tr = [], cells = [], cellEls = [], cb = null, famTxt = '';
    var codeHold = h('div'), vars = varsBox(), count = h('div', { class: 'cy-count' }), note = h('div', { class: 'cy-note' }), gridHold = h('div'), sub = h('div', { class: 'cy-sub' });
    var lab = h('span', { class: 'cy-val' }), labm = h('span', { class: 'cy-val' });
    var rng = h('input', { type: 'range', min: 2, max: 6, value: n, 'aria-label': 'n', oninput: function () { n = +rng.value; rebuild(); } });
    var rngm = h('input', { type: 'range', min: 1, max: 4, value: mm, 'aria-label': 'm', oninput: function () { mm = +rngm.value; rebuild(); } });
    var sel = h('select', { 'aria-label': 'Type de boucles', onchange: function () { kind = sel.value; rebuild(); } },
      h('option', { value: 'one' }, 'Une boucle'), h('option', { value: 'imb', selected: 'selected' }, 'Deux boucles imbriquées (même liste)'),
      h('option', { value: 'sub' }, 'Imbriquées (listes différentes)'), h('option', { value: 'seq' }, 'Deux boucles à la suite'));
    function ini(nm) { return nm.charAt(0) + nm.charAt(1); }
    function build() {
      var t = [], count_ = 0, i, j, e = ELEV.slice(0, n), d = JOURS.slice(0, mm), L = [], initIdx = [], off;
      if (n > 4) { L.push('eleves = [' + e.slice(0, 3).map(str).join(', ') + ','); L.push('          ' + e.slice(3).map(str).join(', ') + ']'); initIdx.push(0, 1); }
      else { L.push('eleves = [' + e.map(str).join(', ') + ']'); initIdx.push(0); }
      if (kind === 'sub' || kind === 'seq') { L.push('jours = [' + d.map(str).join(', ') + ']'); initIdx.push(L.length - 1); }
      off = L.length;
      var pr;
      if (kind === 'one') { L.push('<span class="k">for</span> e <span class="k">in</span> eleves:'); L.push('    print(e)'); }
      else if (kind === 'imb') { L.push('<span class="k">for</span> a <span class="k">in</span> eleves:'); L.push('    <span class="k">for</span> b <span class="k">in</span> eleves:'); L.push('        print(a, b)'); }
      else if (kind === 'sub') { L.push('<span class="k">for</span> e <span class="k">in</span> eleves:'); L.push('    <span class="k">for</span> j <span class="k">in</span> jours:'); L.push('        print(e, j)'); }
      else { L.push('<span class="k">for</span> e <span class="k">in</span> eleves:'); L.push('    print(e)'); L.push('<span class="k">for</span> j <span class="k">in</span> jours:'); L.push('    print(j)'); }
      cells = [];
      t.push({ line: [], vars: [], count: 0, cell: -1, note: 'Prêt. Le programme va tourner pour <b>n = ' + n + '</b> élèves' + (kind === 'sub' || kind === 'seq' ? ' et <b>m = ' + mm + '</b> jours' : '') + '. Chaque case de la grille représente <b>un affichage</b> (une exécution de <span class="mono">print</span>).' });
      t.push({ line: initIdx, vars: [['eleves', n + ' élèves']].concat((kind === 'sub' || kind === 'seq') ? [['jours', mm + ' jours']] : []), count: 0, cell: -1, note: '<b>Initialisation</b> : on crée ' + ((kind === 'sub' || kind === 'seq') ? 'les deux listes' : 'la liste') + '. Ce sont les données : <b>c’est elles que les boucles vont parcourir</b>. Rien n’est affiché.' });
      var base = [['eleves', n + ' élèves']].concat(initIdx.length > 1 ? [['jours', mm + ' jours']] : []);
      if (kind === 'one') {
        for (i = 0; i < n; i++) {
          t.push({ line: [off], vars: [['e', str(e[i])]], count: count_, cell: -1, note: 'La boucle prend l’élève n° <b>' + (i + 1) + '</b> : e = ' + e[i] + '.' });
          cells.push({ txt: ini(e[i]), cls: '' }); count_++;
          t.push({ line: [off + 1], vars: [['e', str(e[i])]], count: count_, cell: count_ - 1, note: '<b>print(e)</b> s’exécute. Compteur : ' + count_ + '.' });
        }
      } else if (kind === 'imb') {
        for (i = 0; i < n; i++) {
          t.push({ line: [off], vars: [['a', str(e[i])]], count: count_, cell: -1, note: '<b>Boucle extérieure</b> : a = ' + e[i] + '. Elle ne change que <b>' + n + ' fois</b> en tout.' });
          for (j = 0; j < n; j++) {
            t.push({ line: [off + 1], vars: [['a', str(e[i])], ['b', str(e[j])]], count: count_, cell: -1, note: '<b>Boucle intérieure</b> : b = ' + e[j] + '. Elle repart <b>du début</b> à chaque tour extérieur.' });
            cells.push({ txt: ini(e[i]) + '·' + ini(e[j]), cls: '' }); count_++;
            t.push({ line: [off + 2], vars: [['a', str(e[i])], ['b', str(e[j])]], count: count_, cell: count_ - 1, note: '<b>print(a, b)</b> : ' + e[i] + ' ' + e[j] + '. Compteur : ' + count_ + '.' });
          }
        }
      } else if (kind === 'sub') {
        for (i = 0; i < n; i++) {
          t.push({ line: [off], vars: [['e', str(e[i])]], count: count_, cell: -1, note: '<b>Boucle extérieure</b> : e = ' + e[i] + '. Elle change <b>' + n + ' fois</b>.' });
          for (j = 0; j < mm; j++) {
            t.push({ line: [off + 1], vars: [['e', str(e[i])], ['j', str(d[j])]], count: count_, cell: -1, note: '<b>Boucle intérieure</b> : j = ' + d[j] + '. Elle parcourt <b>les ' + mm + ' jours</b>, à chaque élève.' });
            cells.push({ txt: ini(e[i]) + '·' + d[j].slice(0, 2), cls: '' }); count_++;
            t.push({ line: [off + 2], vars: [['e', str(e[i])], ['j', str(d[j])]], count: count_, cell: count_ - 1, note: '<b>print(e, j)</b> : ' + e[i] + ' ' + d[j] + '. Compteur : ' + count_ + '.' });
          }
        }
      } else {
        for (i = 0; i < n; i++) {
          t.push({ line: [off], vars: [['e', str(e[i])]], count: count_, cell: -1, note: '<b>Première boucle</b> : e = ' + e[i] + '.' });
          cells.push({ txt: ini(e[i]), cls: '' }); count_++;
          t.push({ line: [off + 1], vars: [['e', str(e[i])]], count: count_, cell: count_ - 1, note: '<b>print(e)</b>. Compteur : ' + count_ + '.' });
        }
        for (j = 0; j < mm; j++) {
          t.push({ line: [off + 2], vars: [['j', str(d[j])]], count: count_, cell: -1, note: '<b>Seconde boucle</b> (la première est <b>terminée</b>) : j = ' + d[j] + '.' });
          cells.push({ txt: d[j].slice(0, 2), cls: 'b' }); count_++;
          t.push({ line: [off + 3], vars: [['j', str(d[j])]], count: count_, cell: count_ - 1, note: '<b>print(j)</b>. Compteur : ' + count_ + '.' });
        }
      }
      var fam = { one: n + ' tours : famille <b>n</b>.', imb: 'n × n = ' + n + ' × ' + n + ' = <b>' + (n * n) + '</b> : famille <b>n²</b>. On <b>multiplie</b>.', sub: 'n × m = ' + n + ' × ' + mm + ' = <b>' + (n * mm) + '</b>. Comme m ne dépend pas de n, c’est de l’ordre de <b>n</b>.', seq: 'n + m = ' + n + ' + ' + mm + ' = <b>' + (n + mm) + '</b>. On <b>additionne</b> : de l’ordre de <b>n</b> si m est petit.' }[kind];
      famTxt = fam;
      t.push({ line: [], vars: [], count: count_, cell: -1, note: 'Terminé : <b>' + count_ + '</b> affichages. ' + fam });
      tr = t;
      cb = codeBox(L); codeHold.innerHTML = ''; codeHold.appendChild(cb.el);
      gridHold.innerHTML = ''; cellEls = [];
      var g;
      if (kind === 'imb' || kind === 'sub') {
        var cols = kind === 'imb' ? n : mm;
        g = h('div', { class: 'cy-cells', style: 'grid-template-columns:repeat(' + cols + ',minmax(0,1fr))' });
        cells.forEach(function (c) { var el = h('div', { class: 'cy-cell' }, c.txt); g.appendChild(el); cellEls.push(el); });
        gridHold.appendChild(g);
        gridHold.appendChild(h('div', { class: 'cy-sub' }, 'Chaque ligne de la grille correspond à un tour de la boucle extérieure.'));
      } else if (kind === 'one') {
        g = h('div', { class: 'cy-cells', style: 'grid-template-columns:repeat(' + n + ',minmax(0,1fr))' });
        cells.forEach(function (c) { var el = h('div', { class: 'cy-cell' }, c.txt); g.appendChild(el); cellEls.push(el); });
        gridHold.appendChild(g);
      } else {
        g = h('div', { class: 'cy-cells', style: 'grid-template-columns:repeat(' + n + ',minmax(0,1fr))' });
        var g2 = h('div', { class: 'cy-cells', style: 'grid-template-columns:repeat(' + mm + ',minmax(0,1fr));margin-top:12px' });
        cells.forEach(function (c, ix) { var el = h('div', { class: 'cy-cell' + (c.cls ? ' ' + c.cls : '') }, c.txt); (ix < n ? g : g2).appendChild(el); cellEls.push(el); });
        gridHold.append(g, g2, h('div', { class: 'cy-sub' }, 'Première boucle : une ligne de ' + n + ' cases. Seconde boucle : une ligne de ' + mm + ' cases, <b>après</b> la première.'.replace(/<\/?b>/g, '')));
      }
    }
    function render(k) {
      var st = tr[k];
      cb.lines.forEach(function (l, ix) { l.classList.toggle('on', st.line.indexOf(ix) >= 0); });
      setVars(vars, st.vars);
      count.innerHTML = '<b>' + st.count + '</b>affichage' + (st.count > 1 ? 's' : '') + ' (print)';
      note.innerHTML = '<b>Étape ' + (k + 1) + ' / ' + tr.length + '</b> · ' + st.note;
      cellEls.forEach(function (el, ix) { var b = el.classList.contains('b'); el.className = 'cy-cell' + (b ? ' b' : '') + (ix < st.count ? (ix === st.cell ? ' cur' : ' on') : ''); });
    }
    build();
    var sp = stepper(function () { return tr.length; }, render, { delay: 450 });
    function rebuild() {
      lab.textContent = n; labm.textContent = mm; rngm.disabled = (kind === 'one' || kind === 'imb'); rngm.style.opacity = rngm.disabled ? .35 : 1;
      build(); sp.reset();
    }
    root.append(h('div', { class: 'cy-grid2' }, h('div', { class: 'cy-lft' }, codeHold, vars, count, note), h('div', { class: 'cy-rgt' }, h('div', { class: 'cy-cap' }, 'Les affichages, case par case'), gridHold)),
      h('div', { class: 'ctl cy-ctl-s' }, h('label', null, 'Boucles', sel), h('label', null, 'n élèves =', rng, lab), h('label', null, 'm jours =', rngm, labm)), sp.el);
    rebuild();
  }

  /* =====================================================================
     Exercices avec solution cachée
     ===================================================================== */
  function cyExercises(scope) {
    [].forEach.call((scope || document).querySelectorAll('.cy-ex'), function (ex) {
      if (ex._ready) return; ex._ready = true;
      var sol = ex.querySelector('.cy-sol'); if (!sol) return;
      var b = btn('Voir la solution', function () { ex.classList.toggle('open'); b.textContent = ex.classList.contains('open') ? 'Cacher la solution' : 'Voir la solution'; });
      ex.insertBefore(b, sol);
    });
  }

  window.Sim.cyDoubling = cyDoubling; window.Sim.cyHalving = cyHalving; window.Sim.cyHandshake = cyHandshake; window.Sim.cyMenus = cyMenus;
  window.Sim.cyGrowth = cyGrowth; window.Sim.cyTimes = cyTimes; window.Sim.cyShare = cyShare; window.Sim.cySimplify = cySimplify;
  window.Sim.cyBound = cyBound; window.Sim.cyCases = cyCases; window.Sim.cyLoops = cyLoops; window.Sim.cyExercises = cyExercises;
})();
