/* Initialisation des simulations de la première moitié du diaporama (chapitres 1 et 2). */
(function () {
  Sim.journey('#a-journey');
  Sim.url('#a-url');
  Sim.packet('#a-packet');
  Sim.ports('#a-ports');
  Sim.json('#a-json');
  Sim.apiTry('#a-api');
  Sim.quiz('#a-q1', { q: 'Dans notre application, qui parle directement à Python ?', opts: ['React', 'Node.js', 'Le navigateur', 'Les trois en même temps'], ans: 1, why: 'Seul Node connaît l’adresse de Python. React ne connaît que Node.' });
  Sim.quiz('#a-q2', { q: 'Dans http://localhost:8000/hello, que désigne 8000 ?', opts: ['La version du programme', 'Le nombre de messages reçus', 'La porte (le port) sur laquelle Python écoute', 'L’heure de la demande'], ans: 2, why: 'L’adresse localhost désigne votre machine ; le port 8000 désigne le programme (Python) sur cette machine.' });
})();
