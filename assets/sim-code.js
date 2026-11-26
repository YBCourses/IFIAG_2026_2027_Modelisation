/* Simulations « code ↔ résultat » de la séance 1 (Python, Node.js, React).
   Sim.codeLab('#id', cfg)   : un code avec des valeurs modifiables, et le résultat en direct à droite.
   Sim.errLab('#id', cfg)    : un code cassé, l'erreur affichée, puis la réparation.
   Sim.stateDemo('#id')      : le trajet clic → mémoire → écran redessiné (useState).
   Elles s'ajoutent à l'objet Sim défini dans sim.js. Aucun serveur n'est nécessaire. */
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

  /* ---------- Code modifiable à gauche, résultat à droite ---------- */
  function codeLab(root, cfg) {
    root = $(root); root.classList.add('sim', 'clab');
    var vals = {}, S = {};
    Object.keys(cfg.fields).forEach(function (k) { vals[k] = cfg.fields[k].value; });
    var pre = h('pre', { class: 'cl-code ' + (cfg.small ? 'cl-sm ' : '') + (cfg.tier ? 't-' + cfg.tier : '') });
    pre.innerHTML = cfg.code.replace(/\{\{(\w+)\}\}/g, '<span class="cl-slot" data-f="$1"></span>');
    var inputs = {};
    [].forEach.call(pre.querySelectorAll('.cl-slot'), function (slot) {
      var k = slot.getAttribute('data-f'), f = cfg.fields[k];
      var inp = h('input', { class: 'cl-in', type: 'text', spellcheck: 'false', autocomplete: 'off', 'aria-label': f.label || k, value: f.value });
      function size() { inp.style.width = Math.max(3, inp.value.length + 1) + 'ch'; }
      inp.addEventListener('input', function () { vals[k] = inp.value; size(); draw(); });
      size(); inputs[k] = inp; slot.parentNode.replaceChild(inp, slot);
    });
    var bar = h('div', { class: 'cl-bar' }), body = h('div', { class: 'cl-body' }), note = h('div', { class: 'cl-note' });
    var res = h('div', { class: 'cl-res' }, bar, body);
    var ctl = h('div', { class: 'ctl' }, btn('↺ Rétablir', function () {
      Object.keys(cfg.fields).forEach(function (k) { vals[k] = cfg.fields[k].value; inputs[k].value = vals[k]; inputs[k].style.width = Math.max(3, vals[k].length + 1) + 'ch'; });
      S = {}; draw();
    }, 'sm'), h('span', { class: 'cl-hint' }, cfg.hint || 'Cliquez dans une zone orange et changez la valeur.'));
    root.append(h('div', { class: 'cl-grid' }, h('div', { class: 'cl-left' }, h('div', { class: 'cl-cap' }, cfg.file || ''), pre), h('div', { class: 'cl-right' }, h('div', { class: 'cl-cap' }, cfg.resultCap || 'Résultat'), res)), note, ctl);
    function draw() {
      var r = cfg.render(vals, S, draw);
      bar.textContent = r.bar || ''; bar.className = 'cl-bar ' + (r.status || '');
      body.className = 'cl-body ' + (r.kind || 'json') + ' ' + (r.status || '');
      if (r.html != null) body.innerHTML = r.html; else body.textContent = r.text;
      if (r.after) r.after(body);
      Object.keys(inputs).forEach(function (k) { inputs[k].classList.toggle('chg', vals[k] !== cfg.fields[k].value); });
      note.innerHTML = r.note ? r.note : '<span class="muted">Changez une valeur : le résultat se met à jour tout de suite.</span>';
      note.className = 'cl-note' + (r.noteKind ? ' ' + r.noteKind : '');
    }
    draw();
  }

  /* ---------- Un code cassé, son erreur, sa réparation ---------- */
  function errLab(root, cfg) {
    root = $(root); root.classList.add('sim', 'clab');
    var cur = 0, fixed = false;
    var sel = h('div', { class: 'ctl' });
    var code = h('pre', { class: 'cl-code ' + (cfg.tier ? 't-' + cfg.tier : '') }), term = h('pre', { class: 'cl-term' }), why = h('div', { class: 'cl-note' });
    cfg.cases.forEach(function (c, i) { sel.appendChild(btn(c.label, function () { cur = i; fixed = false; draw(); }, i === 0 ? 'on' : '')); });
    var act = btn('▶ Lancer le programme', function () { fixed = false; draw(true); }, 'pri');
    var fix = btn('🔧 Réparer', function () { fixed = true; draw(true); });
    root.append(sel, h('div', { class: 'cl-grid' }, h('div', { class: 'cl-left' }, h('div', { class: 'cl-cap' }, cfg.file || ''), code), h('div', { class: 'cl-right' }, h('div', { class: 'cl-cap' }, 'Terminal'), term)), why, h('div', { class: 'ctl' }, act, fix));
    function draw(ran) {
      var c = cfg.cases[cur];
      [].forEach.call(sel.children, function (b, i) { b.classList.toggle('on', i === cur); });
      code.innerHTML = fixed ? c.fixed : c.broken;
      if (!ran) { term.className = 'cl-term'; term.textContent = 'Cliquez sur « Lancer le programme ».'; why.innerHTML = ''; return; }
      if (fixed) { term.className = 'cl-term good'; term.textContent = c.ok; why.innerHTML = c.fixWhy || ''; }
      else { term.className = 'cl-term bad'; term.textContent = c.error; why.innerHTML = c.why || ''; }
    }
    draw(false);
  }

  /* ---------- useState : clic → mémoire → écran redessiné ---------- */
  function stateDemo(root) {
    root = $(root); root.classList.add('sim', 'clab');
    var redraws = 1, busy = false, memory = null;
    var steps = [
      ['Clic', 'Vous cliquez sur le bouton : React appelle la fonction appeler().'],
      ['Mémoire', 'appeler() reçoit la réponse et la range dans la mémoire avec setReponse(…).'],
      ['Écran', 'La mémoire a changé : React redessine l’écran avec la nouvelle valeur.']
    ];
    var memBox = h('div', { class: 'sd-mem' }), screen = h('div', { class: 'sd-screen' }), cnt = h('div', { class: 'sd-cnt' }), seq = h('ol', { class: 'sd-seq' });
    steps.forEach(function (s) { seq.appendChild(h('li', null, h('b', null, s[0] + ' · '), s[1])); });
    var bt = h('button', { class: 'sd-btn', type: 'button', onclick: click }, 'Appeler le serveur');
    var line = h('pre', { class: 'cl-code t-react sd-line' });
    line.innerHTML = '<span class="k">const</span> [reponse, setReponse] = <span class="k">useState</span>(<span class="y">null</span>);';
    var win = h('div', { class: 'sd-win' }, h('div', { class: 'sd-url' }, 'localhost:5173'), h('div', { class: 'sd-page' }, h('h3', null, 'Une application, trois programmes'), bt, screen));
    var ctl = h('div', { class: 'ctl' }, btn('↺ Recommencer', reset, 'sm'), cnt);
    root.append(h('div', { class: 'cl-grid' }, h('div', { class: 'cl-left' }, h('div', { class: 'cl-cap' }, 'La mémoire du composant'), line, memBox, seq), h('div', { class: 'cl-right' }, h('div', { class: 'cl-cap' }, 'L’écran dans le navigateur'), win)), ctl);
    function paint() {
      memBox.innerHTML = 'reponse = <b>' + (memory ? '{ message: "Bonjour depuis Python", … }' : 'null') + '</b>';
      memBox.classList.toggle('full', !!memory);
      screen.innerHTML = memory ? '<p><b>Réponse reçue : Bonjour depuis Python</b></p>' : '<p class="muted">Rien à afficher pour l’instant.</p>';
      cnt.textContent = 'L’écran a été dessiné ' + redraws + ' fois.';
    }
    function mark(i) { [].forEach.call(seq.children, function (li, k) { li.classList.toggle('on', k === i); }); }
    function click() {
      if (busy || memory) return; busy = true; mark(0);
      setTimeout(function () { mark(1); memory = true; memBox.classList.add('flash'); memBox.innerHTML = 'reponse = <b>{ message: "Bonjour depuis Python", … }</b>'; }, 700);
      setTimeout(function () { mark(2); redraws++; paint(); screen.classList.add('flash'); setTimeout(function () { screen.classList.remove('flash'); memBox.classList.remove('flash'); }, 700); busy = false; }, 1500);
    }
    function reset() { memory = null; redraws = 1; busy = false; mark(-1); paint(); }
    reset();
  }

  window.Sim.codeLab = codeLab;
  window.Sim.errLab = errLab;
  window.Sim.stateDemo = stateDemo;
})();
