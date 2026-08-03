// Statuts de lecture possibles, alignés sur la contrainte CHECK de supabase/schema.sql.
export type BookStatus = "to_read" | "reading" | "finished";

// Résultat de recherche Google Books normalisé, forme native de l'API (authors en tableau,
// publishedDate propre à la recherche, non persisté en base).
export interface BookSearchResult {
  googleBookId: string;
  title: string;
  authors: string[];
  description: string | null;
  publishedDate: string | null;
  coverUrl: string | null;
}

// Livre persistant dans public.books (Supabase). `author` est une colonne texte unique :
// on joint BookSearchResult.authors au moment de l'ajout à la bibliothèque.
export interface LibraryBook {
  id: string;
  googleBookId: string | null;
  title: string;
  author: string | null;
  description: string | null;
  coverUrl: string | null;
  status: BookStatus;
  isFavorite: boolean;
  personalNote: string | null;
  createdAt: string;
  updatedAt: string;
}
