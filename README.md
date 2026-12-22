# Portfolio d'Antonin Michel

Site statique (HTML, CSS, un peu de JavaScript), sans étape de compilation, hébergé sur Vercel.

- Textes et projets : `index.html`. Couleurs : début de `style.css`. Images : `img/`.
- Les dates « Mis à jour le » viennent de l'API publique de GitHub.

## Classement osu! en direct (facultatif)

1. Sur osu!, page Paramètres, partie OAuth : créer une application.
2. Dans Vercel, Settings > Environment Variables : ajouter `OSU_CLIENT_ID` et `OSU_CLIENT_SECRET`, puis redéployer.

Sans ces deux valeurs, la page affiche le classement écrit dans `index.html`.

Police : Schibsted Grotesk (SIL Open Font License, `fonts/OFL.txt`).
