# Portfolio d'Ibrahim Chougrani

## Voir et modifier
```
npm install      # la première fois
npm run dev      # aperçu local
npm run build    # recrée le dossier dist
```

## Mettre en ligne
Netlify reconstruit le site à chaque envoi sur GitHub :
```
git add -A
git commit -m "Mise à jour du portfolio"
git push
```

## Où changer quoi

| Pour changer… | Ouvrir |
|---|---|
| Les projets et leurs études de cas | `src/data/projets.js` |
| Les expériences et la formation | `src/data/parcours.js` |
| Le dessin et l'animation d'une expérience | `src/templates/univers.js` et `src/js/univers.js` |
| La vitesse du passage d'une expérience à l'autre | `src/js/parcours.js` (`LECTURE`, `PASSAGE`, `UNITE`) |
| Les technologies | `src/data/stack.js` |
| Les chiffres du tableau de bord | `src/data/prospection.js` |
| Les autres textes, l'e-mail, les liens | `index.html` |
| Le CV | `cv/cv.html`, puis l'enregistrer en PDF depuis Chrome dans `public/CV-Ibrahim-Chougrani.pdf` (garder le même nom) |
| Les captures | `public/img` |
| Les couleurs et les tailles | `src/styles/main.css` (variables en haut du fichier) |
| Les couleurs de fond des sections | `src/js/backdrop.js` (`THEMES`) et `src/styles/main.css` (`data-bg`) |
| L'image affichée sur l'ordinateur | `public/img/portfolio-accueil.webp` (1200 × 900) |
| Le code affiché sur l'ordinateur | `src/js/screens.js` (`CODE`) |

`src/templates` transforme les données en HTML au moment du build.

## À ne pas toucher
La séquence de l'avatar en bas de page dépend de `src/js/fluid.js`, de `initPortrait` dans `src/js/hero.js`,
des règles `.end-portrait` dans `src/styles/sections.css` et des images `avatar.webp` et `avatar-ordi.webp`.
