"""
SÉANCE 3 : mesurer des algorithmes (un script d'expérience, un seul fichier Python).

On chronomètre quatre expériences (six mesures) avec des tailles qui doublent, puis on regarde
COMBIEN DE FOIS le temps a été multiplié quand la taille double. Ce rapport révèle la
famille de croissance : environ 1 (constante), 2 (linéaire) ou 4 (quadratique).

Les quatre expériences :
  1  compter les routes d'un réseau (une boucle sur les villes)
  2  toutes les paires de villes (deux boucles imbriquées)
  3  les voisins d'une ville : en relisant toutes les routes (3a), puis avec la liste
     d'adjacence (3b)
  4  chercher la dernière valeur d'une liste triée : un par un (4a), puis par dichotomie (4b)

Lancer :   python mesure.py
Les temps dépendent de VOTRE ordinateur et varient un peu d'une fois à l'autre : seuls
les RAPPORTS comptent, et ils sont approximatifs (2,2 ou 1,8 veulent dire « environ 2 »).
"""
import gc
import sys
import time
from bisect import bisect_left

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")  # accents corrects dans le terminal Windows


def chrono(fonction, *arguments, essais=5):
    """Retourne le meilleur de plusieurs temps d'exécution de fonction(*arguments), en millisecondes."""
    meilleur = None
    gc.collect()
    gc.disable()  # le ramasse-miettes fausserait les mesures
    for _ in range(essais):
        debut = time.perf_counter()
        fonction(*arguments)
        duree = (time.perf_counter() - debut) * 1000
        if meilleur is None or duree < meilleur:
            meilleur = duree
    gc.enable()
    return meilleur


def faire_graphe(n):
    """Un réseau de n villes : chaque ville est reliée aux 2 suivantes (en cercle)."""
    graphe = {}
    for i in range(n):
        graphe["V" + str(i)] = []
    for i in range(n):
        for pas in (1, 2):
            j = (i + pas) % n
            graphe["V" + str(i)].append({"ville": "V" + str(j), "km": 10 * pas})
            graphe["V" + str(j)].append({"ville": "V" + str(i), "km": 10 * pas})
    return graphe


# ---------------------------------------------------------------------------
# EXPÉRIENCE 1 : compter les routes (une boucle sur les villes)
# ---------------------------------------------------------------------------
def nombre_routes(graphe):
    total = 0
    for ville in graphe:
        total = total + len(graphe[ville])
    return total // 2


# ---------------------------------------------------------------------------
# EXPÉRIENCE 2 : toutes les paires de villes (deux boucles imbriquées)
# ---------------------------------------------------------------------------
def toutes_les_paires(villes):
    compteur = 0
    for a in villes:
        for b in villes:
            compteur = compteur + 1
    return compteur


# ---------------------------------------------------------------------------
# EXPÉRIENCE 3 : les voisins de la ville V0, de deux façons
# ---------------------------------------------------------------------------
def voisins_avec_routes(routes, ville):
    """Méthode 1 : on relit TOUTES les routes (les deux listes de la séance 2)."""
    resultat = []
    for route in routes:
        if route["de"] == ville:
            resultat.append(route["vers"])
    return resultat


def voisins_avec_adjacence(graphe, ville):
    """Méthode 2 : la liste d'adjacence, les voisins sont déjà rangés à côté."""
    resultat = []
    for voisin in graphe[ville]:
        resultat.append(voisin["ville"])
    return resultat


# ---------------------------------------------------------------------------
# EXPÉRIENCE 4 : chercher la DERNIÈRE valeur d'une liste triée
# ---------------------------------------------------------------------------
def chercher_un_par_un(liste, x):
    """Méthode 1 : on compare avec chaque valeur, de la première à la dernière."""
    for valeur in liste:
        if valeur == x:
            return True
    return False


def chercher_par_dichotomie(liste, x):
    """Méthode 2 : la dichotomie, qui coupe la liste en deux à chaque étape.
    On utilise la fonction toute faite bisect_left de la bibliothèque standard de Python :
    elle ne marche que sur une liste TRIÉE, et elle fait environ log n comparaisons."""
    position = bisect_left(liste, x)
    return position < len(liste) and liste[position] == x


def afficher(titre, tailles, temps):
    print()
    print(titre)
    print("  n          temps (ms)    rapport avec la ligne précédente")
    precedent = None
    for n, t in zip(tailles, temps):
        rapport = "" if precedent is None else "x " + format(t / precedent, ".1f")
        print("  " + str(n).ljust(10) + format(t, ".2f").rjust(10) + "      " + rapport)
        precedent = t


def main():
    print("Mesure en cours, quelques secondes...")

    # 1. nombre_routes : on double le nombre de villes
    tailles = [25000, 50000, 100000, 200000]
    temps = []
    for n in tailles:
        graphe = faire_graphe(n)
        # on répète 10 fois pour que le temps soit mesurable
        temps.append(chrono(lambda: [nombre_routes(graphe) for _ in range(10)]))
    afficher("EXPÉRIENCE 1 : compter les routes (une boucle sur les villes)", tailles, temps)

    # 2. toutes les paires : on double le nombre de villes
    tailles = [500, 1000, 2000, 4000]
    # pour les grandes tailles, on répète moins (sinon c'est très long)
    temps = [chrono(toutes_les_paires, list(range(n)), essais=5 if n <= 4000 else 2) for n in tailles]
    afficher("EXPÉRIENCE 2 : toutes les paires de villes (deux boucles imbriquées)", tailles, temps)

    # 3. voisins : routes en vrac contre liste d'adjacence
    tailles = [10000, 20000, 40000, 80000]
    t_routes, t_adj = [], []
    for n in tailles:
        graphe = faire_graphe(n)
        routes = []
        for ville in graphe:
            for v in graphe[ville]:
                routes.append({"de": ville, "vers": v["ville"], "km": v["km"]})
        # on répète 50 fois pour que le temps soit mesurable
        t_routes.append(chrono(lambda: [voisins_avec_routes(routes, "V0") for _ in range(50)]))
        t_adj.append(chrono(lambda: [voisins_avec_adjacence(graphe, "V0") for _ in range(200)]))
    afficher("EXPÉRIENCE 3a : voisins de V0 en relisant toutes les routes", tailles, t_routes)
    afficher("EXPÉRIENCE 3b : voisins de V0 avec la liste d'adjacence", tailles, t_adj)

    # 4. chercher la dernière valeur d'une liste triée : un par un contre dichotomie
    tailles = [100000, 200000, 400000, 800000]
    t_un, t_dicho = [], []
    for n in tailles:
        liste = list(range(n))  # une liste triée : 0, 1, 2, ..., n - 1
        derniere = n - 1        # la pire valeur à chercher : la toute dernière
        # on répète pour que le temps soit mesurable
        t_un.append(chrono(lambda: [chercher_un_par_un(liste, derniere) for _ in range(5)], essais=7))
        t_dicho.append(chrono(lambda: [chercher_par_dichotomie(liste, derniere) for _ in range(20000)]))
    afficher("EXPÉRIENCE 4a : chercher la dernière valeur, un par un (boucle for)", tailles, t_un)
    afficher("EXPÉRIENCE 4b : chercher la dernière valeur, par dichotomie (bisect_left)", tailles, t_dicho)

    print()
    print("Terminé. Recopiez les rapports dans le tableau du TP.")


if __name__ == "__main__":
    main()
