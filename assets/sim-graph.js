/* Simulations « graphe » de la séance 2 (JavaScript sans bibliothèque), chargées après sim.js.
   Sim.graphFigure(el)  : dessine un graphe fixe décrit par les attributs data-* de l'élément
   Sim.graphBuild('#id'): construire un graphe pas à pas (sommets, arêtes, poids)
   Sim.adjView('#id')   : cliquer une ville : sa ligne de la liste d'adjacence et ses voisins s'allument
   Sim.graphLab('#id')  : modifier la liste d'adjacence et voir le graphe et les nombres calculés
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
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, txt) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------- Les graphes dessinés ---------- */
  var G6 = {
    vb: [0, 0, 800, 560],
    nodes: { 'Tanger': { x: 230, y: 90, l: 't' }, 'Rabat': { x: 270, y: 210, l: 'l' }, 'Fès': { x: 590, y: 150, l: 't' },
      'Casablanca': { x: 240, y: 340, l: 'l' }, 'Marrakech': { x: 400, y: 480, l: 'r' }, 'Agadir': { x: 170, y: 500, l: 'l' } },
    edges: [['Tanger', 'Rabat', 250], ['Rabat', 'Fès', 200], ['Rabat', 'Casablanca', 90], ['Casablanca', 'Fès', 290],
      ['Casablanca', 'Marrakech', 240], ['Fès', 'Marrakech', 480], ['Marrakech', 'Agadir', 270]]
  };
  var G4 = {
    vb: [0, 0, 680, 420],
    nodes: { 'Rabat': { x: 300, y: 140, l: 't' }, 'Fès': { x: 580, y: 100, l: 't' },
      'Casablanca': { x: 250, y: 300, l: 'l' }, 'Marrakech': { x: 490, y: 330, l: 'b' } },
    edges: [['Rabat', 'Casablanca', 90], ['Rabat', 'Fès', 200], ['Casablanca', 'Marrakech', 240]]
  };
  var PAIR = {
    vb: [0, 0, 520, 230],
    nodes: { 'Ville A': { x: 110, y: 100, l: 'b' }, 'Ville B': { x: 410, y: 100, l: 'b' } },
    edges: [['Ville A', 'Ville B', 120]]
  };
  var GRAPHS = { g6: G6, g4: G4, 'pair-und': PAIR, 'pair-dir': PAIR };
  var R = 28;

  function labelAt(n, id) {
    var p = n.l || 't';
    if (p === 't') return { x: n.x, y: n.y - 42, a: 'middle' };
    if (p === 'b') return { x: n.x, y: n.y + 64, a: 'middle' };
    if (p === 'l') return { x: n.x - 42, y: n.y + 10, a: 'end' };
    return { x: n.x + 42, y: n.y + 10, a: 'start' };
  }

  /* Dessine un graphe dans un <svg>. o = { nodes, edges, showW, hiNodes, nbNodes, onClick } ; chaque arête
     est { a, b, label, dir: 'both' | 'ab' | 'ba', dash, hot }. */
  function drawGraph(svg, g, o) {
    o = o || {};
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var vis = o.nodes || Object.keys(g.nodes);
    var edges = o.edges || g.edges.map(function (e) { return { a: e[0], b: e[1], label: e[2] }; });
    var hiN = o.hiNodes || [], nbN = o.nbNodes || [];
    edges.forEach(function (e) {
      if (vis.indexOf(e.a) < 0 || vis.indexOf(e.b) < 0) return;
      var A = g.nodes[e.a], B = g.nodes[e.b];
      var dx = B.x - A.x, dy = B.y - A.y, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
      var x1 = A.x, y1 = A.y, x2 = B.x, y2 = B.y, cls = 'gx-edge' + (e.hot ? ' hot' : '') + (e.dash ? ' dash' : '');
      if (e.dir === 'ab') { x2 = B.x - ux * (R + 6); y2 = B.y - uy * (R + 6); }
      if (e.dir === 'ba') { x1 = A.x + ux * (R + 6); y1 = A.y + uy * (R + 6); }
      svg.appendChild(s('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls }));
      if (e.dir === 'ab' || e.dir === 'ba') {
        var tip = e.dir === 'ab' ? [x2, y2] : [x1, y1], v = e.dir === 'ab' ? [ux, uy] : [-ux, -uy];
        var bx = tip[0] - v[0] * 30, by = tip[1] - v[1] * 30, nx = -v[1], ny = v[0];
        svg.appendChild(s('polygon', { points: tip[0] + ',' + tip[1] + ' ' + (bx + nx * 15) + ',' + (by + ny * 15) + ' ' + (bx - nx * 15) + ',' + (by - ny * 15), class: 'gx-arrow' + (e.hot ? ' hot' : '') }));
      }
      if (o.showW && e.label != null && e.label !== '') {
        var nx2 = -uy, ny2 = ux; if (ny2 > 0) { nx2 = -nx2; ny2 = -ny2; }
        svg.appendChild(s('text', { x: (A.x + B.x) / 2 + nx2 * 26, y: (A.y + B.y) / 2 + ny2 * 26 + 9, 'text-anchor': 'middle', class: 'gx-w' + (e.hot ? ' hot' : '') }, String(e.label)));
      }
    });
    vis.forEach(function (id) {
      var n = g.nodes[id], hot = hiN.indexOf(id) >= 0, nb = nbN.indexOf(id) >= 0;
      var grp = s('g', { class: 'gx-n' + (o.onClick ? ' click' : '') });
      if (hot) grp.appendChild(s('circle', { cx: n.x, cy: n.y, r: R + 11, class: 'gx-ring' }));
      grp.appendChild(s('circle', { cx: n.x, cy: n.y, r: R, class: 'gx-node' + (hot ? ' hot' : '') + (nb ? ' nb' : '') }));
      var lp = labelAt(n, id);
      grp.appendChild(s('text', { x: lp.x, y: lp.y, 'text-anchor': lp.a, class: 'gx-lab' }, id));
      if (o.onClick) {
        grp.setAttribute('tabindex', '0'); grp.setAttribute('role', 'button'); grp.setAttribute('aria-label', id);
        grp.addEventListener('click', function () { o.onClick(id); });
        grp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); o.onClick(id); } });
      }
      svg.appendChild(grp);
    });
  }
  function newSvg(g, label) {
    return s('svg', { viewBox: g.vb.join(' '), class: 'gx-svg', role: 'img', 'aria-label': label || 'Un graphe' });
  }
  function neighborsOf(g, id) {
    var out = [];
    g.edges.forEach(function (e) { if (e[0] === id) out.push(e[1]); else if (e[1] === id) out.push(e[0]); });
    return out;
  }

  /* ---------- Figure fixe ---------- */
  function graphFigure(el) {
    el = $(el);
    var kind = el.getAttribute('data-gx') || 'g6', g = GRAPHS[kind];
    var hi = (el.getAttribute('data-hi-node') || '').split(',').filter(Boolean);
    var hiE = (el.getAttribute('data-hi-edge') || '').split(',').filter(Boolean);
    var nb = el.getAttribute('data-nb') === 'auto' && hi.length ? neighborsOf(g, hi[0]) : [];
    var edges = g.edges.map(function (e) {
      var hot = hiE.indexOf(e[0] + '-' + e[1]) >= 0 || hiE.indexOf(e[1] + '-' + e[0]) >= 0 || (nb.length && (hi.indexOf(e[0]) >= 0 || hi.indexOf(e[1]) >= 0));
      var x = { a: e[0], b: e[1], label: e[2], hot: hot };
      if (kind === 'pair-dir') x.dir = 'ab';
      return x;
    });
    var svg = newSvg(g, el.getAttribute('data-label') || 'Un réseau de villes');
    el.appendChild(svg);
    drawGraph(svg, g, { edges: edges, showW: el.getAttribute('data-w') === '1', hiNodes: hi, nbNodes: nb });
  }

  /* ---------- Construire un graphe pas à pas ---------- */
  function graphBuild(root) {
    root = $(root); root.classList.add('sim');
    var ALL = ['Rabat', 'Casablanca', 'Fès', 'Marrakech'];
    var E = G4.edges;
    var STEPS = [
      { nodes: [], ne: 0, w: false, hotN: [], hotE: [], cap: 'Une page blanche. On va décrire le réseau pièce par pièce, comme on le ferait pour un ordinateur.' },
      { nodes: ['Rabat'], ne: 0, w: false, hotN: ['Rabat'], hotE: [], cap: 'Premier sommet : Rabat. Un sommet est une ville.' },
      { nodes: ALL, ne: 0, w: false, hotN: ['Casablanca', 'Fès', 'Marrakech'], hotE: [], cap: 'On ajoute les trois autres villes : quatre sommets au total.' },
      { nodes: ALL, ne: 1, w: false, hotN: [], hotE: [0], cap: 'Première arête : une route entre Rabat et Casablanca. Une arête relie deux sommets.' },
      { nodes: ALL, ne: 3, w: false, hotN: [], hotE: [1, 2], cap: 'Deux autres routes : Rabat — Fès et Casablanca — Marrakech. Trois arêtes au total.' },
      { nodes: ALL, ne: 3, w: true, hotN: [], hotE: [], cap: 'On attache un poids à chaque arête : sa distance en kilomètres.' },
      { nodes: ALL, ne: 3, w: true, hotN: [], hotE: [], cap: 'Voilà le graphe : 4 sommets, 3 arêtes, un poids par arête. C’est exactement ce que Python recevra.' }
    ];
    var idx = 0;
    var svg = newSvg(G4, 'Le graphe à quatre villes, construit étape par étape');
    var vS = h('div', { class: 'gx-v' }), vA = h('div', { class: 'gx-v' }), vP = h('div', { class: 'gx-v' });
    var cS = h('span', { class: 'gx-cnt' }), cA = h('span', { class: 'gx-cnt' }), cP = h('span', { class: 'gx-cnt' });
    var side = h('div', { class: 'gx-side' }, h('h4', null, 'Ce que l’ordinateur retient'),
      h('div', { class: 'gx-sl' }, h('div', { class: 'gx-k' }, 'Sommets ', cS), vS),
      h('div', { class: 'gx-sl' }, h('div', { class: 'gx-k' }, 'Arêtes ', cA), vA),
      h('div', { class: 'gx-sl' }, h('div', { class: 'gx-k' }, 'Poids ', cP), vP));
    var cap = h('div', { class: 'jcap' }), pos = h('span', { class: 'pos' });
    var ctl = h('div', { class: 'ctl' }, btn('◀ Précédent', function () { go(idx - 1); }), btn('Étape suivante ▶', function () { go(idx + 1); }, 'pri'),
      btn('↺ Recommencer', function () { go(0); }), pos);
    root.append(h('div', { class: 'gx-two' }, h('div', { class: 'gx-fig-wrap' }, svg), side), cap, ctl);
    function go(i) {
      i = Math.max(0, Math.min(STEPS.length - 1, i)); idx = i; var st = STEPS[i];
      var edges = E.slice(0, st.ne).map(function (e, k) { return { a: e[0], b: e[1], label: e[2], hot: st.hotE.indexOf(k) >= 0 }; });
      drawGraph(svg, G4, { nodes: st.nodes, edges: edges, showW: st.w, hiNodes: st.hotN });
      vS.textContent = st.nodes.length ? st.nodes.join(', ') : '—';
      vA.textContent = st.ne ? E.slice(0, st.ne).map(function (e) { return e[0] + ' — ' + e[1]; }).join('\n') : '—';
      vP.textContent = st.w ? E.map(function (e) { return e[2] + ' km'; }).join(' · ') : '—';
      cS.textContent = st.nodes.length; cA.textContent = st.ne; cP.textContent = st.w ? E.length : 0;
      cap.innerHTML = '<b>Étape ' + i + ' / ' + (STEPS.length - 1) + '</b> · ' + esc(st.cap);
    }
    go(0);
  }

  /* ---------- Lire une liste d'adjacence ---------- */
  function adjList() {
    var adj = {};
    Object.keys(G4.nodes).forEach(function (k) { adj[k] = []; });
    G4.edges.forEach(function (e) { adj[e[0]].push({ ville: e[1], km: e[2] }); adj[e[1]].push({ ville: e[0], km: e[2] }); });
    return adj;
  }
  function adjView(root) {
    root = $(root); root.classList.add('sim');
    var adj = adjList(), sel = 'Rabat';
    var svg = newSvg(G4, 'Le graphe à quatre villes : cliquez sur une ville');
    var tbl = h('div', { class: 'gx-adj' }), cap = h('div', { class: 'jcap' });
    root.append(h('div', { class: 'gx-two' }, h('div', { class: 'gx-fig-wrap' }, svg), tbl), cap);
    function pick(id) { sel = id; draw(); }
    function draw() {
      var nbs = adj[sel].map(function (n) { return n.ville; });
      var edges = G4.edges.map(function (e) { return { a: e[0], b: e[1], label: e[2], hot: e[0] === sel || e[1] === sel }; });
      drawGraph(svg, G4, { edges: edges, showW: true, hiNodes: [sel], nbNodes: nbs, onClick: pick });
      tbl.innerHTML = '';
      Object.keys(adj).forEach(function (c) {
        var row = h('div', { class: 'gx-ar' + (c === sel ? ' on' : ''), tabindex: '0', role: 'button', 'aria-label': 'Ville ' + c, onclick: function () { pick(c); }, onkeydown: function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(c); } } },
          h('b', null, c), h('span', { class: 'gx-arrow-t' }, '→'));
        var list = h('span', { class: 'gx-nbs' });
        adj[c].forEach(function (n) { list.appendChild(h('span', { class: 'gx-nb' }, n.ville + ' · ' + n.km + ' km')); });
        row.appendChild(list); tbl.appendChild(row);
      });
      cap.innerHTML = '<b>Voisins de ' + esc(sel) + '</b> : ' + adj[sel].map(function (n) { return esc(n.ville) + ' (' + n.km + ' km)'; }).join(', ') + ' · <b>degré ' + adj[sel].length + '</b>. Cliquez sur une autre ville.';
    }
    draw();
  }

  /* ---------- Modifier la liste d'adjacence ---------- */
  function graphLab(root) {
    root = $(root); root.classList.add('sim');
    var NAMES = Object.keys(G4.nodes), adj;
    function reset() { adj = adjList(); }
    reset();
    var left = h('div', { class: 'gx-lab-left' }), svg = newSvg(G4, 'Le graphe qui correspond à la liste d’adjacence'), stats = h('div', { class: 'gx-stats' });
    var ctl = h('div', { class: 'ctl' }, btn('Oublier le sens inverse (Fès → Rabat)', function () {
      adj['Fès'] = adj['Fès'].filter(function (n) { return n.ville !== 'Rabat'; }); buildLeft(); refresh();
    }), btn('↺ Réinitialiser', function () { reset(); buildLeft(); refresh(); }));
    root.append(h('div', { class: 'gx-two lab' }, left, h('div', { class: 'gx-lab-right' }, h('div', { class: 'gx-fig-wrap' }, svg), stats)), ctl);
    function find(a, b) { for (var i = 0; i < adj[a].length; i++) if (adj[a][i].ville === b) return adj[a][i]; return null; }
    function buildLeft() {
      left.innerHTML = '';
      NAMES.forEach(function (c) {
        var chips = h('div', { class: 'gx-chips' });
        adj[c].forEach(function (n, k) {
          var inp = h('input', { type: 'number', min: '1', max: '999', value: String(n.km), 'aria-label': 'Distance de ' + c + ' à ' + n.ville });
          inp.addEventListener('input', function () { var v = parseInt(inp.value, 10); if (v > 0) { n.km = v; refresh(); } });
          chips.appendChild(h('span', { class: 'gx-chip' }, n.ville + ' ', inp, ' km ',
            h('button', { type: 'button', 'aria-label': 'Retirer ' + n.ville + ' des voisins de ' + c, onclick: function () { adj[c].splice(k, 1); buildLeft(); refresh(); } }, '×')));
        });
        var free = NAMES.filter(function (x) { return x !== c && !find(c, x); });
        var selc = h('select', { 'aria-label': 'Ajouter un voisin à ' + c });
        free.forEach(function (x) { selc.appendChild(h('option', { value: x }, x)); });
        var add = btn('+ voisin', function () { if (selc.value) { adj[c].push({ ville: selc.value, km: 100 }); buildLeft(); refresh(); } }, 'sm');
        if (!free.length) { selc.disabled = true; add.disabled = true; }
        left.appendChild(h('div', { class: 'gx-row' }, h('b', { class: 'gx-city' }, c), chips, h('div', { class: 'gx-add' }, selc, add)));
      });
    }
    function refresh() {
      var edges = [], warn = [], seen = {}, sum = 0, deg = [];
      NAMES.forEach(function (a) { sum += adj[a].length; deg.push(a + ' ' + adj[a].length); });
      NAMES.forEach(function (a) {
        adj[a].forEach(function (n) {
          var key = [a, n.ville].sort().join('|'); if (seen[key]) return; seen[key] = 1;
          var back = find(n.ville, a);
          if (back) {
            var diff = back.km !== n.km;
            edges.push({ a: a, b: n.ville, label: diff ? n.km + ' / ' + back.km : n.km, hot: diff });
            if (diff) warn.push('Distances différentes : ' + a + ' → ' + n.ville + ' ' + n.km + ' km, mais ' + n.ville + ' → ' + a + ' ' + back.km + ' km.');
          } else {
            edges.push({ a: a, b: n.ville, label: n.km, dir: 'ab', dash: true, hot: true });
            warn.push(a + ' → ' + n.ville + ' existe, mais ' + n.ville + ' → ' + a + ' n’existe pas : cette route n’existe que dans un sens.');
          }
        });
      });
      drawGraph(svg, G4, { edges: edges, showW: true });
      stats.innerHTML = '';
      stats.appendChild(h('div', { class: 'gx-st' }, h('b', null, 'Villes : '), String(NAMES.length), h('span', { class: 'gx-sep' }, ' · '), h('b', null, 'Routes : '), String(Math.floor(sum / 2)), h('span', { class: 'gx-small' }, ' (somme des degrés ÷ 2)')));
      stats.appendChild(h('div', { class: 'gx-st' }, h('b', null, 'Degrés : '), deg.join(' · ')));
      warn.forEach(function (w) { stats.appendChild(h('div', { class: 'gx-warn' }, '⚠ ' + w)); });
    }
    buildLeft(); refresh();
  }

  window.Sim.graphFigure = graphFigure; window.Sim.graphBuild = graphBuild; window.Sim.adjView = adjView; window.Sim.graphLab = graphLab;
})();
