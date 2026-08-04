# Présentation du projet — Shelfspace

## Problème
Les lecteurs peuvent découvrir des livres sur plusieurs plateformes, mais ont besoin d’un espace simple pour organiser les ouvrages qu’ils souhaitent lire, suivent actuellement ou ont terminés.

## Solution
Shelfspace permet de rechercher le catalogue Google Books, d’ajouter un ouvrage dans une bibliothèque personnelle, d’enregistrer son statut, une note et un favori.

## Choix techniques
- **Next.js + TypeScript** : application full-stack dans un seul dépôt et types explicites.
- **Google Books API** : source externe riche en métadonnées et couvertures.
- **Supabase** : base PostgreSQL cloud rapide à configurer et adaptée au déploiement Vercel.
- **Route Handler Next.js** : normalisation de la réponse Google et gestion centralisée des erreurs.
- **CSS natif** : contrôle visuel précis sans multiplier les dépendances.

## UX/UI et accessibilité
- Mise en page responsive
- Labels accessibles et navigation clavier
- Message `aria-live` après les actions
- Squelettes de chargement
- États d’erreur et de liste vide
- Confirmation avant suppression
- Désactivation des boutons pendant les opérations

## Limites
La version de démonstration n’a pas de comptes utilisateurs. Les politiques Supabase sont donc publiques. Une version de production utiliserait Supabase Auth et une politique RLS par utilisateur.

## Utilisation de l’agent IA
L’agent a été utilisé pour proposer l’architecture, produire des composants par étapes, expliquer les choix, vérifier les erreurs possibles et préparer la documentation. Les changements doivent être relus, testés et compris avant validation.
