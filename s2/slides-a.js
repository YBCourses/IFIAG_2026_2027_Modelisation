/* Initialisation des simulations de la partie « graphe » du diaporama de la séance 2 (introduction, chapitres 1 et 3). */
(function () {
  [].forEach.call(document.querySelectorAll('.gx-fig[data-gx]'), function (el) { Sim.graphFigure(el); });
  Sim.graphBuild('#b-build');
  Sim.adjView('#b-adj');
  Sim.graphLab('#b-lab');
  Sim.quiz('#b-q1', { q: 'Dans notre graphe à quatre villes, combien de voisins a Casablanca ?', opts: ['1', '2', '3', '4'], ans: 1, why: 'Casablanca est reliée à Rabat et à Marrakech : deux voisins, donc un degré de 2.' });
  Sim.quiz('#b-q2', { q: 'Une route à sens unique, de A vers B, se représente par…', opts: ['une arête non orientée', 'une arête orientée (une flèche)', 'un sommet', 'un poids'], ans: 1, why: 'On ne peut aller que de A vers B : on dessine une flèche, c’est une arête orientée.' });
})();
