/* Simulations du cours (JavaScript sans bibliothèque). Chaque simulation s'accroche à un élément :
   Sim.journey('#id'), Sim.url('#id'), Sim.json('#id'), Sim.term('#id', steps), Sim.breaker('#id'),
   Sim.tests('#id'), Sim.quiz('#id', cfg). Elles n'ont besoin d'aucun serveur : tout est simulé dans la page. */
(function () {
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
  var TIERS = { react: 'React', node: 'Node.js', python: 'Python' };

  /* ---------- 1. Le voyage d'une requête (démo pas à pas, sans questions) ---------- */
  function journey(root) {
    root = $(root); root.classList.add('sim');
    var X = { react: 14, node: 50, python: 86 }, GO = 16, BACK = 70;
    var S = [
      { tok: null, on: ['react'], cap: 'Le navigateur affiche la page React. Rien ne se passe tant que personne ne clique.',
        log: { react: 'J’attends un clic.', node: 'Je dors.', python: 'Je dors.' } },
      { tok: ['node', GO, 'GET /api/hello'], on: ['react', 'node'],
        cap: 'On clique sur le bouton. React fabrique une requête « GET /api/hello » et l’envoie à Node, par la porte 3000. React ne connaît que Node.',
        log: { react: 'J’ai envoyé ma demande. J’attends.', node: 'Une demande arrive !', python: 'Je dors.' } },
      { tok: ['python', GO, 'GET /hello'], on: ['node', 'python'],
        cap: 'Node ne sait pas calculer le message. Il transmet la demande à Python, par la porte 8000.',
        log: { react: 'J’attends toujours.', node: 'Je transmets à Python.', python: 'Une demande arrive !' } },
      { tok: ['python', BACK, '{ message… }'], on: ['python'], cap: 'Python prépare sa réponse. Elle est écrite en JSON : un texte que tout le monde sait lire.',
        log: { react: 'J’attends toujours.', node: 'J’attends Python.', python: 'Je fabrique la réponse.' } },
      { tok: ['node', BACK, '{ message… }'], on: ['python', 'node'],
        cap: 'Python répond à Node, pas directement à React : une réponse suit le chemin inverse de la demande.',
        log: { react: 'J’attends toujours.', node: 'Je reçois la réponse de Python.', python: 'Terminé.' } },
      { tok: ['react', BACK, '{ message, relayedBy… }'], on: ['node', 'react'],
        cap: 'Node ajoute le champ « relayedBy » et renvoie la réponse à React, qui lui avait posé la question.',
        log: { react: 'La réponse arrive !', node: 'J’ai tout transmis.', python: 'Terminé.' } },
      { tok: null, on: ['react'], done: true, cap: 'React lit le JSON et affiche le message. Un clic a traversé trois programmes en une fraction de seconde.',
        log: { react: 'Je l’affiche à l’écran.', node: 'Au repos.', python: 'Au repos.' } }
    ];
    var idx = 0;
    var tok = h('div', { class: 'tok' });
    var lanes = h('div', { class: 'lanes' }, h('i', { class: 'lane', style: 'top:' + (GO + 22) + 'px' }), h('i', { class: 'lane', style: 'top:' + (BACK + 22) + 'px' }),
      h('span', { class: 'lane-l', style: 'top:' + (GO - 12) + 'px' }, 'demande →'), h('span', { class: 'lane-l', style: 'top:' + (BACK - 12) + 'px' }, '← réponse'));
    var boxes = {}, logs = {};
    var stage = h('div', { class: 'jr' }, lanes, tok);
    ['react', 'node', 'python'].forEach(function (k) {
      var lg = h('div', { class: 'jlog' }); logs[k] = lg;
      var inner = k === 'react' ? h('div', { class: 'mini-browser' }, h('div', { class: 'mb-btn' }, 'Appeler le serveur'), h('div', { class: 'mb-res', id: '' }, '')) : null;
      var b = h('div', { class: 'jbox t-' + k, style: 'left:' + (X[k] - 13) + '%' },
        h('b', null, TIERS[k]), h('small', null, { react: 'navigateur · :5173', node: 'Express · :3000', python: 'Flask · :8000' }[k]), inner, lg);
      boxes[k] = b; stage.appendChild(b);
    });
    var resBox = boxes.react.querySelector('.mb-res'), mbBtn = boxes.react.querySelector('.mb-btn');
    var cap = h('div', { class: 'jcap' }), pos = h('span', { class: 'pos' });
    var ctl = h('div', { class: 'ctl' }, btn('◀ Précédent', function () { render(idx - 1); }), btn('Étape suivante ▶', function () { render(idx + 1); }, 'pri'), btn('↺ Recommencer', function () { render(0); }), pos);
    root.append(stage, cap, ctl);

    function place(i) {
      var s = S[i];
      if (!s.tok) { tok.style.opacity = 0; return; }
      var left = X[s.tok[0]] + '%', top = s.tok[1] + 'px';
      if (tok.style.opacity !== '1') {
        var from = i > 0 && S[i - 1].tok ? S[i - 1].tok : null;
        tok.style.transition = 'none';
        tok.style.left = (from ? X[from[0]] : X.react) + '%'; tok.style.top = (from ? from[1] : s.tok[1]) + 'px';
        tok.textContent = s.tok[2]; tok.style.opacity = 1; void tok.offsetWidth; tok.style.transition = '';
      }
      tok.textContent = s.tok[2]; tok.style.left = left; tok.style.top = top;
    }
    function render(i) {
      i = Math.max(0, Math.min(S.length - 1, i));
      var s = S[i]; idx = i;
      ['react', 'node', 'python'].forEach(function (k) { boxes[k].classList.toggle('active', s.on.indexOf(k) >= 0); logs[k].textContent = s.log[k]; });
      resBox.textContent = s.done ? '« Bonjour depuis Python »' : ''; resBox.classList.toggle('show', !!s.done);
      mbBtn.classList.toggle('press', i === 1);
      cap.innerHTML = '<b>Étape ' + i + ' / ' + (S.length - 1) + '</b> · ' + esc(s.cap);
      place(i);
    }
    render(0);
  }

  /* ---------- 2. Anatomie d'une adresse ---------- */
  function url(root) {
    root = $(root); root.classList.add('sim');
    var URLS = [
      { u: ['http://', 'localhost', ':3000', '/api/hello'], tier: 'node', name: 'Node.js (Express)' },
      { u: ['http://', 'localhost', ':8000', '/hello'], tier: 'python', name: 'Python (Flask)' },
      { u: ['http://', 'localhost', ':5173', '/'], tier: 'react', name: 'React (la page web)' }
    ];
    var EXPL = [
      ['Le protocole : http://', '« http » (HyperText Transfer Protocol) est la langue du web : un client demande, un serveur répond. Les trois signes « :// » séparent la langue du reste de l’adresse. Vous verrez aussi « https » : la même langue, chiffrée.'],
      ['L’hôte', 'Quelle machine on appelle. « localhost » signifie : cet ordinateur-ci, le vôtre.'],
      ['Le port', 'Quelle porte de la machine. Chaque programme écoute sur sa propre porte. Sans porte, on ne sait pas à qui parler.'],
      ['Le chemin', 'Quelle demande précise. C’est le nom de la « page » ou de la question posée au programme.']
    ];
    var cur = 0, part = 0;
    var bar = h('div', { class: 'urlbar' }), ex = h('div', { class: 'uexp' }), bld = h('div', { class: 'bld' });
    var sel = h('div', { class: 'ctl' });
    URLS.forEach(function (u, i) { sel.appendChild(btn(u.u.join(''), function () { cur = i; draw(); }, i === 0 ? 'on' : '')); });
    root.append(sel, bar, ex, bld);
    function draw() {
      [].forEach.call(sel.children, function (b, i) { b.classList.toggle('on', i === cur); });
      var U = URLS[cur]; bar.innerHTML = '';
      U.u.forEach(function (t, i) { bar.appendChild(h('button', { type: 'button', class: 'up p' + i + (i === part ? ' on' : ''), onclick: function () { part = i; draw(); } }, t)); });
      ex.innerHTML = '<b>' + EXPL[part][0] + '.</b> ' + EXPL[part][1];
      bld.innerHTML = '';
      [['5173', 'react'], ['3000', 'node'], ['8000', 'python']].forEach(function (p) {
        var hot = ':' + p[0] === U.u[2];
        bld.appendChild(h('div', { class: 'door t-' + p[1] + (hot ? ' hot' : '') }, h('div', { class: 'dn' }, p[0]), h('div', { class: 'dl' }, TIERS[p[1]])));
      });
      bld.appendChild(h('div', { class: 'bl' }, 'Votre ordinateur : trois portes, trois programmes. Cette adresse frappe à la porte de ' + U.name + '.'));
    }
    draw();
  }

  /* ---------- 3. Lire et écrire du JSON ---------- */
  function json(root) {
    root = $(root); root.classList.add('sim');
    var EX = [
      { nom: 'Un objet', txt: '{\n  "message": "Bonjour depuis Python",\n  "port": 8000,\n  "ok": true\n}' },
      { nom: 'Un tableau', txt: '[\n  "Tanger",\n  "Rabat",\n  "Casablanca"\n]' },
      { nom: 'Une fiche d’étudiant', txt: '{\n  "nom": "Amina",\n  "age": 20,\n  "notes": [14, 16, 12],\n  "adresse": { "ville": "Rabat" }\n}' }
    ];
    var HELP = {
      key: 'Le nom de l’information (la clé). Toujours entre guillemets doubles.',
      str: 'Une valeur texte : toujours entre guillemets doubles.',
      num: 'Une valeur numérique : pas de guillemets.',
      bool: 'Un booléen : vrai ou faux. En minuscules, sans guillemets.',
      nul: 'La valeur « vide » : rien. En minuscules, sans guillemets.',
      '{': 'Ouvre un objet : un paquet de paires nom / valeur.',
      '}': 'Ferme l’objet.',
      '[': 'Ouvre un tableau : une liste de valeurs, dans l’ordre.',
      ']': 'Ferme le tableau.',
      ',': 'Sépare deux éléments. Jamais de virgule après le dernier.'
    };
    var cur = 0;
    var view = h('div', { class: 'jsonv' }), ex = h('div', { class: 'uexp' }, 'Cliquez sur un morceau pour comprendre son rôle.');
    function tokenize(txt) {
      view.innerHTML = '';
      var re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|\b(true|false|null)\b|([{}\[\],])/g, last = 0, m;
      function tk(label, kind, cls) {
        view.appendChild(h('button', { type: 'button', class: 'jt ' + cls, onclick: function () {
          [].forEach.call(view.querySelectorAll('.jt'), function (b) { b.classList.remove('on'); }); this.classList.add('on');
          ex.innerHTML = '<b>' + esc(label) + '</b> · ' + HELP[kind]; } }, label));
      }
      while ((m = re.exec(txt))) {
        if (m.index > last) view.appendChild(document.createTextNode(txt.slice(last, m.index)));
        if (m[1] !== undefined) { if (m[2]) { tk(m[1], 'key', 'key'); view.appendChild(document.createTextNode(m[2])); } else tk(m[1], 'str', 'str'); }
        else if (m[3] !== undefined) tk(m[3], 'num', 'num');
        else if (m[4] !== undefined) tk(m[4], m[4] === 'null' ? 'nul' : 'bool', 'num');
        else tk(m[5], m[5], 'br');
        last = re.lastIndex;
      }
      if (last < txt.length) view.appendChild(document.createTextNode(txt.slice(last)));
    }
    var ta = h('textarea', { class: 'jedit', spellcheck: 'false', rows: 6 }), st = h('div', { class: 'jstat' });
    function check() {
      try {
        var o = JSON.parse(ta.value), n = Array.isArray(o) ? o.length + ' élément(s)' : Object.keys(o).length + ' information(s) : ' + Object.keys(o).join(', ');
        st.className = 'jstat ok'; st.textContent = '✔ JSON valide · ' + n;
      } catch (e) { st.className = 'jstat bad'; st.textContent = '✘ JSON invalide : ' + e.message; }
    }
    var pick = h('div', { class: 'ctl' });
    function load(i) {
      cur = i; ta.value = EX[i].txt; tokenize(EX[i].txt); check();
      [].forEach.call(pick.children, function (b, k) { b.classList.toggle('on', k === i); });
      ex.textContent = 'Cliquez sur un morceau pour comprendre son rôle.';
    }
    EX.forEach(function (e, i) { pick.appendChild(btn(e.nom, function () { load(i); }, 'sm')); });
    ta.addEventListener('input', check);
    var left = h('div', { class: 'col' }, h('h4', null, 'Lire'), pick, view, ex);
    var right = h('div', { class: 'col' }, h('h4', null, 'Écrire : cassez-le exprès'), ta, st,
      h('div', { class: 'ctl' },
        btn('Retirer un guillemet', function () { var v = ta.value, n = v.replace(/"(\w+)":/, '"$1:'); ta.value = n !== v ? n : v.replace('"', ''); check(); }, 'sm'),
        btn('Mettre des apostrophes', function () { ta.value = ta.value.replace(/"([^"]+)"/, '\'$1\''); check(); }, 'sm'),
        btn('Virgule en trop', function () { ta.value = ta.value.replace(/(\s*)([}\]])\s*$/, ',$1$2'); check(); }, 'sm'),
        btn('Réparer', function () { ta.value = EX[cur].txt; check(); }, 'sm')));
    root.appendChild(h('div', { class: 'two' }, left, right));
    load(0);
  }

  /* ---------- 4. Terminal rejoué pas à pas ---------- */
  function term(root, steps) {
    root = $(root); root.classList.add('sim');
    var scr = h('pre', { class: 'termscr' }), i = 0, busy = false, pos = h('span', { class: 'pos' });
    var ctl = h('div', { class: 'ctl' }, btn('Commande suivante ▶', next, 'pri'), btn('↺ Recommencer', reset), pos);
    root.append(scr, ctl);
    function prompt(p) { return '<span class="pr">' + esc(p) + '</span> '; }
    function reset() { i = 0; scr.innerHTML = ''; busy = false; update(); }
    function update() { pos.textContent = i + ' / ' + steps.length + ' commandes'; }
    function next() {
      if (busy || i >= steps.length) return; busy = true;
      var s = steps[i], line = h('div', { html: prompt(s.p || 'PS C:\\cours>') }), txt = h('span', { class: 'cmd' }); line.appendChild(txt); scr.appendChild(line);
      var k = 0, t = setInterval(function () {
        txt.textContent = s.cmd.slice(0, ++k);
        if (k >= s.cmd.length) { clearInterval(t); setTimeout(function () {
          if (s.out) scr.appendChild(h('div', { class: 'out' + (s.bad ? ' bad' : ''), html: esc(s.out) }));
          if (s.note) scr.appendChild(h('div', { class: 'tnote', html: '↳ ' + esc(s.note) }));
          scr.scrollTop = scr.scrollHeight; i++; busy = false; update();
        }, 260); }
      }, 38);
    }
    update();
  }

  /* ---------- 5. Casser pour comprendre ---------- */
  function breaker(root) {
    root = $(root); root.classList.add('sim');
    var on = { node: true, python: true };
    var sw = {}, boxes = {};
    var row = h('div', { class: 'brow' });
    ['react', 'node', 'python'].forEach(function (k, n) {
      if (n) row.appendChild(h('div', { class: 'barr' }, '→'));
      var b = h('div', { class: 'bbox t-' + k }, h('b', null, TIERS[k]));
      if (k !== 'react') {
        var s = h('button', { type: 'button', class: 'swt on', onclick: function () { on[k] = !on[k]; s.classList.toggle('on', on[k]); s.textContent = on[k] ? 'Allumé' : 'Éteint'; clear(); } }, 'Allumé');
        sw[k] = s; b.appendChild(s);
      } else b.appendChild(h('small', null, 'toujours là'));
      boxes[k] = b; row.appendChild(b);
    });
    var out = h('div', { class: 'bout' });
    var go = btn('Cliquer sur « Appeler le serveur »', click, 'pri');
    root.append(row, h('div', { class: 'ctl' }, go), out);
    function clear() { out.innerHTML = '<span class="muted">Allumez ou éteignez des étages, puis cliquez.</span>'; Object.keys(boxes).forEach(function (k) { boxes[k].classList.remove('bad', 'ok'); }); }
    function click() {
      Object.keys(boxes).forEach(function (k) { boxes[k].classList.remove('bad', 'ok'); });
      if (!on.node) {
        boxes.node.classList.add('bad');
        out.innerHTML = '<div class="chip bad">Aucune réponse</div><div class="msg1">React affiche : <b>« Impossible de joindre le serveur Node (port 3000). Est-il démarré ? »</b></div><div class="why">Le message vient de React : personne n’a répondu à sa demande. Il faut chercher du côté de <b>Node</b> (porte 3000).</div>';
      } else if (!on.python) {
        boxes.python.classList.add('bad'); boxes.node.classList.add('ok');
        out.innerHTML = '<div class="chip bad">502</div><div class="msg1">React affiche : <b>« Le service Python ne répond pas (port 8000). Est-il démarré ? »</b></div><div class="why">Ce message vient de <b>Node</b> : il fonctionne, mais l’étage derrière lui est tombé. Il faut chercher du côté de <b>Python</b> (porte 8000).</div>';
      } else {
        Object.keys(boxes).forEach(function (k) { boxes[k].classList.add('ok'); });
        out.innerHTML = '<div class="chip ok">200</div><div class="msg1">React affiche : <b>« Bonjour depuis Python »</b></div><div class="why">Les trois étages répondent. Le code <b>200</b> signifie « tout s’est bien passé ».</div>';
      }
    }
    clear();
  }

  /* ---------- 6. Les tests au vert et au rouge ---------- */
  function tests(root) {
    root = $(root); root.classList.add('sim');
    var bug = false;
    var code = h('pre', { class: 'code free tcode' });
    var res = h('div', { class: 'tres' });
    var chk = h('input', { type: 'checkbox', onchange: function () { bug = chk.checked; draw(); res.innerHTML = '<span class="muted">Le code a changé : relancez les tests.</span>'; } });
    function draw() {
      code.innerHTML = '<span class="cm"># app.py (Python)</span>\n<span class="k">def</span> hello():\n    <span class="k">return</span> {\n        <span class="y">"message"</span>: ' + (bug ? '<span class="y" style="background:rgba(242,122,34,.35)">"Salut"</span>' : '<span class="y">"Bonjour depuis Python"</span>') + ',\n        <span class="y">"tier"</span>: <span class="y">"python"</span>,\n    }';
    }
    var TS = [
      ['test_hello_a_un_message', function () { return true; }],
      ['test_hello_dit_bonjour', function () { return !bug; }, 'attendu : « Bonjour depuis Python »   obtenu : « Salut »'],
      ['test_hello_indique_l_etage', function () { return true; }],
      ['test_health_repond_ok', function () { return true; }]
    ];
    function run() {
      res.innerHTML = ''; var fail = 0, k = 0;
      (function step() {
        if (k >= TS.length) { res.appendChild(h('div', { class: 'tsum ' + (fail ? 'bad' : 'ok') }, fail ? '1 test échoué, 3 réussis' : '4 tests réussis')); return; }
        var t = TS[k++], ok = t[1]();
        if (!ok) fail++;
        var line = h('div', { class: 'tline ' + (ok ? 'ok' : 'bad') }, h('span', null, ok ? '✔' : '✘'), ' ', t[0]);
        res.appendChild(line);
        if (!ok) res.appendChild(h('div', { class: 'tdet' }, t[2]));
        setTimeout(step, 420);
      })();
    }
    draw(); res.innerHTML = '<span class="muted">Cliquez sur « Lancer les tests ».</span>';
    root.append(h('div', { class: 'two' }, h('div', { class: 'col' }, code, h('label', null, chk, 'Introduire une erreur dans le code')), h('div', { class: 'col' }, btn('▶ Lancer les tests', run, 'pri'), res)));
  }

  /* ---------- 7. Question à choix unique ---------- */
  function quiz(root, cfg) {
    root = $(root); root.classList.add('sim', 'quiz');
    var q = h('div', { class: 'qq' }, cfg.q), opts = h('div', { class: 'qo' }), fb = h('div', { class: 'qfb' }), done = false;
    cfg.opts.forEach(function (o, i) {
      opts.appendChild(h('button', { type: 'button', class: 'btn qopt2', onclick: function () {
        if (done) return;
        if (i === cfg.ans) { done = true; this.classList.add('okb'); fb.className = 'qfb ok'; fb.textContent = '✔ ' + cfg.why; }
        else { this.classList.add('badb'); this.disabled = true; fb.className = 'qfb bad'; fb.textContent = '✘ Pas tout à fait. Essayez une autre réponse.'; }
      } }, o));
    });
    root.append(q, opts, fb);
  }

  window.Sim = { journey: journey, url: url, json: json, term: term, breaker: breaker, tests: tests, quiz: quiz };
})();
