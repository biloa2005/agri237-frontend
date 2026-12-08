# Terrea - Frontend

Terrea est l’interface web de la plateforme agricole **Agri237**. Elle accompagne les utilisateurs dans la publication et la consultation d’annonces agricoles, le suivi financier de leur exploitation, les échanges entre membres et l’utilisation d’un assistant agricole alimenté par le backend.

## Fonctionnalités

- **Authentification** : inscription, connexion, connexion Google, récupération de mot de passe et gestion de session JWT.
- **Marché agricole** : recherche d’annonces, filtres, catégories, publication de produits avec photo, fiche détaillée et avis sur les agriculteurs.
- **Finances** : suivi des recettes, dépenses et bilan d’exploitation en FCFA, avec filtres sur les opérations.
- **Santé des cultures** : conseils de conservation et d’observation des cultures, avec redirection vers l’assistant.
- **Messagerie** : conversations entre utilisateurs, historique des messages et partage d’images.
- **Assistant agricole** : création de sessions, historique des échanges et interactions avec le chatbot backend.
- **Administration** : interface réservée aux administrateurs pour créer, modifier et supprimer les catégories du marché.
- **Responsive** : navigation adaptée aux écrans desktop et mobiles.

## Stack technique

- React 19
- TypeScript
- Vite 8
- React Router DOM 7
- Tailwind CSS 4
- Lucide React
- Oxlint

## Prérequis

- Node.js 20 ou supérieur
- npm
- Une instance de l’API Agri237 accessible

## Installation

```bash
git clone <url-du-depot>
cd agri237-frontend
npm install
```

## Configuration

L’adresse du backend est configurée avec la variable `VITE_API_URL`.

```bash
# .env
VITE_API_URL=http://localhost:3000
```

La valeur par défaut du projet est également `http://localhost:3000` si la variable n’est pas définie.

Le backend doit notamment exposer les routes décrites dans `instruction/swagger.yaml`, dont l’authentification, les annonces, les catégories, les finances, les avis, les conversations, les messages et le chatbot.

## Démarrage

```bash
npm run dev
```

Application disponible par défaut sur `http://localhost:5173`.

## Scripts disponibles

```bash
npm run dev      # lance le serveur de développement Vite
npm run build    # vérifie TypeScript puis construit l’application
npm run lint     # lance Oxlint
npm run preview  # prévisualise le build de production
```

## Structure du projet

```text
src/
├── api/                 # Client HTTP et appels aux API
├── components/
│   ├── app/             # Navigation, shell et composants d’interface
│   └── auth/            # Protection des routes et redirection selon le rôle
├── context/             # Contexte d’authentification
├── pages/
│   ├── app/             # Marché, finances, santé, messagerie et assistant
│   ├── auth/            # Connexion, inscription et réinitialisation
│   └── admin/           # Administration des catégories
├── App.tsx              # Configuration du routage
├── App.css              # Styles applicatifs
├── index.css            # Styles globaux
└── main.tsx             # Point d’entrée React
```

## Routes principales

| Route | Accès | Description |
|---|---|---|
| `/auth` ou `/login` | Public | Connexion et inscription |
| `/mot-de-passe-oublie` | Public | Demande ou traitement de réinitialisation |
| `/auth/callback` | Public | Retour de l’authentification Google |
| `/app` | `USER` ou `ADMIN` | Marché agricole |
| `/app/finances` | `USER` ou `ADMIN` | Gestion financière |
| `/app/sante` | `USER` ou `ADMIN` | Conseils pour les cultures |
| `/app/messages` | `USER` ou `ADMIN` | Messagerie |
| `/app/assistant` | `USER` ou `ADMIN` | Assistant agricole |
| `/app/annonces/new` | `USER` ou `ADMIN` | Publication d’une annonce |
| `/app/annonces/:id` | `USER` ou `ADMIN` | Détail d’une annonce |
| `/admin` | `ADMIN` | Gestion des catégories |

Les routes utilisateur sont protégées par un jeton JWT conservé dans le navigateur. Les accès administrateur sont également vérifiés côté frontend selon le rôle `ADMIN` reçu par l’API.

## API et authentification

Le client centralisé [src/api/client.ts](src/api/client.ts) :

- ajoute automatiquement le header `Authorization: Bearer <token>` aux requêtes authentifiées ;
- accepte les réponses JSON et texte ;
- conserve les messages et erreurs serveur lorsqu’ils sont disponibles ;
- prend en charge les requêtes avec `FormData` pour les photos et images.

Le token JWT et l’utilisateur courant sont stockés sous les clés `agri_token` et `agri_user` dans `localStorage`.

## Construction

```bash
npm run build
npm run preview
```

Le résultat de production est généré dans `dist/`.

## Documentation API

La spécification OpenAPI disponible dans `instruction/swagger.yaml` décrit les contrats attendus du backend Express.js / TypeScript / Prisma / PostgreSQL associé à cette interface.

## Conventions

- les routes utilisateur passent sous `/app` ;
- les appels métier sont centralisés dans `src/api/` ;
- les données API sont normalisées dans `agri.api.ts` pour prendre en compte plusieurs formes de réponse ;
- les états de chargement, d’erreur et les pages vides sont gérés avec les composants de `src/components/app/ui.tsx`.
