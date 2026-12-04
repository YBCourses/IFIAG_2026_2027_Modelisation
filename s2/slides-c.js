/* Initialisation des simulations de la séance 2 : chapitres 2 (Python), 4 (le graphe en JSON) et bilan. */
(function () {
  if (!window.Sim) return;
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ---- Chapitre 2 : listes et boucles ---- */
  Sim.listLab('#c-list');
  Sim.loopStep('#c-loop', { preset: 'villes' });
  Sim.loopStep('#c-loop2', { preset: 'voisins' });

  /* ---- La condition if : changer le degré ---- */
  Sim.codeLab('#c-lab-if', {
    tier: 'python', file: 'exemple.py', resultCap: 'Ce que le terminal affiche',
    hint: 'Cliquez dans la zone orange et changez le nombre.',
    code: 'degre = {{degre}}\n<span class="k">if</span> degre &gt; <span class="y">1</span>:\n    print(<span class="y">"Carrefour"</span>)\n<span class="k">else</span>:\n    print(<span class="y">"Impasse"</span>)',
    fields: { degre: { value: '2', label: 'degré de la ville' } },
    render: function (v) {
      var raw = v.degre.trim();
      if (!/^-?\d+$/.test(raw)) {
        return { bar: 'python exemple.py', kind: 'err', status: 'bad', text: 'NameError: name \'' + raw + '\' is not defined\n\nLe degré doit être un nombre entier, sans guillemets.', note: 'Un nombre s’écrit <b>tel quel</b> : 0, 1, 2… Remettez 2.', noteKind: 'bad' };
      }
      var n = parseInt(raw, 10), vrai = n > 1;
      return {
        bar: 'python exemple.py', status: 'ok', kind: 'json', text: vrai ? 'Carrefour' : 'Impasse',
        note: 'La condition <span class="mono">' + n + ' &gt; 1</span> est <b>' + (vrai ? 'vraie' : 'fausse') + '</b> : Python exécute le bloc ' + (vrai ? '<b>if</b>' : '<b>else</b>') + '.',
        noteKind: vrai ? 'good' : 'warn'
      };
    }
  });

  /* ---- Les trois erreurs de débutant (listes et boucles) ---- */
  Sim.errLab('#c-err-py2', {
    tier: 'python', file: 'app.py',
    cases: [
      {
        label: 'Indice trop grand',
        broken: 'villes = [<span class="y">"Rabat"</span>, <span class="y">"Fès"</span>]\nprint(<span class="bad">villes[2]</span>)',
        fixed: 'villes = [<span class="y">"Rabat"</span>, <span class="y">"Fès"</span>]\nprint(<span class="bad">villes[1]</span>)',
        error: 'Traceback (most recent call last):\n  File "app.py", line 2, in <module>\n    print(villes[2])\nIndexError: list index out of range',
        ok: 'Fès',
        why: '<b>IndexError : list index out of range</b> : la liste a 2 éléments, donc des indices <b>0</b> et <b>1</b>. Il n’y a pas de place n°2. Le message donne la <b>ligne</b> (2).',
        fixWhy: 'Le dernier indice d’une liste est toujours <b>len(liste) − 1</b>.'
      },
      {
        label: 'Deux-points oubliés',
        broken: 'villes = [<span class="y">"Rabat"</span>, <span class="y">"Fès"</span>]\n<span class="k">for</span> ville <span class="k">in</span> villes<span class="bad"></span>\n    print(ville)',
        fixed: 'villes = [<span class="y">"Rabat"</span>, <span class="y">"Fès"</span>]\n<span class="k">for</span> ville <span class="k">in</span> villes<span class="bad">:</span>\n    print(ville)',
        error: '  File "app.py", line 2\n    for ville in villes\n                       ^\nSyntaxError: expected \':\'',
        ok: 'Rabat\nFès',
        why: '<b>SyntaxError : expected \':\'</b> : une ligne <span class="mono">for</span> se termine toujours par <b>deux-points</b>, comme <span class="mono">def</span>.',
        fixWhy: 'Le deux-points annonce que le bloc décalé qui suit est <b>répété</b>.'
      },
      {
        label: 'Faute dans une clé',
        broken: 'voisin = {<span class="y">"ville"</span>: <span class="y">"Fès"</span>, <span class="y">"km"</span>: 200}\nprint(voisin[<span class="bad"><span class="y">"distance"</span></span>])',
        fixed: 'voisin = {<span class="y">"ville"</span>: <span class="y">"Fès"</span>, <span class="y">"km"</span>: 200}\nprint(voisin[<span class="bad"><span class="y">"km"</span></span>])',
        error: 'Traceback (most recent call last):\n  File "app.py", line 2, in <module>\n    print(voisin["distance"])\nKeyError: \'distance\'',
        ok: '200',
        why: '<b>KeyError : \'distance\'</b> : le dictionnaire n’a pas de clé « distance ». Ses clés sont <span class="mono">"ville"</span> et <span class="mono">"km"</span>. Le <b>nom</b> doit être écrit exactement pareil.',
        fixWhy: 'Avec la bonne clé, Python trouve la valeur : <b>200</b>.'
      }
    ]
  });

  /* ---- Chapitre 4 : React affiche une carte par ville ---- */
  var G = {
    'Rabat': [['Casablanca', 90], ['Fès', 200]],
    'Casablanca': [['Rabat', 90], ['Marrakech', 240]],
    'Fès': [['Rabat', 200]],
    'Marrakech': [['Casablanca', 240]]
  };
  Sim.codeLab('#c-lab-map', {
    tier: 'react', small: true, file: 'App.jsx', resultCap: 'La page dans le navigateur',
    hint: 'Changez la liste des villes : ajoutez, retirez, changez l’ordre.',
    code: '<span class="k">const</span> graphe = {\n  villes: {{villes}},\n  graphe: { <span class="cm">/* les voisins de chaque ville */</span> }\n};\n\n{graphe.villes.map((nom) =&gt; (\n  &lt;div key={nom}&gt;\n    &lt;b&gt;{nom}&lt;/b&gt; ({graphe.graphe[nom].length} routes)\n    <span class="cm">…ses voisins…</span>\n  &lt;/div&gt;\n))}',
    fields: { villes: { value: '["Rabat", "Casablanca", "Fès"]', label: 'liste des villes' } },
    render: function (v) {
      var txt = v.villes.trim();
      if (txt.charAt(0) !== '[' || txt.charAt(txt.length - 1) !== ']') {
        return { bar: 'localhost:5173', kind: 'err', status: 'bad', text: 'SyntaxError: Unexpected token\n\nUne liste commence par [ et se termine par ].', note: 'Une liste s’écrit entre <b>crochets</b>, avec des <b>guillemets</b> autour de chaque nom.', noteKind: 'bad' };
      }
      var names = [], re = /"([^"]*)"/g, m;
      while ((m = re.exec(txt))) names.push(m[1]);
      var missing = names.filter(function (n) { return !G[n]; })[0];
      if (missing) {
        return { bar: 'localhost:5173', kind: 'err', status: 'bad', text: 'TypeError: Cannot read properties of undefined\n(reading \'length\')\n\nCause : graphe.graphe["' + missing + '"] n’existe pas.', note: '« ' + esc(missing) + ' » est dans la <b>liste des villes</b>, mais pas dans le <b>graphe</b> : Python doit renvoyer <b>les deux</b>.', noteKind: 'bad' };
      }
      var shown = names.slice(0, 5);
      var cards = shown.map(function (n) {
        var nb = G[n];
        return '<div style="border:3px solid var(--line);border-radius:10px;padding:5px 14px;margin:5px 0;font-size:24px;line-height:1.3"><b>' + esc(n) + '</b> (' + nb.length + (nb.length > 1 ? ' routes' : ' route') + ')<br>' + nb.map(function (x) { return esc(x[0]) + ' : ' + x[1] + ' km'; }).join(' · ') + '</div>';
      }).join('');
      return {
        bar: 'localhost:5173', kind: 'page', status: 'ok',
        html: '<div style="color:var(--fg);font-weight:400"><h3 style="font-size:30px">Notre réseau de villes</h3>' + (cards || '<span class="muted">Aucune ville : aucune carte.</span>') + '</div>',
        note: '<b>' + names.length + ' ville' + (names.length > 1 ? 's' : '') + ' dans la liste = ' + names.length + ' carte' + (names.length > 1 ? 's' : '') + '</b>' + (names.length > 5 ? ' (les 5 premières sont dessinées ici)' : '') + '. React dessine <b>une carte par élément</b>.',
        noteKind: 'good'
      };
    }
  });

  /* ---- Questions ---- */
  Sim.quiz('#c-q1', { q: 'villes = ["Rabat", "Casablanca", "Fès"]. Que vaut villes[1] ?', opts: ['"Rabat"', '"Casablanca"', '"Fès"', 'Une erreur'], ans: 1, why: 'On compte à partir de 0 : [0] Rabat, [1] Casablanca, [2] Fès.' });
  Sim.quiz('#c-q2', { q: 'for ville in villes: print(ville). Il y a 4 villes dans la liste. Combien de fois print s’exécute-t-il ?', opts: ['1 fois', '3 fois', '4 fois', 'On ne peut pas savoir'], ans: 2, why: 'La ligne décalée est répétée une fois par élément de la liste : 4 villes, 4 tours.' });
  Sim.quiz('#c-q3', { q: 'Dans une liste d’adjacence, que contient graphe["Rabat"] ?', opts: ['Le nombre de routes de Rabat', 'La liste des voisins de Rabat, chacun avec sa distance', 'La distance totale du réseau', 'Seulement le nom « Rabat »'], ans: 1, why: 'graphe["Rabat"] est une liste de petits dictionnaires : la ville voisine et la distance.' });
  Sim.quiz('#c-q4', { q: 'Le réseau a 3 routes. Si on additionne le nombre de voisins de toutes les villes, on trouve…', opts: ['3', '6', '9', 'Impossible à dire'], ans: 1, why: 'Chaque route est écrite deux fois, une dans chaque ville : 3 × 2 = 6. D’où la division par 2 dans nombre_routes.' });
  Sim.quiz('#c-q5', { q: 'Quel étage connaît le graphe et fait les calculs ?', opts: ['React', 'Node.js', 'Python', 'Les trois en même temps'], ans: 2, why: 'Python garde le graphe et calcule. Node le relaie sans le lire, React l’affiche.' });
})();
