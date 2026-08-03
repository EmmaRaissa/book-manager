// Statuts de lecture possibles, alignés sur la contrainte CHECK de supabase/schema.sql.
export type BookStatus = "to_read" | "reading" | "finished";

// Résultat de recherche Google Books normalisé, avant tout ajout à la bibliothèque.
export interface BookSearchResult {
  googleBookId: string;
  title: string;
  author: string | null;
  description: string | null;
  coverUrl: string | null;
}

// Livre persistant dans public.books (Supabase), incluant les champs propres à l'utilisateur.
export interface LibraryBook extends BookSearchResult {
  id: string;
  status: BookStatus;
  isFavorite: boolean;
  personalNote: string | null;
  createdAt: string;
  updatedAt: string;
}
