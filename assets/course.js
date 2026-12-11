/* Registre du cours. Pour ajouter une séance ou un fichier : modifier uniquement ce fichier,
   puis republier. Les chemins sont relatifs à la racine du site.
   - diaporama : page du diaporama de la séance
   - support   : page HTML « support de cours » (null tant qu'elle n'existe pas)
   - tp        : page HTML du sujet de TP (null tant qu'elle n'existe pas)
   - fichiers  : fichiers téléchargeables { nom, chemin, type }
   - statut    : "disponible" | "bientot"
   Le plan des séances 2 à 8 est provisoire : il sera ajusté au fil du cours. */
window.COURSE = {
  titre: "Modélisation par les graphes, Node.js et React",
  module: "Modélisation · Applications web",
  ecole: "IFIAG",
  partenaire: "CNAM",
  annee: "2026–2027",
  enseignant: "Yassine Ben-Aboud",
  fil: "Un seul projet du début à la fin : une application web à trois étages. Python calcule, Node.js transmet, React affiche. Les graphes sont la matière, les trois étages sont la machine.",
  seances: [
    {
      n: 1, titre: "Trois programmes, une application", duree: "2 h de cours, puis TP à terminer à la maison si besoin", statut: "disponible",
      resume: "Aucun graphe aujourd’hui. On comprend l’architecture à trois étages, comment les programmes se parlent (HTTP, ports, JSON, API) et les bases de Python, Node.js et React. Le TP, à la fin, fait tourner les trois sur votre ordinateur.",
      diaporama: "s1/slides.html", support: "s1/support.html", tp: "s1/tp.html",
      fichiers: [
        { nom: "app.py · le service Python (Flask) à lancer dans le TP", chemin: "files/s1/app.py", type: "PY" },
        { nom: "doctor.py · vérifie que votre ordinateur est prêt", chemin: "files/s1/doctor.py", type: "PY" }
      ]
    },
    {
      n: 2, titre: "Un réseau, des messages", duree: "2 h de cours, puis TP à terminer à la maison si besoin", statut: "disponible",
      resume: "Début de séance : clinique de lancement (on règle les soucis du TP 1). Puis on décrit un réseau de villes (sommets, arêtes, poids), on apprend les listes et les boucles en Python, on code une liste d’adjacence et on l’affiche dans React via Node.",
      diaporama: "s2/slides.html", support: "s2/support.html", tp: "s2/tp.html",
      fichiers: [
        { nom: "app.py · le service Python avec le graphe et 4 TODO", chemin: "files/s2/app.py", type: "PY" }
      ]
    },
    {
      n: 3, titre: "Mesurer un algorithme", duree: "2 h de cours, puis TP à terminer à la maison si besoin", statut: "disponible",
      resume: "Début de séance : clinique de lancement (on règle les soucis du TP 2). Puis toute la séance porte sur la complexité : compter des opérations, familles de croissance, notation O, meilleur et pire cas, analyse de boucles, application au réseau. Le TP est une mesure en Python seul : on compte à la main, puis on chronomètre.",
      diaporama: "s3/slides.html", support: "s3/support.html", tp: "s3/tp.html",
      fichiers: [
        { nom: "mesure.py · le script qui chronomètre les algorithmes (Python seul)", chemin: "files/s3/mesure.py", type: "PY" }
      ]
    },
    {
      n: 4, titre: "Pile, file et parcours en largeur", duree: "2 h", statut: "bientot",
      resume: "La boucle while, la pile et la file, puis le parcours en largeur « par vagues » du réseau, avec un paramètre dans l’adresse. React : une liste ordonnée.",
      diaporama: null, support: null, fichiers: []
    },
    {
      n: 5, titre: "Parcours en profondeur et composantes connexes", duree: "2 h", statut: "bientot",
      resume: "Parcours en profondeur avec une pile, récursivité guidée, composantes connexes. React : composants et props.",
      diaporama: null, support: null, fichiers: []
    },
    {
      n: 6, titre: "Le plus court chemin", duree: "2 h", statut: "bientot",
      resume: "Chemins pondérés et algorithme de Dijkstra. React : useState et useEffect.",
      diaporama: null, support: null, fichiers: []
    },
    {
      n: 7, titre: "Dépendances et planning", duree: "2 h", statut: "bientot",
      resume: "Tri topologique, chemin critique. Formulaires et requêtes POST.",
      diaporama: null, support: null, fichiers: []
    },
    {
      n: 8, titre: "Modéliser un vrai problème", duree: "2 h", statut: "bientot",
      resume: "Choisir le bon graphe et le bon algorithme, puis assembler les trois étages. Erreurs, validation et robustesse.",
      diaporama: null, support: null, fichiers: []
    }
  ],
  ressources: []
};
