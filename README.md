# Site officiel du CMPJ Régional du Littoral

Manuel d'exploitation destiné à la direction du Centre et à son prestataire technique. Il décrit l'installation, la mise à jour du contenu, la configuration du nom de domaine et le déploiement.

Le CMPJ Régional du Littoral est un centre multifonctionnel de promotion des jeunes situé à New-Bell, Douala, sous tutelle du Ministère de la Jeunesse et de l'Éducation Civique. Le site présente le Centre, ses filières de formation, les conditions d'admission, ses programmes et permet de contacter l'établissement.

## Principe directeur du contenu

Aucune information n'est inventée. Chaque bloc du site dépend d'un champ rempli dans le dossier `contenu/`. Un champ vide, absent ou nul n'est pas affiché : la section correspondante disparaît, sans texte provisoire ni mention « à venir ». Cette règle est appliquée dans tout le code ; il n'existe donc aucun contenu fantôme à surveiller.

La liste des informations restant à transmettre par le Centre figure dans `CONTENU_A_FOURNIR.md`.

## Environnement technique

- Générateur de site statique : Astro 5, rendu statique.
- Feuille de style : Tailwind CSS 4, configurée dans `src/styles/global.css`.
- Polices : Source Serif 4 (titres) et Source Sans 3 (texte), auto-hébergées au format WOFF2, subset latin. Aucune police n'est chargée depuis un service externe.
- Hébergement et fonctions : Vercel. Les pages sont servies en statique ; seuls les deux formulaires s'exécutent comme fonctions serverless.
- Aucun service tiers de formulaire, aucun traceur, aucune analyse à des fins publicitaires.

## Prérequis

- Node.js 20 ou version supérieure.
- npm 10 ou version supérieure.

## Installation

```bash
npm install
```

Les scripts d'installation des dépendances natives (esbuild, sharp) doivent être autorisés. Si npm les bloque, exécuter :

```bash
npm approve-scripts --all
```

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement local, recompilation à chaud sur `http://localhost:4321`. |
| `npm run check` | Vérification TypeScript et des gabarits de contenu. |
| `npm run build` | Build de production dans `dist/`. |
| `npm run preview` | Prévisualisation du build de production. |

Le résultat de `npm run build` contient les pages statiques et les fonctions serverless dans le dossier `.vercel/output`, prêt pour le déploiement Vercel.

## Structure du projet

```
contenu/                 Texte et données éditables (dossier principal de la direction)
  organisation.json      Identité, adresse, contacts, réseaux, coordonnées GPS
  site.json              Titre d'accueil, description, mission, langues
  navigation.json        Liens de l'en-tête et du pied de page
  pages/                 Pages en Markdown (le-centre, admission, programmes, mentions-legales, confidentialite)
  filieres/              Un fichier Markdown par filière de formation
  actualites/            Articles d'actualité (Markdown), dossier vide tant qu'aucun article n'est fourni
  evenements/            Événements à venir (Markdown)
  telechargements.json   Liste des documents PDF à télécharger
  faq.json               Questions fréquentes de la page Admission
  galerie.json           Albums de la galerie photo
  chronologie.json       Frise « Repères » des pages qui la demandent
src/                     Code du site (gabarits et logique)
  layouts/BaseLayout.astro   Chassis commun : en-tête, métadonnées, données structurées
  pages/                     Une route par page du site
  pages/api/                 Fonctions des formulaires (contact, inscription)
  components/                Éléments réutilisables (en-tête, pied, formulaires, bouton WhatsApp)
  lib/                       Aides : lecture du contenu, validation des formulaires
  styles/global.css          Palette, typographie, règles Tailwind
public/                  Favicons, image de partage, manifeste, robots.txt, en-têtes
scripts/gen-icomes.mjs   Régénération des favicons et de l'image OG à partir des SVG
```

## Mettre à jour le contenu

Toute modification se fait dans le dossier `contenu/`, sans toucher au code. Après modification, relancer `npm run build` puis déployer. En local, `npm run dev` affiche le résultat immédiatement.

### Identité, adresse et contacts

Fichier : `contenu/organisation.json`.

