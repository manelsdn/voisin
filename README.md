# Voisin d'Or

**Petits services. Grands liens.**

Voisin d'Or met en relation des jeunes du quartier avec des personnes âgées et leurs proches pour des petits services du quotidien : courses, ménage, bricolage, informatique, jardinage, cuisine, compagnie, sorties, papiers, animaux.

| Site | Lien | Contenu |
|---|---|---|
| **Application** | [voisin-dor-app.vercel.app](https://voisin-dor-app.vercel.app) | L'application, pensée pour le téléphone |
| **Site vitrine** | [voisin-dor-site.vercel.app](https://voisin-dor-site.vercel.app) | Présentation, vidéo, fonctionnement, FAQ, contact |

![Aperçu de l'application sur téléphone](docs/captures/apercu.png)

---

## Sommaire

- [Le besoin](#le-besoin)
- [Ce que fait l'application](#ce-que-fait-lapplication)
- [Stack technique](#stack-technique)
- [API](#api)
- [Intelligence artificielle](#intelligence-artificielle)
- [Gestion de projet](#gestion-de-projet)
- [Organisation du dépôt](#organisation-du-dépôt)
- [Lancer le projet](#lancer-le-projet)
- [Tests](#tests)
- [Données personnelles](#données-personnelles)
- [Équipe](#équipe)

---

## Le besoin

Beaucoup de personnes âgées ont besoin d'un coup de main ponctuel sans vouloir passer par une entreprise de services. De leur côté, beaucoup de jeunes sont prêts à aider près de chez eux. Il manque un moyen simple, rassurant et local de se trouver.

## Ce que fait l'application

Avant de commencer, on choisit son rôle : **personne âgée**, **proche accompagnateur** ou **jeune volontaire**.

| Personne âgée ou proche | Jeune volontaire |
|---|---|
| Trouver un jeune près de chez soi, sur une carte ou en liste | Publier son annonce : ce qu'il sait faire et ses créneaux |
| Chercher en parlant : « des courses samedi matin » | Voir les besoins du quartier sur une carte ou en liste |
| Publier un besoin, avec une ou plusieurs dates | Proposer son aide sur un besoin |
| Envoyer une demande à un jeune précis | Accepter ou refuser une demande |
| Suivre ses demandes et laisser un avis | Suivre ses missions |
| Échanger par messagerie | Échanger par messagerie |

Un proche peut gérer les demandes à la place de la personne âgée qu'il accompagne.

## Stack technique

| Outil | Rôle dans l'application |
|---|---|
| **React** | Interface de l'application (écrans, formulaires, navigation) |
| **Supabase** | Base de données (utilisateurs, demandes, besoins, messages), connexion par e-mail et stockage des photos, hébergé à Paris |
| **Vercel** | Mise en ligne de l'application, automatique à chaque `git push` sur `main`. Le site vitrine (`landing/`) est aussi hébergé sur Vercel |
| **Leaflet + OpenStreetMap** | Carte du quartier avec les jeunes ou les besoins autour de soi |
| **Web Speech API** | Dictée vocale : on parle au lieu d'écrire |
| **Playwright** | Tests automatiques sur un écran de téléphone |


## API

### L'API de Voisin d'Or

L'API de l'application est décrite dans [`specs/openapi.yaml`](specs/openapi.yaml) (format OpenAPI 3), avec 21 routes regroupées par thème :

| Thème | Exemples de routes |
|---|---|
| Utilisateurs | `POST /auth/lien-connexion`, `GET /users/{id}`, `GET /users/{id}/beneficiaires` |
| Annonces et services | `GET /services`, `POST /users/{id}/services`, `POST /users/{id}/disponibilites` |
| Recherche | `GET /jeunes` (par service, distance et date) |
| Demandes et rendez-vous | `POST /demandes-service`, `PATCH /demandes-service/{id}`, `GET /rendez-vous/{id}` |
| Messagerie | `GET` et `POST /demandes-service/{id}/messages` |
| Avis et favoris | `POST /rendez-vous/{id}/avis`, `POST /users/{id}/favoris` |
| Médias, IA, infos locales | `POST /medias`, `POST /ia/presentation`, `GET /infos-locales`, `GET /geocodage` |

Dans l'application, ces données passent par **Supabase**, qui fournit automatiquement une API REST sur les tables de la base. Le code l'appelle avec la bibliothèque `supabase-js`. Les règles de sécurité de la base (Row Level Security, dans [`supabase/migrations/`](supabase/migrations/)) décident qui peut lire ou modifier quoi. La clé utilisée dans l'application est la clé publique de Supabase, faite pour être visible côté navigateur.

### Les API externes

| API | Rôle | Clé |
|---|---|---|
| **API Adresse** (data.gouv.fr) | Transforme l'adresse en position pour calculer les distances, partout en France | Aucune |
| **Open-Meteo** | Météo du jour du service, affichée sur le détail d'une demande | Aucune |
| **Overpass** (OpenStreetMap) | Commerces et pharmacies à moins d'1 km, affichés sur le détail d'une demande | Aucune |
| **Tuiles OpenStreetMap** | Fond de la carte du quartier | Aucune |
| **Web Speech API** (navigateur) | Reconnaissance de la voix pour la dictée | Aucune |

Un petit **worker Cloudflare** ([`workers/`](workers/)) peut servir d'intermédiaire vers l'API Adresse : c'est la route `GET /geocodage`. Il n'est utilisé que si la variable `REACT_APP_WORKER_URL` est définie. Sinon, l'application appelle directement l'API Adresse.

## Intelligence artificielle

- **Dans l'application** : la dictée vocale utilise la reconnaissance vocale du téléphone, un modèle d'IA (Google sur Android, Apple sur iPhone). La personne dit « J'ai besoin de quelqu'un pour mes courses samedi à 10h » et le texte apparaît.
- **Compréhension de la demande** : le texte dicté est ensuite analysé par notre propre code pour trouver le service, la précision, le jour et l'heure. Les champs du formulaire se remplissent alors tout seuls. Nous avons choisi des règles écrites par nous plutôt qu'un service d'IA externe : ça marche sans abonnement, et les messages des personnes âgées ne sont pas envoyés à une entreprise.
- **Pendant le projet** : nous avons utilisé l'IA comme assistant pour le code, la génération des illustrations et la préparation de la vidéo. Chaque proposition a été relue, testée et corrigée par l'équipe.

## Gestion de projet

- **User stories** : [`specs/user-stories.md`](specs/user-stories.md), suivies dans les **issues GitHub**
- **Maquettes** : réalisées directement en HTML dans [`design/`](design/), voir [Pourquoi des maquettes en HTML](#pourquoi-des-maquettes-en-html)
- **Conception** : diagramme UML ([`specs/uml.png`](specs/uml.png)) et description de l'API ([`specs/openapi.yaml`](specs/openapi.yaml))
- **Site vitrine** : [voisin-dor-site.vercel.app](https://voisin-dor-site.vercel.app), code dans [`landing/`](landing/)

### Pourquoi des maquettes en HTML

Figma reste l'outil de maquette le plus courant, et nous l'utilisons sur la plupart de nos autres projets. Il peut d'ailleurs être relié à des assistants de code comme Claude ou Codex. Pour Voisin d'Or, nous avons choisi de faire les maquettes directement en HTML, une pratique de plus en plus répandue avec les outils d'IA :

- **Les développeurs reprennent le code** : la maquette est déjà une page web. Les couleurs, les espacements et les composants passent dans l'application sans être redessinés.
- **On teste sur un vrai téléphone** : il suffit d'ouvrir la page pour voir la taille réelle des textes et des boutons, et vérifier que tout reste lisible et facile à toucher.
- **La même charte partout** : les couleurs (jaune `#FFC145`, aubergine `#2A2140`) et la police Nunito des maquettes sont reprises telles quelles dans l'application, donc elles ne s'écartent pas l'une de l'autre au fil du projet.
- **On itère plus vite** : un retour du PO ou un test utilisateur se corrige en quelques lignes, puis se voit tout de suite.

## Organisation du dépôt

| Dossier | Contenu |
|---|---|
| `src/` | Code de l'application React |
| `public/` | Images, illustrations, logos |
| `supabase/` | Schéma de la base (tables, règles de sécurité, photos) |
| `specs/` | User stories, UML, OpenAPI, données fictives |
| `design/` | Dossier de conception en HTML : maquettes, charte, Lean Canvas, roadmap |
| `landing/` | Site vitrine ([en ligne](https://voisin-dor-site.vercel.app)) |
| `tests/` | Tests Playwright |
| `docs/` | Guide technique et captures |
| `workers/` | Worker Cloudflare (adresse vers position) |

## Lancer le projet

```bash
npm install
npm start
```

L'application s'ouvre sur `http://localhost:3000`.

**Mode test** (sans base de données : tout est enregistré dans le navigateur, et l'application démarre avec les utilisateurs fictifs de `specs/donnees.json`, par exemple `camille.moreau@exemple.fr` ou `lucas.martin@exemple.fr`) :

```bash
# macOS / Linux
REACT_APP_MODE=test npm start

# Windows (PowerShell)
$env:REACT_APP_MODE="test"; npm start
```

**Avec Supabase**, définir ces variables dans Vercel ou dans un fichier `.env.local` :

```
REACT_APP_BACKEND=supabase
REACT_APP_SUPABASE_URL=https://<projet>.supabase.co
REACT_APP_SUPABASE_KEY=<clé publishable>
```

Pour passer par le worker Cloudflare, ajouter aussi `REACT_APP_WORKER_URL=<adresse du worker>`.

Importer les données fictives dans Supabase :

```bash
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run donnees:supabase
```

## Tests

81 tests automatiques couvrent les parcours principaux : inscription, choix du rôle, recherche, carte, demande, besoin, annonce, messagerie, dictée vocale et accessibilité. Ils tournent sur un écran de téléphone.

```bash
npx playwright install chromium
npx playwright test -c tests/playwright.config.js
```

Le rapport HTML se trouve dans `tests/resultats/rapport/`.

## Données personnelles

- L'adresse n'est jamais affichée : seule une distance approximative est visible.
- Le numéro de téléphone ne s'affiche que pendant un service accepté.
- Les données sont hébergées dans l'Union européenne (Supabase, région Paris).

## Équipe

| Rôle | Membre |
|---|---|
| Product Owner | Manel SAADANE |
| Designer | Sofiane TADIMI |
| Développement | Youmna AHAMEDALI et Sara OUABOU |
