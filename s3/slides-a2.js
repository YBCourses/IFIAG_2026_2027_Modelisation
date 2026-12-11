/* Initialisation des simulations de la séance 3, partie complexité (chapitres 3 à 6). */
(function () {
  if (!window.Sim) return;
  /* Figures de graphe de cette partie (celles qui n'ont pas encore été dessinées). */
  [].forEach.call(document.querySelectorAll('.gx-fig[data-gx]'), function (el) {
    if (!el.firstChild && Sim.graphFigure) Sim.graphFigure(el);
  });

  /* Chapitre 3 : les familles de croissance */
  Sim.cyHalving('#y-halv');
  Sim.cyHandshake('#y-hand');
  Sim.cyMenus('#y-menu');
  Sim.cyDoubling('#y-dbl');
  Sim.cyGrowth('#y-grow');
  Sim.cyTimes('#y-times');
  Sim.quiz('#y-q3a', { q: 'Un programme met 2 secondes pour n = 1 000 et 8 secondes pour n = 2 000. Quelle famille ?', opts: ['n', 'n²', '2ⁿ', 'log n'], ans: 1, why: 'On a doublé n et le temps a été multiplié par 4 : c’est la famille n² (quadratique).' });
  Sim.quiz('#y-q3b', { q: 'On cherche un mot dans un dictionnaire de 1 000 pages en coupant en deux à chaque fois. Combien de coupes, à peu près ?', opts: ['10', '100', '500', '1 000'], ans: 0, why: '1 000, 500, 250, 125, 62, 31, 15, 7, 3, 1 : environ 10 coupes. C’est la famille log n.' });

  /* Chapitre 4 : écrire la complexité */
  Sim.cyShare('#y-share');
  Sim.cySimplify('#y-simp');
  Sim.quiz('#y-q4a', { q: 'Un programme fait T(n) = 5n² + 100n + 7 opérations. On écrit sa complexité…', opts: ['O(n)', 'O(n²)', 'O(5n²)', 'O(100n)'], ans: 1, why: 'On garde le terme dominant (5n²), puis on enlève le coefficient : O(n²).' });
  Sim.quiz('#y-q4b', { q: 'Pour montrer que f(n) = O(n²), que faut-il trouver ?', opts: ['Que f(n) est égale à n² pour tout n', 'Une constante c et un seuil n₀ tels que f(n) ≤ c · n² dès n₀', 'Le temps de f en secondes', 'Que f(n) est toujours plus petite que n²'], ans: 1, why: 'O est un plafond : f ne doit pas dépasser c · n² à partir d’un certain seuil n₀. Avant n₀, tout est permis.' });

  /* Chapitre 5 : meilleur et pire cas */
  Sim.cyCases('#y-cases');
  Sim.quiz('#y-q5a', { q: 'On cherche une note dans une liste de n notes, case par case. Quel est le pire cas ?', opts: ['1 comparaison', 'n comparaisons', 'n² comparaisons', 'log n comparaisons'], ans: 1, why: 'Dans le pire cas, la note est absente (ou dernière) : on regarde les n cases. C’est O(n).' });
  Sim.quiz('#y-q5b', { q: 'Quand le meilleur cas de la recherche dans n tiroirs arrive-t-il ?', opts: ['Quand la clé est dans le 1ᵉʳ tiroir', 'Quand la clé est au milieu', 'Quand la clé est absente', 'Jamais'], ans: 0, why: 'Si on a de la chance, la clé est dans le premier tiroir : 1 seule comparaison. On n’annonce pourtant pas ce cas, car il n’est pas garanti.' });

  /* Chapitre 6 : analyser du code */
  Sim.cyLoops('#y-loops');
  Sim.quiz('#y-q6a', { q: 'Un programme contient deux boucles l’une après l’autre, chacune sur les n élèves. Quelle complexité ?', opts: ['O(n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)'], ans: 0, why: 'À la suite, on additionne : n + n = 2n, puis on enlève le coefficient : O(n). On multiplierait seulement si une boucle était dans l’autre.' });
  Sim.quiz('#y-q6b', { q: 'Une boucle sur les n villes contient une boucle sur les voisins de la ville. Au total, combien de tours fait la boucle intérieure ?', opts: ['n × m', 'm²', '2m (deux fois le nombre de routes)', 'n²'], ans: 2, why: 'Chaque ville fait autant de tours que son degré. La somme des degrés vaut 2m : chaque route est comptée des deux côtés.' });

  /* Exercices : boutons « Voir la solution » */
  Sim.cyExercises(document);
})();