- `denomination_officielle`, `denomination_courte`, `categorie` : textes affichés dans l'en-tête, le pied de page et les mentions légales.
- `tutelle` : ministère de rattachement, sigle et formule républicaine du bandeau.
- `adresse` : rue, quartier, repère, ville, région, pays. Un champ laissé à `null` n'apparaît pas.
- `contacts.telephones` : tableau de numéros. `contacts.whatsapp` : numéro WhatsApp Business au format international sans séparateur (par exemple 6XXXXXXXX). Le bouton WhatsApp ne s'affiche que si ce champ est renseigné.
- `contacts.email` : adresse de contact.
- `horaires` : texte libre des horaires d'ouverture.
- `reseaux.facebook`, `reseaux.tiktok` : URL complètes. Un réseau non renseigné n'est pas proposé.
- `coordinatees_gps.latitude` et `coordinatees_gps.longitude` : nombres décimaux. Dès qu'ils sont remplis, la page Contact affiche la carte d'accès.

### Textes des pages

Fichier : `contenu/pages/nom.md`. Chaque page est un fichier Markdown. L'en-tête YAML porte le titre, la description (utilisée pour le référencement), l'identifiant d'URL et `publie`. Le corps du fichier constitue le texte affiché. Écrire en français, sans tirets longs ni points d'exclamation, conformément à la charte.

Pages existantes : `le-centre.md`, `admission.md`, `programmes.md`, `mentions-legales.md`, `confidentialite.md`.

### Général du site

Fichier : `contenu/site.json`.

- `titre_accueil`, `description_site`, `mission` : textes de l'accueil et du référencement.
- `chiffres_cles` : tableau d'objets `{ "valeur": "...", "label": "..." }` pour le bloc d'indicateurs de l'accueil (année de création, nombre de jeunes formés, etc.). Un indicateur sans valeur saisie ne s'affiche pas. Le tableau vide masque le bloc entier.

### Filières de formation

Dossier : `contenu/filieres/`. Un fichier par filière, avec un en-tête YAML :

```yaml
titre: Menuiserie
slug: menuiserie
ordre: 5
publie: true
icone: menuiserie
duree:
niveau_acces:
frais:
capacite:
diplome:
```

- `icone` : pictogramme de la filière. Valeurs disponibles : `menuiserie`, `metal`, `electricite`, `textile`, `automobile`, `graphique`. Un champ vide n'affiche aucun pictogramme.
- Les champs laissés vides ne s'affichent pas. Une filière dont on ne connaît que le nom tient sur une page factuelle rappelant que le détail est communiqué par le secrétariat. Pour retirer provisoirement une filière de la liste, passer `publie: false`.

### Actualités et événements

Dossiers : `contenu/actualites/` et `contenu/evenements/`. Un fichier Markdown par élément. L'en-tête porte le titre, la date au format `AAAA-MM-JJ`, la catégorie et un résumé. Tant que ces dossiers sont vides, les pages concernées affichent une phrase descriptive neutre et le fil d'actualité reste vide, sans message « à venir ».

Deux flux publics sont générés automatiquement dans chaque langue : `/actualites.xml` (fil RSS des actualités) et `/evenements.ics` (agenda iCalendar des événements à venir). Ils se vident proprement quand aucune actualité ni aucun événement n'est publié.

### Documents à télécharger

Fichier : `contenu/telechargements.json`. Tableau d'objets :

```json
[
  {
    "id": "demande-admission",
    "lang": "fr",
    "titre": "Formulaire de demande d'admission",
    "url": "/documents/demande-admission.pdf",
    "format": "PDF",
    "taille": "180 Ko",
    "description": "Formulaire à retourner au secrétariat."
  }
]
```

Chaque entrée porte un `id` unique (`-en` pour la version anglaise) et un `lang` (`fr` ou `en`). Placer les fichiers PDF dans `public/documents/`. Un tableau vide masque la section Téléchargements.

### Questions fréquentes

Fichier : `contenu/faq.json`. Tableau d'objets `{ id, lang, question, reponse, ordre }`, affichés en accordéons sur la page Admission. Les réponses doivent reprendre uniquement des faits publiés ailleurs sur le site (démarche, secrétariat, régie des finances) : rien d'inventé. Un tableau vide masque la section.

### Galerie

Fichier : `contenu/galerie.json`. Tableau d'albums, chacun avec un titre, une date et une liste `media` (url, legende, credits, type). Les photographies doivent être réelles, légendées et diffusées avec l'accord des personnes visibles. Un tableau vide masque la galerie.

### Frise chronologique

