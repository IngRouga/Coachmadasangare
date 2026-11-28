# Coach Mada Sangaré — site web

Site statique (HTML / CSS / JS, sans framework ni build) prêt pour GitHub → Cloudflare Pages.

## Déploiement
1. Pousser ce dossier tel quel dans le dépôt GitHub.
2. Cloudflare Pages : *Framework preset* = None, *Build command* = vide, *Output directory* = `/`.

## À compléter avant la mise en ligne
- **Domaine** : remplacer `https://coachmadasangare.com` dans les balises `<head>` des pages, `sitemap.xml` et `robots.txt`.
- **Réseaux sociaux** : renseigner les URL officielles dans `assets/js/main.js` → `CMS_CONFIG.social`. Les boutons s'affichent automatiquement une fois l'URL remplie.
- **Témoignages** : remplacer les 3 emplacements réservés (`.testi-slot` dans `index.html`) par de vrais avis clients, avec leur accord.
- **Galerie** : ajouter les photos d'ateliers et de séances (`data-cat="ateliers"` / `data-cat="seances"` dans `galerie.html`).
- **Chirurgie Entrepreneuriale** : ajouter l'horaire une fois confirmé.

## Formulaires
Pas de serveur : les formulaires (contact, inscription aux événements, commande de livres) valident les champs puis ouvrent WhatsApp (+225 07 08 08 24 96) avec un message pré-rempli. Le formulaire de contact peut aussi ouvrir un email.

## Structure
index.html · a-propos.html · services.html · evenements.html · livres.html · galerie.html · contact.html · 404.html
assets/css/style.css · assets/js/main.js · assets/img/ · assets/video/ (hero.mp4 en boucle, conference.mp4 avec le son)
