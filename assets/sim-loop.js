/* Simulations de la séance 2 : listes et boucles Python (aucun serveur nécessaire).
   Sim.listLab('#id')               : une liste dessinée en boîtes numérotées, avec append, lecture par indice et len.
   Sim.loopStep('#id', {preset})    : une boucle for suivie pas à pas (preset 'villes' ou 'voisins').
   Elles s'ajoutent à l'objet Sim défini dans sim.js. */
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
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label); }
  function q(s) { return '<span class="y">"' + esc(s) + '"</span>'; }

  /* ---------- Une liste en boîtes numérotées ---------- */
  function listLab(root) {
    root = $(root); root.classList.add('sim', 'll');
    var START = ['Rabat', 'Casablanca', 'Fès'], MAX = 7;
    var items = START.slice(), mark = { kind: '', idx: -1 };
    var cells = h('div', { class: 'll-cells' });
    var code = h('pre', { class: 'll-code' }), res = h('div', { class: 'll-res' });
    var inName = h('input', { class: 'll-in', type: 'text', value: 'Meknès', 'aria-label': 'Nom de la ville à ajouter', spellcheck: 'false' });
    var inIdx = h('input', { class: 'll-in ll-num', type: 'text', value: '1', 'aria-label': 'Indice à lire', inputmode: 'numeric', spellcheck: 'false' });
    var ctl = h('div', { class: 'll-ctl' },
      h('div', { class: 'll-act' }, btn('villes.append(', add, 'pri'), inName, h('span', { class: 'll-par' }, ')')),
      h('div', { class: 'll-act' }, btn('villes[', read), inIdx, h('span', { class: 'll-par' }, ']')),
      h('div', { class: 'll-act' }, btn('len(villes)', count)),
      h('div', { class: 'll-act' }, btn('↺ Rétablir', reset, 'sm')));
    root.append(h('div', { class: 'll-cap' }, 'La liste villes'), cells, code, res, ctl);

    function listText() { return 'villes = [' + items.map(function (v) { return q(v); }).join(', ') + ']'; }
    function draw(line, out, kind) {
      cells.innerHTML = '';
      items.forEach(function (v, i) {
        var c = h('div', { class: 'll-cell' + (mark.idx === i || mark.kind === 'all' ? ' ' + mark.kind : '') },
          h('div', { class: 'll-box' }, v), h('div', { class: 'll-idx' }, '[' + i + ']'));
        if (mark.kind === 'all') c.className = 'll-cell cnt';
        else if (mark.idx === i) c.className = 'll-cell ' + mark.kind;
        cells.appendChild(c);
      });
      code.innerHTML = '<span class="cm"># l’état de la liste</span>\n' + listText() + (line ? '\n\n<span class="cm"># l’instruction lancée</span>\n' + line : '');
      res.className = 'll-res' + (kind ? ' ' + kind : '');
      res.innerHTML = out || '<span class="muted">Cliquez sur un bouton : la liste réagit.</span>';
    }
    function add() {
      var v = inName.value.trim();
      if (!v) { mark = { kind: '', idx: -1 }; draw('', 'Écrivez un nom de ville dans la case orange.', 'bad'); return; }
      if (items.length >= MAX) { mark = { kind: '', idx: -1 }; draw('villes.append(' + q(v) + ')', 'La démonstration s’arrête à ' + MAX + ' villes. Cliquez sur « Rétablir ».', 'bad'); return; }
      items.push(v); mark = { kind: 'new', idx: items.length - 1 };
      draw('villes.append(' + q(v) + ')', '<b>append</b> ajoute la ville <b>à la fin</b>. La liste a maintenant <b>' + items.length + '</b> éléments.', 'ok');
    }
    function read() {
      var raw = inIdx.value.trim();
      if (!/^-?\d+$/.test(raw)) { mark = { kind: '', idx: -1 }; draw('villes[' + esc(raw) + ']', 'L’indice doit être un <b>nombre entier</b> : 0, 1, 2…', 'bad'); return; }
      var n = parseInt(raw, 10);
      if (n < 0 || n >= items.length) {
        mark = { kind: '', idx: -1 };
        draw('villes[' + n + ']', '<span class="mono">IndexError: list index out of range</span><br>La liste a ' + items.length + ' éléments : les indices valides vont de <b>0</b> à <b>' + (items.length - 1) + '</b>.', 'bad');
        return;
      }
      mark = { kind: 'hit', idx: n };
      draw('villes[' + n + ']', '<span class="mono">villes[' + n + ']</span> vaut ' + q(items[n]) + '. L’indice <b>' + n + '</b> est la <b>' + (n + 1) + (n === 0 ? 're' : 'e') + '</b> place.', 'ok');
    }
    function count() {
      mark = { kind: 'all', idx: -1 };
      draw('len(villes)', '<span class="mono">len(villes)</span> vaut <b>' + items.length + '</b> : on compte les éléments, <b>pas</b> le dernier indice (qui est ' + (items.length - 1) + ').', 'ok');
    }
    function reset() { items = START.slice(); mark = { kind: '', idx: -1 }; inName.value = 'Meknès'; inIdx.value = '1'; draw('', '', ''); }
    draw('', '', '');
  }

  /* ---------- Une boucle suivie pas à pas ---------- */
  var VILLES = ['Rabat', 'Casablanca', 'Fès'];
  var GRAPHE = [
    ['Rabat', [['Casablanca', 90], ['Fès', 200]]],
    ['Casablanca', [['Rabat', 90]]],
    ['Fès', [['Rabat', 200]]]
  ];
  function presetVilles() {
    var code = [
      'villes = [<span class="y">"Rabat"</span>, <span class="y">"Casablanca"</span>, <span class="y">"Fès"</span>]',
      '<span class="k">for</span> ville <span class="k">in</span> villes:',
      '    print(ville)',
      'print(<span class="y">"Terminé"</span>)'
    ];
    var listHtml = function (hi) { return '<span class="ls-cells">' + VILLES.map(function (v, i) { return '<span class="ls-c' + (i === hi ? ' on' : '') + '">' + esc(v) + '</span>'; }).join('') + '</span>'; };
    var S = [{ line: null, vars: [], out: [], note: 'Le programme n’a pas encore démarré. Cliquez sur « Étape suivante ».' }];
    var out = [];
    S.push({ line: 0, vars: [['villes', listHtml(-1)]], out: [], note: 'La ligne 1 range les trois villes dans une <b>liste</b> nommée <span class="mono">villes</span>.' });
    VILLES.forEach(function (v, i) {
      S.push({ line: 1, vars: [['villes', listHtml(i)], ['ville', q(v)]], out: out.slice(), note: '<b>Tour ' + (i + 1) + '</b> : la variable <span class="mono">ville</span> prend la valeur ' + q(v) + ', l’élément numéro <b>' + i + '</b> de la liste.' });
      out.push(v);
      S.push({ line: 2, vars: [['villes', listHtml(i)], ['ville', q(v)]], out: out.slice(), note: 'La ligne décalée est <b>répétée pour chaque tour</b> : <span class="mono">print</span> affiche ' + q(v) + ' dans le terminal.' });
    });
    out.push('Terminé');
    S.push({ line: 3, vars: [['villes', listHtml(-1)]], out: out.slice(), note: 'La liste est <b>épuisée</b> : la boucle s’arrête. La ligne 4 n’est pas décalée : elle s’exécute <b>une seule fois</b>, après la boucle.' });
    return { code: code, steps: S, side: null, cap: 'Le programme' };
  }
  var EMPLOI = [
    ['Lundi', ['Maths', 'Python']],
    ['Mardi', ['React']],
    ['Mercredi', ['Maths', 'Node']]
  ];
  function presetVoisins() {
    var code = [
      'emploi = {',
      '    <span class="y">"Lundi"</span>: [<span class="y">"Maths"</span>, <span class="y">"Python"</span>],',
      '    <span class="y">"Mardi"</span>: [<span class="y">"React"</span>],',
      '    <span class="y">"Mercredi"</span>: [<span class="y">"Maths"</span>, <span class="y">"Node"</span>]',
      '}',
      '<span class="k">for</span> jour <span class="k">in</span> emploi:',
      '    <span class="k">for</span> cours <span class="k">in</span> emploi[jour]:',
      '        print(jour, <span class="y">"->"</span>, cours)'
    ];
    var listHtml = function (l) { return '<span class="ls-cells">' + l.map(function (v) { return '<span class="ls-c">' + esc(v) + '</span>'; }).join('') + '</span>'; };
    var S = [{ line: null, vars: [], out: [], note: 'Le programme n’a pas encore démarré. Il va lire <b>tout l’emploi du temps</b>.' }];
    S.push({ line: [0, 1, 2, 3, 4], vars: [['emploi', '3 jours, chacun avec sa <b>liste</b> de cours']], out: [], note: '<b>Initialisation</b> : les lignes 1 à 5 créent un dictionnaire. Chaque <b>jour</b> (le nom) est associé à une <b>liste de cours</b>. Rien n’est affiché pour l’instant.' });
    var out = [];
    EMPLOI.forEach(function (g) {
      S.push({ line: 5, vars: [['jour', q(g[0])]], out: out.slice(), note: '<b>Boucle extérieure</b> : <span class="mono">jour</span> prend le nom d’une clé du dictionnaire : ' + q(g[0]) + '. Elle parcourt les <b>jours</b>.' });
      S.push({ line: 6, vars: [['jour', q(g[0])], ['emploi[jour]', listHtml(g[1])]], out: out.slice(), note: 'La boucle intérieure parcourt <span class="mono">emploi[jour]</span> : la <b>liste des cours</b> de ' + esc(g[0]) + '. Elle parcourt les <b>cours</b>.' });
      g[1].forEach(function (c, j) {
        S.push({ line: 6, vars: [['jour', q(g[0])], ['cours', q(c)]], out: out.slice(), note: '<b>Boucle intérieure</b> : cours n°' + (j + 1) + ' de ' + esc(g[0]) + ' : ' + esc(c) + '.' });
        out.push(g[0] + ' -> ' + c);
        S.push({ line: 7, vars: [['jour', q(g[0])], ['cours', q(c)]], out: out.slice(), note: 'On affiche <b>' + esc(g[0]) + ' → ' + esc(c) + '</b>.' });
      });
    });
    S.push({ line: null, vars: [], out: out.slice(), note: '<b>' + out.length + ' lignes affichées</b> : 3 jours, mais ' + out.length + ' cours en tout. La boucle extérieure a tourné <b>3 fois</b>, la boucle intérieure <b>' + out.length + ' fois</b> au total.' });
    return { code: code, steps: S, side: null, cap: 'Le programme' };
  }

  function loopStep(root, cfg) {
    root = $(root); root.classList.add('sim', 'ls');
    var P = (cfg && cfg.preset === 'voisins') ? presetVoisins() : presetVilles();
    
    var idx = 0, S = P.steps;
    var codeBox = h('div', { class: 'ls-code' });
    P.code.forEach(function (l, i) { codeBox.appendChild(h('div', { class: 'ls-ln', html: '<span class="ls-no">' + (i + 1) + '</span><span class="ls-tx">' + l + '</span>' })); });
    var left = h('div', { class: 'ls-left' }, h('div', { class: 'ls-cap' }, P.cap), codeBox);
    if (P.side) left.appendChild(h('div', { class: 'ls-side', html: P.side }));
    var varsBox = h('div', { class: 'ls-vars' }), outBox = h('pre', { class: 'ls-out' }), note = h('div', { class: 'ls-note' });
    var right = h('div', { class: 'ls-right' }, h('div', { class: 'ls-cap' }, 'Les variables'), varsBox, h('div', { class: 'ls-cap' }, 'Ce que le terminal affiche'), outBox);
    var pos = h('span', { class: 'pos' });
    root.append(h('div', { class: 'ls-grid' }, left, right), note, h('div', { class: 'ctl' },
      btn('◀ Précédent', function () { go(idx - 1); }), btn('Étape suivante ▶', function () { go(idx + 1); }, 'pri'), btn('↺ Recommencer', function () { go(0); }), pos));
    function go(i) {
      i = Math.max(0, Math.min(S.length - 1, i)); idx = i; var st = S[i], prev = S[i - 1] || { vars: [] };
      [].forEach.call(codeBox.children, function (ln, k) { ln.classList.toggle('on', Array.isArray(st.line) ? st.line.indexOf(k) >= 0 : st.line === k); });
      varsBox.innerHTML = '';
      if (!st.vars.length) varsBox.appendChild(h('div', { class: 'ls-none' }, 'Aucune variable pour l’instant.'));
      st.vars.forEach(function (v) {
        var before = prev.vars.filter(function (p) { return p[0] === v[0]; })[0];
        var changed = !before || before[1] !== v[1];
        varsBox.appendChild(h('div', { class: 'ls-var' + (changed ? ' ch' : ''), html: '<span class="ls-vn">' + v[0] + '</span><span class="ls-vv">' + v[1] + '</span>' }));
      });
      outBox.textContent = st.out.length ? st.out.join('\n') : ' ';
      note.innerHTML = '<b>Étape ' + i + ' / ' + (S.length - 1) + '</b> · ' + st.note;
      pos.textContent = '';
    }
    go(0);
  }

  window.Sim.listLab = listLab;
  window.Sim.loopStep = loopStep;
})();
