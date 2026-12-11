# Modélisation par les graphes, Node.js et React · IFIAG · CNAM · 2026-2027

Site de cours (HTML statique, sans étape de compilation) pour le module **Modélisation**.
Le fil rouge : une application web à trois étages. **Python** calcule (algorithmes de graphes),
**Node.js** transmet, **React** affiche. Les graphes sont la matière, les trois étages sont la machine.

Modèle de structure : le dépôt `YBCourses/Analyse_conception_Algorithmes` (hub + diaporamas + support + TP).
Charte graphique : IFIAG (bleu `#1D4F91`, orange `#F27A22`, marine `#06254A`), logos IFIAG et CNAM.

## Structure

```
index.html              page d'accueil du cours (hub)
assets/
  course.js             REGISTRE du cours : séances, fichiers à télécharger (seul fichier à modifier pour ajouter une séance)
  theme.css             charte IFIAG (couleurs, polices, thème sombre)
  deck.css, deck.js     moteur de diaporama 1920x1080 (navigation, étapes, aperçu, notes, plein écran)
  sim.css, sim.js       simulations communes (quiz, tests, JSON...)
  sim-net.*, sim-code.* simulations de la séance 1 (paquet, ports, API, laboratoires de code)
  sim-graph.*, sim-loop.* simulations de la séance 2 (graphe, liste d'adjacence, listes et boucles)
  sim-cplx.*, sim-cplx2.* simulations de la séance 3 (complexité : comptage, familles, notation O, boucles)
  doc.css, doc.js       pages de lecture (support de cours, sujet de TP)
  tp.js                 TP interactif : brouillon enregistré, export JSON du compte rendu
  ifiag-logo*.png, cnam*.png, favicon.png
s1/                     séance 1 : slides.html (assemblé par s1/_src/build.js à partir de partA/partC), support.html, tp.html
files/s1/               app.py (service Flask) et doctor.py (vérification de l'installation) ; le TP fait créer les projets Node et React
s2/                     séance 2 : slides.html (assemblé par s2/_src/build.js), support.html, tp.html
files/s2/               app.py (graphe, 4 TODO)
s3/                     séance 3 « Mesurer un algorithme » : slides.html (assemblé par s3/_src/build.js), support.html, tp.html
files/s3/               mesure.py (script d'expérience : six mesures de temps qui doublent ; Python seul)
corriges/               corrigés enseignant (non publiés : ignorés par git)
brouillons/             contenu retiré en attente de réemploi (pile, file, parcours en largeur : séance 4), ignoré par git
```

## Ajouter une séance

1. Copier `s1/` vers `sN/` et adapter `slides.html`, `support.html`, `tp.html`.
2. Déposer les fichiers à télécharger dans `files/sN/` ; le TP guide la création des projets Node et React.
3. Renseigner la séance dans `assets/course.js` (`statut: "disponible"`).

## Voir le site en local

```bash
py -m http.server 8123
```

Puis ouvrir <http://localhost:8123>. Dans un diaporama : `→` avancer, `←` reculer, `O` aperçu, `N` notes, `F` plein écran, `T` thème, `?` aide ; `?all` dans l'adresse affiche tout d'un coup.

## Publication

Le workflow `.github/workflows/pages.yml` publie la racine sur GitHub Pages à chaque envoi sur `main`.
