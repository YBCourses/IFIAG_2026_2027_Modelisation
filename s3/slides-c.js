/* Initialisation de la fin de la séance 3 : trois questions de bilan. */
(function () {
  if (!window.Sim || !Sim.quiz) return;
  Sim.quiz('#c-bq1', { q: 'Un programme prend 3 secondes pour n = 1 000 et 12 secondes pour n = 2 000. Quelle famille ?', opts: ['Linéaire, n', 'Quadratique, n²', 'Constante, 1', 'Exponentielle, 2ⁿ'], ans: 1, why: 'On a doublé n et le temps a été multiplié par 4 : c’est la signature du carré.' });
  Sim.quiz('#c-bq2', { q: 'T(n) = 5n² + 40n + 7. Que garde-t-on pour écrire la complexité ?', opts: ['O(5n² + 40n + 7)', 'O(n²)', 'O(n)', 'O(40n)'], ans: 1, why: 'On garde le terme qui grandit le plus vite (5n²), puis on enlève le coefficient : O(n²).' });
  Sim.quiz('#c-bq3', { q: 'Pour trouver les voisins d’une ville, pourquoi la liste d’adjacence gagne-t-elle contre deux listes ?', opts: ['Elle prend moins de place', 'Les voisins sont déjà rangés avec la ville : il suffit de les lire (O(degré)), au lieu de relire toutes les routes (O(m))', 'Elle est triée', 'Elle utilise moins de mémoire vive'], ans: 1, why: 'Avec deux listes, il faut parcourir les m routes. Avec la liste d’adjacence, on lit directement les voisins de la ville.' });
})();
