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

// Livre persistant dans public.books (Supabase). Champs en snake_case car supabase-js
// renvoie directement les noms de colonnes, sans transformation : cette forme peut être
// assignée telle quelle depuis une réponse Supabase (data as LibraryBook), sans mapping.
// `author` est une colonne texte unique : on joint BookSearchResult.authors au moment
// de l'ajout à la bibliothèque.
export interface LibraryBook {
  id: string;
  google_book_id: string | null;
  title: string;
  author: string | null;
  description: string | null;
  cover_url: string | null;
  status: BookStatus;
  is_favorite: boolean;
  personal_note: string | null;
  created_at: string;
  updated_at: string;
}

// Champs modifiables d'un livre déjà en bibliothèque (statut, favori, note).
export interface BookUpdate {
  status?: BookStatus;
  is_favorite?: boolean;
  personal_note?: string | null;
}
