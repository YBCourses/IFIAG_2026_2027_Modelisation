"""
doctor.py : le « médecin » de votre ordinateur.

Il vérifie, en une seule commande, que tous les outils du cours sont installés
et que les trois « portes » (ports 8000, 3000, 5173) sont libres.

Lancer :   python doctor.py        (ou :  py doctor.py)
"""
import shutil
import socket
import subprocess
import sys

# Sous Windows, la console peut refuser les emojis : on force l'UTF-8.
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

bloquant_manquant = False


def ligne(ok, texte, correction=None, bloquant=True):
    """Affiche une ligne ✅ / ❌ / ⚠️ et, si besoin, comment réparer."""
    global bloquant_manquant
    if ok:
        print(f"✅ {texte}")
        return
    if bloquant:
        bloquant_manquant = True
        print(f"❌ {texte}")
    else:
        print(f"⚠️  {texte}")
    if correction:
        print(f"      → {correction}")


def version_de(commande):
    """Lance « commande --version » et renvoie le texte affiché (ou None)."""
    chemin = shutil.which(commande[0])  # trouve aussi npm.cmd sous Windows
    if not chemin:
        return None
    try:
        sortie = subprocess.run([chemin] + commande[1:], capture_output=True, text=True, timeout=20)
        return (sortie.stdout or sortie.stderr).strip().splitlines()[0]
    except Exception:
        return None


def port_occupe(port):
    """Un port est occupé si quelqu'un répond quand on frappe à la porte."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", port)) == 0


print("=== Vérification de votre installation ===\n")

# Python (>= 3.9)
v = sys.version_info
ligne(v >= (3, 9), f"Python {v.major}.{v.minor}.{v.micro}",
      "Installez Python 3.9 ou plus récent : https://www.python.org/downloads/ (cochez « Add Python to PATH »)")

# pip
pip = None
try:
    r = subprocess.run([sys.executable, "-m", "pip", "--version"], capture_output=True, text=True, timeout=20)
    pip = r.stdout.strip().split(" from ")[0] if r.returncode == 0 else None
except Exception:
    pass
ligne(bool(pip), pip or "pip (installateur de paquets Python)",
      "Réinstallez Python en cochant « pip », ou lancez : python -m ensurepip --upgrade")

# Node : bloquant si absent ou < 18, avertissement si < 20 (les outils récents l'exigent)
n = version_de(["node", "--version"])
majeur = None
if n:
    try:
        majeur = int(n.lstrip("v").split(".")[0])
    except ValueError:
        majeur = None
ligne(majeur is not None and majeur >= 18, f"Node {n}" if n else "Node.js",
      "Installez Node.js, version LTS : https://nodejs.org")
if majeur is not None and 18 <= majeur < 20:
    ligne(False, f"Node {n} est un peu ancien",
          "Installez la version LTS (https://nodejs.org) : Vite, utilisé en partie 3, demande souvent Node 20 ou plus",
          bloquant=False)

# npm
npm = version_de(["npm", "--version"])
ligne(bool(npm), f"npm {npm}" if npm else "npm (installateur de paquets Node)",
      "npm est installé avec Node.js : réinstallez Node.js puis rouvrez le terminal")

# VS Code (avertissement seulement)
code = shutil.which("code")
ligne(bool(code), "VS Code (commande « code »)",
      "Facultatif : installez VS Code (https://code.visualstudio.com) et cochez « Add to PATH »",
      bloquant=False)

# Ports
print()
for port, nom in [(8000, "Python"), (3000, "Node"), (5173, "React")]:
    libre = not port_occupe(port)
    ligne(libre, f"Port {port} libre ({nom})" if libre else f"Port {port} occupé ({nom})",
          f"Le port {port} est déjà utilisé : fermez le programme qui l'occupe (ou un ancien terminal)",
          bloquant=False)

print()
if bloquant_manquant:
    print("❌ Il manque des outils indispensables : corrigez les lignes ❌ puis relancez doctor.py.")
    sys.exit(1)
print("✅ Tout est prêt. Vous pouvez lancer les trois applications.")
