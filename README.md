# DAEDALUS, site vitrine

Site statique (HTML, CSS, JavaScript), sans étape de compilation. Il se met en ligne tel quel sur Vercel, Netlify ou GitHub Pages.

## Pages

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page d’accueil (direction « Faisceau ») avec le calculateur de temps |
| `besoin.html` | Questionnaire en 8 étapes, envoi de la demande puis réservation du créneau |
| `mentions-legales.html` | Mentions légales |
| `confidentialite.html` | Politique de confidentialité |

## À compléter

Tout se remplit dans **`assets/js/a-completer.js`** : tarif, rôles, SIRET, contacts, numéro WhatsApp, photos, mentions légales.
Une valeur vide s’affiche sur le site comme un espace vide en pointillés.

Les photos vont dans `assets/img/` (carrées, 600 × 600 px minimum), puis leur chemin dans `photo_hippolyte` et `photo_gabriel`.

## Branchements

Dans le même fichier :

- **`firebaseProjet` / `firebaseCle`** : déjà remplis. Chaque demande du questionnaire est créée comme fiche « Nouveau lead · Site externe » dans Clients & CRM de l’app interne (collection Firestore `clients`). Les règles Firestore (dépôt DAEDALUS-app-, fichier `firestore.rules`) n’autorisent le site qu’à créer une fiche, jamais à lire.
- **`webhook`** (optionnel, si Firebase n’est pas utilisé) : l’adresse de votre application interne qui reçoit chaque demande, en `POST` JSON. Champs envoyés : `source`, `date`, `pour`, `activite`, `taches`, `description`, `minutes_par_tache`, `fois_par_semaine`, `heures_par_an`, `outils`, `outils_autre`, `prenom`, `nom`, `email`, `entreprise`, `telephone`, `consentement`. L’application doit accepter les requêtes venant du domaine du site (CORS). Sans webhook, rien n’est envoyé (la demande s’affiche dans la console du navigateur).
- **`reservation`** : le lien de votre page de prise de rendez-vous synchronisée avec vos agendas (Cal.com, agenda de réservation Google Agenda, Calendly…). Elle s’affiche à la dernière étape, avec le nom et l’e-mail pré-remplis quand l’outil le permet. Sans lien, la dernière étape indique que vous recontactez la personne par e-mail.

## Voir le site en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Mettre en ligne sur Vercel

1. Importer ce dépôt sur vercel.com (Add New → Project).
2. Framework : « Other », aucune commande de build, dossier racine `/`.
3. Déployer, puis ajouter votre nom de domaine.

## Choix techniques

- Polices Funnel Display et Funnel Sans (licence OFL) hébergées dans `assets/fonts/` : aucun appel à Google, donc pas de transfert d’adresse IP vers un tiers.
- Aucun cookie, aucun outil de mesure d’audience.
- Le questionnaire garde la saisie dans le navigateur (`localStorage`) pour reprendre là où on s’est arrêté.
