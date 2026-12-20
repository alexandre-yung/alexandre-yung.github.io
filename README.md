# Portfolio CAO — Alexandre Yung

Site statique (HTML/CSS/JS, aucune installation) avec visualiseur 3D intégré. Le site n'affiche que des **maillages .glb allégés** : aucun fichier CAO source n'est publié.

```
portfolio/
├── index.html          page d'accueil (projets, à propos, compétences, contact)
├── project.html        page d'un projet (project.html?id=crash-box)
├── js/content.js       ← TOUS les textes et la liste des projets : c'est le seul fichier à modifier
├── models/             ← maillages .glb allégés (jamais de .step)
├── tools/step2glb.py   ← conversion STEP → .glb allégé (à lancer en local)
├── images/             ← tes images (une image de couverture par projet, captures, plans…)
└── cv/                 ← ton CV en PDF
```

## Ajouter un modèle 3D

**Ne dépose jamais de .step dans le dépôt** : tout ce qui est dans le dépôt est publié et téléchargeable. Les CAO South Racing appartiennent à l'écurie.

1. Convertis le STEP en maillage allégé, **en local** (le .step ne quitte pas ton ordinateur) :
   ```bash
   python3 -m venv ~/.venv-cao && ~/.venv-cao/bin/pip install cascadio trimesh fast-simplification
   ~/.venv-cao/bin/python tools/step2glb.py ~/Desktop/piece.step /tmp/piece.glb 40000
   npx gltfpack@0.22.0 -i /tmp/piece.glb -o models/<id-du-projet>.glb -cc -noq
   ```
   Le résultat ne contient que des triangles (≈ 20–50k), sans arêtes paramétriques : il ne peut pas être réutilisé en CAO.
2. Dans `js/content.js`, renseigne `model: "models/<id-du-projet>.glb"` sur le projet.
3. Sans ce champ, la page du projet affiche l'image de couverture à la place du visualiseur. Modèle mal orienté : ajoute `modelUp: "z"` ou `modelUp: "-y"`.

## Ajouter des images

1. Dépose l'image en JPG (1600 px de large maximum) dans `images/<id-du-projet>/`, puis renseigne-la dans `js/content.js` (`cover`, `banner`, `gallery`).
2. Génère les versions WebP (le site les sert en priorité, le JPG reste en secours) :
   ```bash
   python3 tools/make_webp.py
   ```
   Le script met à jour `js/webp.js`. Une image absente de cette liste s'affiche simplement en JPG.
3. **Projets académiques** : les images de `images/fracture-mechanics/` et `images/backward-facing-step/` sont des visuels provisoires (« IMAGE À FOURNIR »). Remplace-les en gardant les mêmes noms, retire le dossier de la liste `PENDING` dans `tools/make_webp.py`, puis relance le script.

## Chiffres à compléter (TODO)

Dans `js/content.js`, les valeurs `"TODO"` et les mentions `(TODO : …)` ne sont **jamais affichées** sur le site : la ligne correspondante est masquée. Remplace-les par les vrais chiffres pour qu'elles apparaissent.

## Modifier les textes

Tout est dans `js/content.js`. Chaque texte s'écrit `{ fr: "...", en: "..." }`. Dans les paragraphes (`body`), une ligne vide crée un nouveau paragraphe et les lignes commençant par `- ` forment une liste.

## Voir le site sur ton ordinateur

Le visualiseur 3D ne marche pas en double-cliquant sur `index.html` : il faut un petit serveur local. Dans le Terminal, depuis le dossier `portfolio` :

```bash
python3 -m http.server 8000
```

Puis ouvre http://localhost:8000

## Mettre en ligne avec GitHub Pages (gratuit)

1. Crée un compte sur https://github.com si tu n'en as pas.
2. Crée un nouveau dépôt **public** nommé `<ton-pseudo>.github.io`, par exemple `alexandreyung.github.io`. Avec ce nom exact, l'adresse du site sera `https://alexandreyung.github.io`.
3. Sur la page du dépôt : **Add file → Upload files**, puis glisse **le contenu** du dossier `portfolio` (pas le dossier lui-même) et clique **Commit changes**.
4. Va dans **Settings → Pages**, et sous *Branch* choisis `main` et `/ (root)`, puis **Save**.
5. Une ou deux minutes plus tard, le site est en ligne. Ajoute le lien sur LinkedIn (**Profil → Coordonnées → Site web**, ou dans la section *Sélection*).

Pour une mise à jour (nouveau STEP, texte modifié), refais **Add file → Upload files** avec les fichiers modifiés : le site se met à jour tout seul.
