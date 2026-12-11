/* Initialisation des simulations de la séance 3, partie A1 (ouverture, chapitres 1 et 2 : choisir un algorithme, compter les opérations).
   Les chapitres 3 à 6 (partie A2) sont initialisés par slides-a2.js. */
(function () {
  if (!window.Sim) return;
  /* Les figures de graphe de cette partie (les sections de la partie B les initialisent de leur côté). */
  [].forEach.call(document.querySelectorAll('.gx-fig[data-gx]'), function (el) {
    if (!el.firstChild && Sim.graphFigure) Sim.graphFigure(el);
  });
  /* Grilles n × n (famille quadratique, chapitre 3) */
  [].forEach.call(document.querySelectorAll('.cxs-sq[data-n]'), function (el) {
    if (el.firstChild) return;
    var n = parseInt(el.getAttribute('data-n'), 10);
    el.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
    el.style.width = (n * 34) + 'px';
    for (var i = 0; i < n * n; i++) el.appendChild(document.createElement('i'));
  });

  /* Une simulation n'est créée qu'une fois, et seulement si son conteneur existe. */
  function once(id, fn) {
    var el = document.getElementById(id);
    if (el && !el.classList.contains('sim')) fn('#' + id);
  }

  /* ---- Chapitre 1 : choisir un algorithme ---- */
  once('a1-game', Sim.guessGame);
  once('a1-race', Sim.searchRace);
  once('a1-bars', Sim.raceBars);
  once('a1-q1', function (s) { Sim.quiz(s, { q: 'Avec la stratégie B (toujours le milieu), combien d’essais faut-il au pire pour trouver un nombre entre 1 et 1 000 ?', opts: ['10', '100', '500', '1 000'], ans: 0, why: 'On coupe en deux à chaque essai : 1 000, 500, 250, 125, 62, 31, 15, 7, 3, 1. Environ 10 essais.' }); });
  once('a1-q2', function (s) { Sim.quiz(s, { q: 'Pourquoi compte-t-on des opérations plutôt que des secondes ?', opts: ['Parce que les secondes sont trop petites', 'Parce que le nombre d’opérations ne dépend pas de l’ordinateur', 'Parce que Python n’a pas de chronomètre', 'Parce que c’est obligatoire'], ans: 1, why: 'Le même programme fait le même nombre d’opérations sur tous les ordinateurs. Les secondes changent d’une machine à l’autre.' }); });

  /* ---- Chapitre 2 : compter les opérations ---- */
  once('a1-op', Sim.opCount);
  once('a1-two', Sim.twoWritings);
  once('a1-q3', function (s) { Sim.quiz(s, { q: 'Un programme coûte T(n) = 4n + 7 opérations. Combien d’opérations pour n = 100 ?', opts: ['107', '407', '470', '4 007'], ans: 1, why: 'On remplace n par 100 : 4 × 100 + 7 = 407.' }); });
  once('a1-q4', function (s) { Sim.quiz(s, { q: 'Combien d’opérations pour « for note in notes: print(note) » avec n notes ? (un print coûte 1)', opts: ['n', '2n', '2n + 1', '3n + 1'], ans: 2, why: 'Le for passe n + 1 fois sur sa première ligne (n tours et le constat final), et le print s’exécute n fois : (n + 1) + n = 2n + 1.' }); });
})();
