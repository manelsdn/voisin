# Guide technique · Voisin d'Or

## Installer

```bash
npm install
npx playwright install chromium
```

## Lancer l'application

```bash
npm start
```

L'application s'ouvre sur `http://localhost:3000`. Elle utilise Supabase si ces variables sont définies dans `.env.local` (ou dans Vercel) :

```
REACT_APP_BACKEND=supabase
REACT_APP_SUPABASE_URL=https://<projet>.supabase.co
REACT_APP_SUPABASE_KEY=<clé publishable>
```

### Mode test

```bash
# macOS / Linux
REACT_APP_MODE=test npm start

# Windows (PowerShell)
$env:REACT_APP_MODE="test"; npm start
```

En mode test, il n'y a pas de base de données : tout est enregistré dans le navigateur. Au premier lancement, l'application charge les utilisateurs fictifs de `specs/donnees.json` (copiés automatiquement dans `public/donnees-test.json` par `npm start`). On peut se connecter par exemple avec `camille.moreau@exemple.fr` ou `lucas.martin@exemple.fr`.

## Tests

```bash
npx playwright test -c tests/playwright.config.js
```

Les 81 tests Playwright démarrent l'application en mode test sur le port 3100, sur un écran de téléphone (Pixel 5). Les résultats sont dans `tests/resultats/` : rapport HTML dans `rapport/index.html` et résultats bruts dans `resultats.json`.

## Données fictives dans Supabase

```bash
SUPABASE_URL=https://<projet>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<clé service_role> npm run donnees:supabase
```

Le script `specs/importer-supabase.js` envoie le contenu de `specs/donnees.json` dans les tables Supabase. La clé `service_role` donne tous les droits : elle ne doit jamais être mise dans le dépôt ni dans l'application.

## Mettre en ligne

- **Application** : hébergée sur Vercel, mise en ligne automatiquement à chaque `git push` sur `main`. Les variables `REACT_APP_*` sont définies dans les réglages du projet Vercel. Le fichier `vercel.json` renvoie toutes les adresses vers `index.html` pour que la navigation fonctionne.
- **Site vitrine** : le dossier `landing/`, hébergé sur Vercel.
- **Base de données** : les tables et les règles de sécurité sont créées par les fichiers de `supabase/migrations/`, à appliquer dans l'ordre.

Adresses en ligne :

- Application : https://voisin-dor-app.vercel.app
- Site vitrine : https://voisin-dor-site.vercel.app

### Worker de géocodage (facultatif)

```bash
cd workers
npx wrangler deploy
```

Puis mettre l'adresse du worker dans `.env.local` : `REACT_APP_WORKER_URL=https://voisin-dor-api.<compte>.workers.dev`. Sans cette variable, l'application appelle directement l'API Adresse (data.gouv.fr).

## Architecture

| Partie | Outil | Rôle |
|---|---|---|
| Front | React (`src/`, `public/`) | Écrans de l'application, pensés d'abord pour le téléphone |
| Authentification | Supabase Auth | Connexion sans mot de passe, par lien envoyé par e-mail |
| Données | Supabase (PostgreSQL, région Paris) | Tables `users`, `demandes`, `rendez_vous`, `besoins`, `propositions`, `messages`, `avis`, `likes`, `commentaires` |
| Messagerie | Supabase Realtime | Nouveaux messages affichés sans recharger la page |
| Photos et fichiers | Supabase Storage | Dossier `photos` : photos de profil et fichiers envoyés (photos, documents, vocaux) |
| Règles | Row Level Security (`supabase/migrations/`) | Chacun ne modifie que ses données ; seul le jeune accepte ou refuse ; le téléphone et l'adresse ne sont visibles qu'après une demande acceptée |
| Back | Cloudflare Worker (`workers/`) | Géocodage de l'adresse en latitude / longitude (facultatif) |
| Hébergement | Vercel | Application et site vitrine |

## Modèle de données

Chaque table a la même forme : un identifiant `id` et une colonne `data` (JSON) qui contient l'objet.

- `users` : profil (prénom, nom, e-mail, téléphone, rôle, adresse, latitude, longitude). Pour un jeune : `services`, `disponibilites`, `description`, `annoncePubliee`. Pour un proche aidé : `accompagnantId`.
- `demandes` : demande envoyée à un jeune sur une date et un créneau, avec son `statut` (envoyée, acceptée, refusée, annulée, terminée).
- `rendez_vous` : créé quand le jeune accepte, avec les deux numéros de téléphone.
- `besoins` : besoin publié par une personne âgée ou un proche (service, précision, une ou plusieurs dates, texte).
- `propositions` : aide proposée par un jeune sur un besoin.
- `messages` : messages entre deux utilisateurs (texte, photo, fichier ou vocal).
- `avis`, `likes`, `commentaires` : avis après un service, « j'aime » et commentaires sur les annonces des jeunes.

Les spécifications complètes sont dans `specs/` : API (`openapi.yaml`), diagramme UML (`uml.mmd` et `uml.png`), user stories (`user-stories.md`) et données fictives (`donnees.json`).
