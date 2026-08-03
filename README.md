# Shelfspace — Book Manager

Shelfspace est une petite application full-stack qui permet de rechercher des livres avec Google Books, puis de gérer une bibliothèque personnelle persistante dans Supabase.

## Fonctionnalités

- Recherche par titre ou auteur via Google Books API
- Ajout d’un livre à la bibliothèque
- Modification du statut de lecture et d’une note personnelle
- Ajout/retrait des favoris
- Suppression avec confirmation
- Filtres par statut et favoris
- États de chargement, d’erreur et de contenu vide
- Interface responsive et accessible

## Stack

- Next.js App Router + TypeScript
- Route Handler `/api/books/search`
- Supabase (PostgreSQL)
- Google Books API
- CSS natif et Lucide React
- Déploiement Vercel

## Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ajoutez dans `.env.local` :

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## Base de données

1. Créez un projet Supabase.
2. Ouvrez **SQL Editor**.
3. Exécutez `supabase/schema.sql`.
4. Copiez l’URL du projet et la clé publique `anon` dans `.env.local`.

Les politiques RLS fournies sont volontairement publiques pour une démo sans authentification. En production, il faudrait ajouter Supabase Auth et associer chaque livre à un utilisateur.

## Déploiement Vercel

1. Poussez le dépôt sur GitHub.
2. Importez le dépôt dans Vercel.
3. Ajoutez les deux variables Supabase dans **Environment Variables**.
4. Lancez le déploiement.

## Architecture

```text
Navigateur
  ├─ /api/books/search → Google Books API
  └─ Supabase JS → table public.books
```

La recherche passe par un Route Handler afin de normaliser la réponse externe et de centraliser la gestion d’erreur. Les opérations CRUD de la petite démo utilisent le SDK public Supabase et les politiques RLS.

## Limites et prochaines améliorations

- Authentification et bibliothèque privée par utilisateur
- Tests unitaires et end-to-end
- Pagination des résultats Google Books
- Optimistic UI avec rollback
- Validation serveur plus poussée
- Monitoring des erreurs

## Scripts

```bash
npm run dev
npm run build
npm run start
```
