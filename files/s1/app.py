"""
ÉTAGE 3 : le service Python (la « cuisine » du restaurant).

Ce programme ne s'occupe PAS de l'affichage. Il attend des demandes
(des « requêtes HTTP ») et répond avec des données au format JSON.
Plus tard dans le cours, c'est ici que vivront nos algorithmes de graphes.

Lancer :   python app.py
Ouvrir :   http://localhost:8000/hello
"""
from datetime import datetime

from flask import Flask, jsonify

# Flask transforme un programme Python en serveur web. « app » est notre serveur.
app = Flask(__name__)


# Une ROUTE associe une adresse (/hello) à une fonction.
# Quand quelqu'un demande /hello, Flask exécute la fonction juste en dessous.
@app.get("/hello")
def hello():
    # Un dictionnaire Python : des paires nom -> valeur.
    reponse = {
        "message": "Bonjour depuis Python",
        "tier": "python",
        "port": 8000,
        # L'heure change à chaque appel : on voit que la réponse est « fraîche ».
        "time": datetime.now().isoformat(timespec="seconds"),
    }
    # jsonify() transforme le dictionnaire en texte JSON et l'envoie.
    return jsonify(reponse)


@app.get("/health")
def health():
    # Route de contrôle : « es-tu vivant ? » -> « oui ».
    return jsonify({"status": "ok"})


@app.get("/")
def accueil():
    # Page lisible par un humain : le « menu » (la liste des routes).
    return (
        "<h1>Service Python : port 8000</h1>"
        "<ul><li><a href='/hello'>/hello</a></li>"
        "<li><a href='/health'>/health</a></li></ul>"
    )


# Ce bloc ne s'exécute que si on lance « python app.py » directement.
if __name__ == "__main__":
    # 127.0.0.1 = accessible seulement depuis CET ordinateur ; 8000 = notre porte.
    app.run(host="127.0.0.1", port=8000)