Fichier : `contenu/chronologie.json`. Tableau d'objets `{ id, lang, annee, titre, texte, ordre }`. La frise ne s'affiche que sur les pages dont le frontmatter Markdown porte `chronologie: true` (aujourd'hui : Le Centre). Les repères doivent correspondre à des faits officiels (textes réglementaires, dates confirmées par la direction) : rien d'inventé. Un tableau vide masque la section.

### Image de partage et favicons

L'image de partage et les icônes sont des visuels typographiques aux couleurs du Centre. Pour les régénérer après modification des SVG sources :

```bash
node scripts/gen-icomes.mjs
```

Pour remplacer l'image de partage par une photographie réelle, déposer le fichier dans `public/` et mettre à jour la référence dans `src/layouts/BaseLayout.astro`.

## Formulaires et anti-spam

Deux formulaires sont en service : pré-inscription (page Admission) et contact (page Contact), avec consentement explicite à la politique de confidentialité.

- Validation côté navigateur et côté serveur, dans la langue de la page.
- Anti-spam discret, sans CAPTCHA visible ni service tiers : un champ piège invisible et un contrôle de durée. Un envoi trop rapide est rejeté.
- Le site fonctionne sans JavaScript : l'envoi est traité par la fonction et renvoie une page d'accusé de réception. Avec JavaScript, la confirmation s'affiche sans rechargement.
- Chaque demande valide est archivée dans un stockage privé (Vercel Blob) lorsque `BLOB_READ_WRITE_TOKEN` est configuré, puis transmise à `FORMS_WEBHOOK_URL` si défini. Les pannes d'archivage ou de webhook sont journalisées dans les logs du déploiement. La liste des demandes déposées est consultable par la direction sur `/api/demandes` avec `Authorization: Bearer <ADMIN_TOKEN>` ; le contenu d'une demande s'obtient via `/api/demandes?fichier=demandes/<type>/<nom>.json`. Sans `ADMIN_TOKEN`, la route n'existe pas.

## Configuration du nom de domaine

Le domaine définitif doit être confirmé par la direction. La valeur par défaut est `https://cmpj-littoral.cm`.

Pour l'ajuster, copier `.env.example` en `.env` et renseigner :

```
PUBLIC_SITE_URL=https://domaine-definitif.cm
FORMS_WEBHOOK_URL=
BLOB_READ_WRITE_TOKEN=
ADMIN_TOKEN=
```

`BLOB_READ_WRITE_TOKEN` est fourni par Vercel dès qu'un magasin Blob est rattaché au projet ; il active l'archivage privé des demandes. `ADMIN_TOKEN` protège la consultation de la liste des demandes.

Cette variable alimente les URL canoniques, le sitemap et les métadonnées Open Graph. Le fichier `.env` n'est pas versionné.

### Faire pointer le domaine .cm

1. Créer le projet Vercel et déployer (voir ci-dessous).
2. Dans le tableau de bord Vercel, ouvrir « Settings » puis « Domains » et ajouter le domaine .cm.
3. Chez le registraire .cm, créer l'enregistrement demandé par Vercel (un `CNAME` vers `cname.vercel-dns.com` pour un sous-domaine, ou un enregistrement `A`/`ALIAS` pour le domaine racine).
4. Laisser Vercel émettre le certificat HTTPS. Ne pas activer le site avant que le certificat soit valide.

## Déploiement sur Vercel

Depuis le tableau de bord Vercel :

1. Connecter le dépôt Git du projet.
2. Framework preset : Astro. Commande de build : `npm run build`.
3. Variables d'environnement : `PUBLIC_SITE_URL` (domaine canonique) et `FORMS_WEBHOOK_URL` (réceptacle des formulaires, laisser vide en attendant).

En local avec l'interface en ligne de commande :

```bash
npm i -g vercel
vercel          # liaison au projet au premier lancement
vercel --prod   # déploiement en production
```

Le build produit `.vercel/output` (statique + fonctions serverless pour les deux formulaires). Les en-têtes de sécurité et le cache sont définis dans `public/_headers`. Le fichier `public/robots.txt` déclare l'emplacement du sitemap.

## Ajout d'une seconde langue

Le site est conçu pour l'anglais mais ne l'active pas. La langue courante est fixée dans `contenu/site.json` (`langue_active: "fr"`, `langues_disponibles: ["fr"]`). Pour activer une langue, prévoir un jeu de fichiers par langue dans `contenu/` et ajouter l'identifiant à `langues_disponibles`. Rien ne s'affiche tant que les textes correspondants n'existent pas.

## Contrôle qualité

Le rapport de contrôle (`RAPPORT_CONTROLE.md`) consigne les poids de pages, les vérifications d'accessibilité et les tests effectués à la livraison.
