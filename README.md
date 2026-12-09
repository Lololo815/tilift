# Tilift

Site gratuit de musculation : chaque membre crée son compte, répond à 12 questions et reçoit un programme sur mesure, qu'il peut modifier. Carnet de séance (charges, répétitions), records, courbes, poids et mensurations, conseils de nutrition et de récupération. Espace coach réservé à l'administrateur.

- Site statique, sans étape de construction : HTML, CSS et JavaScript (modules).
- Comptes et données : Firebase (Authentication + Cloud Firestore, offre gratuite Spark).
- Hébergement : Vercel (offre gratuite Hobby).
- Hors connexion : les pages et les photos restent sur le téléphone (service worker) et les séances notées sans réseau partent dès que la connexion revient.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page d'entrée de l'appli |
| `js/config.js` | Configuration Firebase du projet (à remplir) |
| `js/app.js` | Routeur, mise en page, chargement du compte |
| `js/store.js` | Comptes et base de données |
| `js/gen.js` | Générateur de programme (règles, sans IA) |
| `js/data/exos.js` | Bibliothèque d'exercices |
| `js/data/tilou.js` | Programme personnel du coach (installé seulement dans son compte) |
| `js/views/*.js` | Pages de l'appli |
| `firestore.rules` | Règles de sécurité de la base (à copier dans la console Firebase) |
| `vercel.json` | En-têtes de sécurité et de cache |
| `sw.js` | Fonctionnement hors connexion |

## Mise en ligne

1. **Firebase** (console.firebase.google.com) : créer le projet, puis
   - Authentication > Méthode de connexion : activer **Adresse e-mail/Mot de passe** ;
   - Firestore Database : créer la base (mode production, région Europe) ;
   - Firestore Database > Règles : coller le contenu de `firestore.rules`, puis Publier ;
   - Paramètres du projet > Vos applications : ajouter une application Web et copier la configuration dans `js/config.js`.
2. **Vercel** : importer le dépôt GitHub (préréglage « Other », aucune commande de construction). Chaque envoi sur `main` met le site à jour.
3. **Firebase > Authentication > Paramètres > Domaines autorisés** : ajouter l'adresse Vercel (par exemple `tilift.vercel.app`).
4. Sur le site : créer son compte, puis **Compte > Devenir administrateur** (le premier compte qui clique le devient, définitivement), puis **Espace coach > Code coach**.

## Tests en local

Avec les émulateurs Firebase (aucune donnée réelle) :

```sh
firebase emulators:start --only auth,firestore --project demo-tilift
npx http-server -p 5173 -c-1
# puis ouvrir http://localhost:5173/?emu=1
```

## Crédits

- Photos d'exercices : [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domaine public, Unlicense).
- Polices : Alfa Slab One et Barlow (SIL Open Font License, textes dans `fonts/`).
- Firebase JavaScript SDK (Apache 2.0), regroupé dans `js/vendor/firebase.js`.
