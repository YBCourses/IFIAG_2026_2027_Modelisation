/* Simulations « réseau » de la séance 1 (JavaScript sans bibliothèque), chargées après sim.js.
   Sim.packet('#id')  : le voyage d'un paquet à travers le réseau, pas à pas
   Sim.ports('#id')   : les trois portes de l'ordinateur (lancer, envoyer, porte déjà prise)
   Sim.apiTry('#id')  : appeler une route et lire la demande et la réponse
   Tout est simulé dans la page : aucun serveur n'est nécessaire. */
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
  var NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, txt) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------- Le voyage d'un paquet ---------- */
  function packet(root) {
    root = $(root); root.classList.add('sim');
    var svg = s('svg', { viewBox: '0 20 1000 400', class: 'pnet', role: 'img', 'aria-label': 'Un paquet voyage de votre ordinateur vers une machine distante à travers le réseau' });
    // liens du réseau
    var R = { r1: [350, 120], r2: [400, 320], r3: [520, 200], r4: [650, 140], r5: [620, 330] };
    [['L', 'r1'], ['L', 'r2'], ['r1', 'r3'], ['r2', 'r3'], ['r3', 'r4'], ['r3', 'r5'], ['r4', 'M'], ['r5', 'M']].forEach(function (l) {
      var a = l[0] === 'L' ? [230, 215] : R[l[0]], b = l[1] === 'M' ? [745, 215] : R[l[1]];
      svg.appendChild(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'pl' + ((l[0] === 'L' && l[1] === 'r1') || (l[0] === 'r1') || (l[0] === 'r3' && l[1] === 'r4') || l[0] === 'r4' ? ' main' : '') }));
    });
    Object.keys(R).forEach(function (k) {
      svg.appendChild(s('circle', { cx: R[k][0], cy: R[k][1], r: 24, class: 'pr' }));
      svg.appendChild(s('text', { x: R[k][0], y: R[k][1] + 7, 'text-anchor': 'middle', class: 'prt' }, '⇄'));
    });
    svg.appendChild(s('text', { x: 470, y: 408, 'text-anchor': 'middle', class: 'pcap' }, 'Le réseau : des routeurs'));
    // ordinateur de gauche
    var left = s('g', { id: '' });
    left.appendChild(s('rect', { x: 20, y: 110, width: 210, height: 210, rx: 18, class: 'pbox', 'data-b': 'left' }));
    left.appendChild(s('text', { x: 125, y: 145, 'text-anchor': 'middle', class: 'ptitle' }, 'Votre ordinateur'));
    left.appendChild(s('rect', { x: 42, y: 165, width: 166, height: 100, rx: 10, class: 'pscreen' }));
    left.appendChild(s('text', { x: 125, y: 196, 'text-anchor': 'middle', class: 'pmono' }, 'navigateur'));
    left.appendChild(s('text', { x: 125, y: 292, 'text-anchor': 'middle', class: 'pip' }, 'IP 192.168.1.5'));
    svg.appendChild(left);
    // machine de droite
    var right = s('g');
    var rbox = s('rect', { x: 745, y: 50, width: 250, height: 340, rx: 18, class: 'pbox', 'data-b': 'right' });
    right.appendChild(rbox);
    right.appendChild(s('text', { x: 870, y: 86, 'text-anchor': 'middle', class: 'ptitle' }, 'La machine'));
    right.appendChild(s('text', { x: 870, y: 110, 'text-anchor': 'middle', class: 'pip' }, 'IP 203.0.113.10'));
    var doors = {};
    [['5173', 'react', 'React', 135], ['3000', 'node', 'Node.js', 215], ['8000', 'python', 'Python', 295]].forEach(function (d) {
      var g = s('g', { class: 'pdoor t-' + d[1] });
      g.appendChild(s('rect', { x: 765, y: d[3], width: 210, height: 64, rx: 12, class: 'pdoorr' }));
      g.appendChild(s('text', { x: 785, y: d[3] + 41, class: 'pdoorn' }, d[0]));
      g.appendChild(s('text', { x: 958, y: d[3] + 39, 'text-anchor': 'end', class: 'pdoorl' }, d[2]));
      doors[d[0]] = g; right.appendChild(g);
    });
    svg.appendChild(right);
    // message et paquets
    var msg = s('g', { class: 'pmsg' });
    msg.appendChild(s('rect', { x: 0, y: 0, width: 160, height: 38, rx: 10, class: 'pk' }));
    msg.appendChild(s('text', { x: 80, y: 25, 'text-anchor': 'middle', class: 'pkt' }, 'GET /api/hello'));
    svg.appendChild(msg);
    var pks = [0, 1, 2].map(function (i) {
      var g = s('g', { class: 'ppk' });
      g.appendChild(s('rect', { x: 0, y: 0, width: 40, height: 28, rx: 6, class: 'pk' }));
      g.appendChild(s('path', { d: 'M3 4 L20 17 L37 4', class: 'pkl' }));
      svg.appendChild(g); return g;
    });
    var label = h('div', { class: 'plabel' });
    var cap = h('div', { class: 'jcap' });
    var idx = 0;
    var SY = [-20, 0, 20];
    function at(g, x, y, op, delay) { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; g.style.opacity = op; g.style.transitionDelay = (delay || 0) + 's'; }
    var STEPS = [
      { cap: 'Vous avez tapé http://203.0.113.10:3000/api/hello. L’adresse contient déjà la machine (203.0.113.10) et la porte (3000). Le navigateur prépare la demande « GET /api/hello ».',
        draw: function () { at(msg, 46, 226, 1); pks.forEach(function (g, i) { at(g, 150, 235, 0); }); }, label: 'dest' },
      { cap: 'Le message est découpé en petits paquets. Chaque paquet reçoit une étiquette : l’adresse de la machine (l’IP) et le port.',
        draw: function () { at(msg, 46, 226, 0); pks.forEach(function (g, i) { at(g, 238, 190 + i * 30, 1, i * .1); }); },
        label: 'ip' },
      { cap: 'Les paquets traversent le réseau. Chaque routeur lit l’adresse IP sur l’étiquette et les envoie un cran plus près de la machine.',
        draw: function () { pks.forEach(function (g, i) { at(g, 500 + (i === 1 ? 0 : 14), 160 + i * 34, 1, i * .1); }); }, label: 'ip' },
      { cap: 'Ils arrivent à la bonne machine : l’adresse IP a désigné la machine, comme l’adresse d’un immeuble.',
        draw: function () { pks.forEach(function (g, i) { at(g, 698, 190 + i * 30, 1, i * .1); }); }, label: 'ip', box: 'right' },
      { cap: 'Le port choisit la porte : ici 3000, donc le message est remis à Node. Les autres programmes ne voient rien passer.',
        draw: function () { pks.forEach(function (g, i) { at(g, 772 + i * 5, 231 + i * 5, 1, i * .05); }); }, label: 'ip', box: 'right', door: '3000' },
      { cap: 'La réponse repart en sens inverse. Cette fois, l’étiquette porte l’adresse de votre ordinateur.',
        draw: function () { pks.forEach(function (g, i) { at(g, 238, 190 + i * 30, 1, i * .1); }); }, label: 'back' }
    ];
    var pos = h('span', { class: 'pos' });
    root.append(h('div', { class: 'pnetw' }, svg), label, cap, h('div', { class: 'ctl' },
      btn('◀ Précédent', function () { go(idx - 1); }), btn('Étape suivante ▶', function () { go(idx + 1); }, 'pri'), btn('↺ Recommencer', function () { go(0); }), pos));
    function go(i) {
      i = Math.max(0, Math.min(STEPS.length - 1, i)); idx = i; var st = STEPS[i]; st.draw();
      [].forEach.call(svg.querySelectorAll('.pbox'), function (b) { b.classList.toggle('hot', st.box === b.getAttribute('data-b')); });
      Object.keys(doors).forEach(function (k) { doors[k].classList.toggle('hot', st.door === k); doors[k].classList.toggle('dim', !!st.door && st.door !== k); });
      cap.innerHTML = '<b>Étape ' + i + ' / ' + (STEPS.length - 1) + '</b> · ' + esc(st.cap);
      if (st.label === 'ip') label.innerHTML = '<span class="lt">Étiquette d’un paquet</span><span class="ch ip">IP 203.0.113.10</span><span class="ch pt">port 3000</span><span class="ch ct">morceau du message</span>';
      else if (st.label === 'back') label.innerHTML = '<span class="lt">Étiquette d’un paquet</span><span class="ch ip">IP 192.168.1.5</span><span class="ch pt">port de votre navigateur</span><span class="ch ct">morceau de la réponse</span>';
      else if (st.label === 'dest') label.innerHTML = '<span class="lt">Destination demandée</span><span class="ch ip">IP 203.0.113.10</span><span class="ch pt">port 3000</span><span class="ch ct">GET /api/hello</span>';
      else label.innerHTML = '<span class="lt">Pas encore de paquets</span>';
    }
    go(0);
  }

  /* ---------- Les portes de l'ordinateur ---------- */
  function ports(root) {
    root = $(root); root.classList.add('sim');
    var P = [{ n: '5173', t: 'react', nm: 'React' }, { n: '3000', t: 'node', nm: 'Node.js' }, { n: '8000', t: 'python', nm: 'Python' }];
    var on = { '5173': false, '3000': false, '8000': false };
    var doors = {}, sw = {};
    var row = h('div', { class: 'prow' });
    P.forEach(function (p) {
      var st = h('div', { class: 'pds' }, 'porte fermée');
      var b = h('button', { type: 'button', class: 'swt', onclick: function () { on[p.n] = !on[p.n]; draw(); say('<b>' + p.nm + '</b> ' + (on[p.n] ? 'démarre et écoute sur la porte ' + p.n + '.' : 'est arrêté : la porte ' + p.n + ' se ferme.'), ''); } }, 'Lancer ' + p.nm);
      var d = h('div', { class: 'pdr t-' + p.t }, h('div', { class: 'dn' }, p.n), h('div', { class: 'dl' }, p.nm), st, b);
      doors[p.n] = { el: d, st: st }; sw[p.n] = b; row.appendChild(d);
    });
    var pk = h('div', { class: 'pkdot' }, '✉');
    var comp = h('div', { class: 'pcomp' }, h('div', { class: 'pct' }, 'Votre ordinateur · localhost'), row, pk);
    var out = h('div', { class: 'pout' });
    var send = h('div', { class: 'ctl' }, h('span', { class: 'muted' }, 'Envoyer un message à la porte :'));
    P.forEach(function (p) { send.appendChild(btn(p.n, function () { deliver(p.n); }, 'sm')); });
    send.appendChild(btn('4000', function () { deliver('4000'); }, 'sm'));
    var extra = h('div', { class: 'ctl' }, btn('Lancer un 2e programme sur la porte 3000', function () {
      if (on['3000']) say('<span class="chip bad">Erreur</span> <b>Address already in use</b> : la porte 3000 est déjà prise par Node. Un seul programme par porte : arrêtez l’autre, ou choisissez une autre porte.', 'bad');
      else { on['3000'] = true; draw(); say('La porte 3000 était libre : le programme démarre. Essayez de nouveau pour voir l’erreur.', ''); }
    }, 'sm'), btn('Tout arrêter', function () { Object.keys(on).forEach(function (k) { on[k] = false; }); draw(); say('Plus aucun programme n’écoute : toutes les portes sont fermées.', ''); }, 'sm'));
    root.append(comp, send, extra, out);
    function draw() {
      P.forEach(function (p) {
        doors[p.n].el.classList.toggle('open', on[p.n]); doors[p.n].st.textContent = on[p.n] ? 'ouverte · en écoute' : 'porte fermée';
        sw[p.n].classList.toggle('on', on[p.n]); sw[p.n].textContent = (on[p.n] ? 'Arrêter ' : 'Lancer ') + p.nm;
      });
    }
    function say(html, kind) { out.className = 'pout' + (kind ? ' ' + kind : ''); out.innerHTML = html; }
    function deliver(n) {
      var p = P.filter(function (q) { return q.n === n; })[0];
      var target = doors[n] ? doors[n].el : null;
      pk.style.transition = 'none'; pk.style.opacity = 1; pk.style.left = '2%'; pk.style.top = '8px'; void pk.offsetWidth; pk.style.transition = '';
      if (target) { var cr = comp.getBoundingClientRect(), tr = target.getBoundingClientRect(), sc = cr.width / comp.offsetWidth || 1; pk.style.left = ((tr.left - cr.left) / sc + 20) + 'px'; pk.style.top = ((tr.top - cr.top) / sc + 4) + 'px'; }
      else { pk.style.left = '90%'; pk.style.top = '120px'; }
      setTimeout(function () {
        pk.style.opacity = 0;
        if (p && on[n]) { say('<span class="chip ok">Livré</span> Le message arrive à <b>' + p.nm + '</b> : il écoute sur la porte ' + n + '.', 'ok'); }
        else if (p) { say('<span class="chip bad">Refusé</span> <b>Connexion refusée</b> : personne n’écoute sur la porte ' + n + '. Le programme ' + p.nm + ' est-il démarré ?', 'bad'); }
        else { say('<span class="chip bad">Refusé</span> <b>Connexion refusée</b> : aucune porte ' + n + ' n’est utilisée sur cet ordinateur.', 'bad'); }
      }, 750);
    }
    draw(); say('Lancez des programmes avec les boutons, puis envoyez-leur un message.', '');
  }

  /* ---------- Appeler une route ---------- */
  function apiTry(root) {
    root = $(root); root.classList.add('sim');
    var ROUTES = [
      { m: 'GET', p: '/hello', port: 8000, tier: 'python' },
      { m: 'GET', p: '/health', port: 8000, tier: 'python' },
      { m: 'GET', p: '/api/hello', port: 3000, tier: 'node' },
      { m: 'GET', p: '/api/health', port: 3000, tier: 'node' },
      { m: 'GET', p: '/api/inconnue', port: 3000, tier: 'node' }
    ];
    var cur = 2, pyOn = true, sent = false;
    var list = h('div', { class: 'rlist' }), req = h('pre', { class: 'rbox rq' }), res = h('pre', { class: 'rbox rs' }), chip = h('span', { class: 'chip' });
    var chk = h('input', { type: 'checkbox', checked: 'checked', onchange: function () { pyOn = chk.checked; clear(); } });
    function time() { return new Date().toISOString().slice(0, 19); }
    function answer(r) {
      var hd = 'HTTP/1.1 ';
      if (r.p === '/hello') return { c: 200, b: { message: 'Bonjour depuis Python', tier: 'python', port: 8000, time: time() } };
      if (r.p === '/health') return { c: 200, b: { status: 'ok' } };
      if (r.p === '/api/health') return { c: 200, b: { status: 'ok', tier: 'node' } };
      if (r.p === '/api/hello') return pyOn ? { c: 200, b: { message: 'Bonjour depuis Python', tier: 'python', port: 8000, time: time(), relayedBy: 'node', nodePort: 3000 } }
        : { c: 502, b: { error: 'Le service Python ne répond pas (port 8000). Est-il démarré ?' } };
      return { c: 404, b: { error: 'Cette route n’existe pas' } };
    }
    var TXT = { 200: 'OK', 404: 'Not Found', 502: 'Bad Gateway' };
    function clear() { sent = false; req.textContent = '(rien n’a été envoyé)'; res.textContent = '(en attente d’une demande)'; chip.className = 'chip'; chip.textContent = ''; }
    function draw() {
      list.innerHTML = '';
      ROUTES.forEach(function (r, i) { list.appendChild(h('button', { type: 'button', class: 'btn rt' + (i === cur ? ' on' : ''), onclick: function () { cur = i; draw(); clear(); } },
        h('span', { class: 'rm' }, r.m), ' ' + r.p, h('small', { class: 't-' + r.tier }, TIERS_NAME[r.tier] + ' :' + r.port))); });
    }
    var TIERS_NAME = { python: 'Python', node: 'Node.js' };
    function envoyer() {
      var r = ROUTES[cur], a = answer(r);
      req.textContent = r.m + ' ' + r.p + ' HTTP/1.1\nHost: localhost:' + r.port + '\nAccept: application/json';
      res.textContent = 'HTTP/1.1 ' + a.c + ' ' + TXT[a.c] + '\nContent-Type: application/json\n\n' + JSON.stringify(a.b, null, 2);
      chip.className = 'chip ' + (a.c === 200 ? 'ok' : a.c === 404 ? 'warn' : 'bad'); chip.textContent = a.c + ' ' + TXT[a.c]; sent = true;
    }
    root.append(h('div', { class: 'two' },
      h('div', { class: 'col' }, h('h4', null, '1 · Choisissez une route'), list,
        h('label', { class: 'muted' }, chk, 'Python est allumé (porte 8000)')),
      h('div', { class: 'col' }, h('h4', null, '2 · Envoyez la demande'), btn('Envoyer ▶', envoyer, 'pri'),
        h('div', { class: 'rl' }, 'Demande'), req, h('div', { class: 'rl' }, 'Réponse ', chip), res)));
    draw(); clear();
  }

  window.Sim.packet = packet; window.Sim.ports = ports; window.Sim.apiTry = apiTry;
})();
