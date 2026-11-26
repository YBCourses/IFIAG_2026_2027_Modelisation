/* Initialisation des simulations de la deuxième moitié de la séance 1 (chapitres 3 à 8). */
(function () {
  if (!window.Sim) return;
  function jsonText(o) {
    return esc(JSON.stringify(o, null, 2)).replace(/("[^"]*")(:)?|(\b\d+\b)/g, function (m, str, colon, num) {
      if (str) return colon ? '<span class="jk">' + str + '</span>:' : '<span class="js">' + str + '</span>';
      return '<span class="jn">' + num + '</span>';
    });
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function isNum(s) { return /^\s*\d+\s*$/.test(s); }

  /* ---- Terminal rejoué ---- */
  Sim.term('#c-term', [
    { p: 'PS C:\\Users\\vous>', cmd: 'cd Documents', out: '', note: 'cd = entrer dans un dossier' },
    { p: 'PS C:\\Users\\vous\\Documents>', cmd: 'dir', out: 'd----   seance1\n-a---   notes.txt', note: 'dir = lister le contenu du dossier (ls sur Mac et Linux)' },
    { p: 'PS C:\\Users\\vous\\Documents>', cmd: 'python --version', out: 'Python 3.12.1', note: 'si un numéro de version s’affiche, l’outil est installé' },
    { p: 'PS C:\\Users\\vous\\Documents>', cmd: 'node --version', out: 'v22.11.0', note: 'même vérification pour Node.js' },
    { p: 'PS C:\\Users\\vous\\Documents>', cmd: 'python --versoin', out: 'unknown option --versoin', bad: true, note: 'une faute de frappe donne une erreur : elle dit ce qui ne va pas' }
  ]);

  /* ---- Python : changer le message et la porte ---- */
  Sim.codeLab('#c-lab-py', {
    tier: 'python', file: 'app.py', resultCap: 'Ce que Python répond',
    hint: 'Cliquez dans une zone orange et changez la valeur.',
    code: '<span class="k">@app.get</span>(<span class="y">"/hello"</span>)\n<span class="k">def</span> hello():\n    reponse = {\n        <span class="y">"message"</span>: <span class="y">"</span>{{message}}<span class="y">"</span>,\n        <span class="y">"tier"</span>: <span class="y">"python"</span>,\n    }\n    <span class="k">return</span> jsonify(reponse)\n\n<span class="k">if</span> __name__ == <span class="y">"__main__"</span>:\n    app.run(port={{port}})',
    fields: { message: { value: 'Bonjour depuis Python', label: 'message' }, port: { value: '8000', label: 'port' } },
    render: function (v) {
      if (!isNum(v.port)) return { bar: 'python app.py', kind: 'err', status: 'bad', text: 'SyntaxError: invalid syntax\n\nLe port doit être un nombre, sans guillemets ni lettres.', note: 'Un port est un <b>nombre</b>. Remettez 8000.', noteKind: 'bad' };
      var port = parseInt(v.port, 10);
      var reponse = { message: v.message, tier: 'python' };
      if (port !== 8000) {
        return { bar: 'http://localhost:' + port + '/hello', status: '', html: jsonText(reponse), note: '⚠️ Python répond bien sur la porte <b>' + port + '</b>. Mais Node et React appellent toujours la porte <b>8000</b> : <b>personne ne répondra</b> à leurs demandes.', noteKind: 'warn' };
      }
      return { bar: 'http://localhost:8000/hello', status: 'ok', html: jsonText(reponse), note: v.message !== 'Bonjour depuis Python' ? '✅ Le message du dictionnaire est devenu le champ <b>message</b> du JSON. N’oubliez pas : relancez Python pour voir le changement.' : '', noteKind: v.message !== 'Bonjour depuis Python' ? 'good' : '' };
    }
  });

  /* ---- Python : les trois erreurs de débutant ---- */
  Sim.errLab('#c-err-py', {
    tier: 'python', file: 'app.py',
    cases: [
      {
        label: 'Indentation oubliée',
        broken: '<span class="k">def</span> hello():\n<span class="bad"><span class="k">return</span> <span class="y">"Bonjour"</span></span>',
        fixed: '<span class="k">def</span> hello():\n    <span class="k">return</span> <span class="y">"Bonjour"</span>',
        error: '  File "app.py", line 2\n    return "Bonjour"\n    ^\nIndentationError: expected an indented block',
        ok: ' * Running on http://127.0.0.1:8000',
        why: '<b>IndentationError</b> : la ligne 2 doit être décalée de 4 espaces pour appartenir à la fonction. Le message donne la <b>ligne</b> (2).',
        fixWhy: 'Les 4 espaces placent <span class="mono">return</span> à l’intérieur de la fonction.'
      },
      {
        label: 'Guillemet oublié',
        broken: '<span class="k">def</span> hello():\n    <span class="k">return</span> <span class="bad"><span class="y">"Bonjour</span></span>',
        fixed: '<span class="k">def</span> hello():\n    <span class="k">return</span> <span class="y">"Bonjour"</span>',
        error: '  File "app.py", line 2\n    return "Bonjour\n           ^\nSyntaxError: unterminated string literal',
        ok: ' * Running on http://127.0.0.1:8000',
        why: '<b>SyntaxError : unterminated string</b> : un texte ouvert avec <span class="mono">"</span> doit se refermer avec <span class="mono">"</span>. Le petit signe <span class="mono">^</span> montre l’endroit.',
        fixWhy: 'Le texte est maintenant fermé par un second guillemet.'
      },
      {
        label: 'Deux-points oubliés',
        broken: '<span class="k">def</span> hello()<span class="bad"></span>\n    <span class="k">return</span> <span class="y">"Bonjour"</span>',
        fixed: '<span class="k">def</span> hello()<span class="bad">:</span>\n    <span class="k">return</span> <span class="y">"Bonjour"</span>',
        error: '  File "app.py", line 1\n    def hello()\n               ^\nSyntaxError: expected \':\'',
        ok: ' * Running on http://127.0.0.1:8000',
        why: '<b>SyntaxError : expected \':\'</b> : une ligne <span class="mono">def</span> se termine toujours par deux-points.',
        fixWhy: 'Le deux-points annonce que le bloc indenté qui suit appartient à la fonction.'
      }
    ]
  });

  /* ---- Node : changer relayedBy et le port de Python ---- */
  Sim.codeLab('#c-lab-node', {
    tier: 'node', small: true, file: 'server.js', resultCap: 'Ce que Node répond à React',
    hint: 'Cliquez dans une zone orange et changez la valeur.',
    code: '<span class="k">const</span> PYTHON_URL = <span class="y">\'http://127.0.0.1:</span>{{pyport}}<span class="y">\'</span>;\n\napp.get(<span class="y">\'/api/hello\'</span>, <span class="k">async</span> (req, res) =&gt; {\n  <span class="k">const</span> reponse = <span class="k">await</span> fetch(PYTHON_URL + <span class="y">\'/hello\'</span>);\n  <span class="k">const</span> donnees = <span class="k">await</span> reponse.json();\n  res.json({ ...donnees, relayedBy: <span class="y">\'</span>{{who}}<span class="y">\'</span> });\n});',
    fields: { pyport: { value: '8000', label: 'port de Python' }, who: { value: 'node', label: 'relayedBy' } },
    render: function (v) {
      var port = v.pyport.trim();
      if (port !== '8000') {
        return { bar: 'http://localhost:3000/api/hello · 502', status: 'bad', html: jsonText({ error: 'Le service Python ne répond pas (port 8000). Est-il démarré ?' }), note: '❌ Node a frappé à la porte <b>' + esc(port || '?') + '</b> : <b>personne ne répond</b>, car Python écoute sur <b>8000</b>. Le <span class="mono">catch</span> renvoie donc un code <b>502</b>.', noteKind: 'bad' };
      }
      var o = { message: 'Bonjour depuis Python', tier: 'python', port: 8000, relayedBy: v.who };
      return { bar: 'http://localhost:3000/api/hello · 200', status: 'ok', html: jsonText(o), note: v.who !== 'node' ? '✅ Les champs de Python sont recopiés (<span class="mono">...donnees</span>), puis Node ajoute <b>relayedBy</b> avec votre valeur. Relancez Node pour voir le changement.' : '', noteKind: v.who !== 'node' ? 'good' : '' };
    }
  });

  /* ---- React : l'écran suit le code ---- */
  Sim.codeLab('#c-lab-react', {
    tier: 'react', small: true, file: 'App.jsx', resultCap: 'L’écran dans le navigateur',
    hint: 'Changez le titre ou le bouton, puis cliquez sur le bouton à droite.',
    code: '<span class="k">return</span> (\n  &lt;main&gt;\n    &lt;h1&gt;{{titre}}&lt;/h1&gt;\n    &lt;button onClick={appeler}&gt;\n      {{bouton}}\n    &lt;/button&gt;\n    {reponse &amp;&amp; &lt;p&gt;Réponse reçue&lt;/p&gt;}\n  &lt;/main&gt;\n);',
    fields: { titre: { value: 'Une application, trois programmes', label: 'titre' }, bouton: { value: 'Appeler le serveur', label: 'bouton' } },
    render: function (v, S, redraw) {
      var msg = S.clicked ? '<p class="pmsg"><b>Réponse reçue : Bonjour depuis Python</b></p>' : '';
      return {
        bar: 'localhost:5173', kind: 'page', status: '',
        html: '<h3>' + esc(v.titre) + '</h3><button type="button" class="pbtn">' + esc(v.bouton || ' ') + '</button>' + msg,
        after: function (body) { var b = body.querySelector('.pbtn'); if (b) b.onclick = function () { S.clicked = !S.clicked; redraw(); }; },
        note: (v.titre !== 'Une application, trois programmes' || v.bouton !== 'Appeler le serveur') ? '✅ L’écran a changé <b>sans rien relancer</b> : Vite surveille le fichier et rafraîchit la page.' : (S.clicked ? 'Le clic a rempli la mémoire (<span class="mono">reponse</span>) : le paragraphe apparaît.' : ''),
        noteKind: (v.titre !== 'Une application, trois programmes' || v.bouton !== 'Appeler le serveur' || S.clicked) ? 'good' : ''
      };
    }
  });

  /* ---- React : useState ---- */
  Sim.stateDemo('#c-state');

  /* ---- Questions du bilan ---- */
  Sim.quiz('#c-q1', { q: 'Dans quel fichier se trouve le message « Bonjour depuis Python » ?', opts: ['App.jsx', 'server.js', 'app.py', 'vite.config.js'], ans: 2, why: 'Le message est dans le dictionnaire de la route /hello, dans app.py : c’est Python qui le fabrique.' });
  Sim.quiz('#c-q2', { q: 'Que veut dire « await fetch(…) » ?', opts: ['Lancer Python', 'Poser une question à un autre programme et attendre sa réponse', 'Écrire dans un fichier', 'Arrêter le serveur'], ans: 1, why: 'fetch pose la question, await attend la réponse avant de continuer.' });
  Sim.quiz('#c-q3', { q: 'Vous modifiez app.py et enregistrez. Que faut-il faire pour voir le changement ?', opts: ['Rien, c’est automatique', 'Ctrl + C, puis relancer python app.py', 'Réinstaller Python', 'Relancer seulement React'], ans: 1, why: 'Python lit le fichier une seule fois, au démarrage : il faut le relancer. Seul React se met à jour tout seul.' });
})();
