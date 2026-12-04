"""
ÉTAGE 3 : le service Python (la « cuisine » du restaurant).  SÉANCE 2 : un graphe.

Nouveauté : on garde un RÉSEAU DE VILLES en mémoire et on l'envoie en JSON.
Les endroits marqués TODO sont à compléter pendant le TP.

Lancer :   python app.py
Ouvrir :   http://localhost:8000/graph
"""
from datetime import datetime

from flask import Flask, jsonify

app = Flask(__name__)

# ---------------------------------------------------------------------------
# LE GRAPHE : une « liste d'adjacence ».
# Pour chaque ville, la liste de ses voisins avec la distance en km.
# Une route entre A et B apparaît DEUX fois : chez A et chez B.
# ---------------------------------------------------------------------------
graphe = {
    "Rabat": [{"ville": "Casablanca", "km": 90}, {"ville": "Fès", "km": 200}],
    "Casablanca": [{"ville": "Rabat", "km": 90}],
    # TODO 1 : ajouter "Fès" (voisine de Rabat, 200 km)
    #          et "Marrakech" (voisine de Casablanca, 240 km).
    #          Et n'oubliez pas d'ajouter Marrakech chez Casablanca !
}


def lister_villes(graphe):
    """Retourne la liste des noms de villes, par exemple ["Rabat", "Casablanca"]."""
    # TODO 2 : parcourir le dictionnaire avec une boucle for,
    #          ajouter chaque nom de ville à une liste avec append,
    #          puis retourner la liste.
    return []


def degre(graphe, ville):
    """Retourne le nombre de routes qui partent de cette ville."""
    # TODO 3 : combien de voisins a cette ville ? (indice : len)
    return 0


def nombre_routes(graphe):
    """Retourne le nombre de routes du réseau (chaque route est comptée UNE fois)."""
    # TODO 4 : pour chaque ville, ajouter son degré à un total,
    #          puis diviser par 2 (chaque route est vue des deux côtés : utilisez //).
    return 0


@app.get("/graph")
def get_graph():
    # On envoie le graphe et quelques informations calculées par nos fonctions.
    return jsonify(
        {
            "villes": lister_villes(graphe),
            "graphe": graphe,
            "nombre_routes": nombre_routes(graphe),
        }
    )


# ---- Routes de la séance 1 (inchangées) ------------------------------------
@app.get("/hello")
def hello():
    return jsonify(
        {
            "message": "Bonjour depuis Python",
            "tier": "python",
            "port": 8000,
            "time": datetime.now().isoformat(timespec="seconds"),
        }
    )


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/")
def accueil():
    return (
        "<h1>Service Python : port 8000</h1>"
        "<ul><li><a href='/graph'>/graph</a></li>"
        "<li><a href='/hello'>/hello</a></li>"
        "<li><a href='/health'>/health</a></li></ul>"
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000)
