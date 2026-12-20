"""Génère les versions WebP des images (1600 px et 800 px) et le manifeste js/webp.js.

À relancer après chaque ajout ou remplacement d'image :  python3 tools/make_webp.py
Le site ne propose un WebP que pour les images listées dans js/webp.js : une image sans WebP
s'affiche simplement en JPG (aucune requête vers un fichier absent).
"""
import glob, json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# Dossiers dont les images sont encore des visuels provisoires : pas de WebP tant qu'ils ne sont pas remplacés.
# Retire un dossier de cette liste une fois tes vraies images déposées, puis relance le script.
PENDING = {"images/fracture-mechanics", "images/backward-facing-step"}
SKIP = {"images/og-cover.jpg"}

ready = []
for src in sorted(glob.glob("images/**/*.jpg", recursive=True) + glob.glob("images/**/*.png", recursive=True)):
    if src in SKIP or os.path.dirname(src) in PENDING or src.startswith("images/logos/"):
        # Les visuels provisoires ne doivent pas garder un WebP périmé
        for old in glob.glob(os.path.splitext(src)[0] + "*.webp"):
            os.remove(old)
        continue
    im = Image.open(src)
    im = im.convert("RGB")
    base = os.path.splitext(src)[0]
    for width, suffix in ((1600, ""), (800, "-800")):
        out = im if im.width <= width else im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        out.save(f"{base}{suffix}.webp", "WEBP", quality=78, method=6)
    ready.append(src)

with open("js/webp.js", "w") as f:
    f.write("/* Généré par tools/make_webp.py — ne pas modifier à la main. */\n")
    f.write("window.WEBP_READY = " + json.dumps(ready, indent=0) + ";\n")
print(f"{len(ready)} images converties")
