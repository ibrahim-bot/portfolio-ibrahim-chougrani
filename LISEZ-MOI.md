# Portfolio d'Ibrahim Chougrani

## Mettre en ligne
Le site prêt à publier est dans le dossier `dist`.
Sur Netlify : ouvrir le site, onglet **Deploys**, puis glisser le dossier `dist` dans la zone prévue.

## Modifier
```
npm install
npm run dev      # aperçu local
npm run build    # recrée le dossier dist
```

| Pour changer… | Ouvrir |
|---|---|
| Les textes, projets, liens, e-mail | `index.html` |
| Les couleurs et les tailles | `src/styles/main.css` (variables en haut du fichier) |
| Les couleurs de fond des sections | `src/js/backdrop.js` (`THEMES`) |
| Le code affiché sur l'écran | `src/js/screens.js` (`CODE`) |
| L'ordinateur 3D | `src/js/computer.js` |
| La liste des outils | `src/js/tools.js` |
| Les photos et captures | `public/img` |
