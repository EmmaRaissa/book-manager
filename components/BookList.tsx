import type { BookSearchResult } from "@/types/book";
import { BookCard, type AddState } from "./BookCard";

export type SearchStatus = "idle" | "loading" | "error" | "success";

interface BookListProps {
  status: SearchStatus;
  errorMessage: string | null;
  books: BookSearchResult[];
  addStates: Record<string, AddState>;
  addErrorMessages: Record<string, string>;
  onAdd: (book: BookSearchResult) => void;
}

/**
 * Affiche le résultat de la recherche selon son état (chargement, erreur,
 * liste vide, liste de résultats). Porte la région aria-live qui annonce
 * ces changements aux lecteurs d'écran.
 */
export function BookList({
  status,
  errorMessage,
  books,
  addStates,
  addErrorMessages,
  onAdd,
}: BookListProps) {
  return (
    <div className="book-list" aria-live="polite">
      {status === "loading" && (
        <p className="book-list__status">Recherche en cours…</p>
      )}

      {status === "error" && (
        <p className="book-list__status book-list__status--error" role="alert">
          {errorMessage ?? "Une erreur est survenue."}
        </p>
      )}

      {status === "success" && books.length === 0 && (
        <p className="book-list__status">
          Aucun résultat pour cette recherche.
        </p>
      )}

      {status === "success" && books.length > 0 && (
        <ul className="book-list__results">
          {books.map((book) => (
            <BookCard
              key={book.googleBookId}
              book={book}
              addState={addStates[book.googleBookId] ?? "idle"}
              addErrorMessage={addErrorMessages[book.googleBookId] ?? null}
              onAdd={onAdd}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
