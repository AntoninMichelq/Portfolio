# Portfolio d'Antonin Michel

Site statique (HTML, CSS, JavaScript et WebGL sans bibliothèque), sans étape de compilation, hébergé sur Vercel.

Sur ordinateur et sur téléphone, on descend dans la page et les projets défilent vers la droite en 3D. Sans JavaScript, à l'impression, ou quand le visiteur a demandé de réduire les animations, les mêmes projets s'empilent normalement.

| Fichier | Rôle |
|---|---|
| `index.html` | tous les textes, les liens et les deux couleurs de chaque projet (`--fond`, `--encre`) |
| `style.css` | la mise en page ; les couleurs communes sont au début |
| `app.js` | la galerie 3D, les fenêtres, les dates GitHub, le classement osu!, le bouton « Copier » |
| `cv.html` | le CV ; `cv-antonin-michel.pdf` en est l'impression |
| `suite-de-six/` | le jeu Suite de six, jouable en ligne |
| `img/marque.svg` | l'icône de l'onglet |

## Liens directs

`/#wonder`, `/#scode`, `/#saccage`, `/#suite`, `/#osu` et `/#tippy` ouvrent le site sur un projet : pratique dans une candidature.

## Ajouter un projet

1. Dans `index.html`, copier un `<article class="arret projet">` et changer l'`id`, les textes et les couleurs.
2. Dans `app.js`, ajouter une ligne à `MONDES` (particules) et une à `IMAGES`, dans le même ordre.
3. Dans `index.html`, augmenter `--arrets` (accueil compris) sur `<div id="voyage">`.

## Refaire le CV en PDF

Ouvrir `cv.html` dans Chrome, puis Imprimer, Enregistrer en PDF, format A4, marges « Aucune », « Graphiques d'arrière-plan » coché. Garder le nom `cv-antonin-michel.pdf`.

## Classement osu! en direct (facultatif)

1. Sur osu!, page Paramètres, partie OAuth : créer une application.
2. Dans Vercel, Settings > Environment Variables : ajouter `OSU_CLIENT_ID` et `OSU_CLIENT_SECRET`, puis redéployer.

Sans ces deux valeurs, la page affiche le classement écrit dans `index.html`.

## Crédits

- Polices : Anybody, Instrument Sans et Schibsted Grotesk (SIL Open Font License, `fonts/OFL.txt`).
- Images et vidéo de Saccage tout ! : modèles « Dog » de Yury Misiyuk et « (FREE) 1995 Fiat Punto GT » de karolmiklas (CC BY 4.0, modifiés), Microsoft Rocketbox (MIT), Poly Haven (CC0).
