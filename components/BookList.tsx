import type { ReactNode } from "react";

export type ListStatus = "idle" | "loading" | "error" | "success";

interface BookListProps<T> {
  status: ListStatus;
  errorMessage: string | null;
  items: T[];
  emptyMessage: string;
  renderItem: (item: T) => ReactNode;
}

/**
 * Liste générique pilotée par état (chargement/erreur/vide/succès), partagée
 * entre les résultats de recherche et la bibliothèque : seul le rendu de
 * chaque élément diffère (BookCard vs LibraryBookCard), la mécanique d'état
 * et la région aria-live restent communes.
 */
export function BookList<T>({
  status,
  errorMessage,
  items,
  emptyMessage,
  renderItem,
}: BookListProps<T>) {
  return (
    <div className="book-list" aria-live="polite">
      {status === "loading" && (
        <p className="book-list__status">Chargement…</p>
      )}

      {status === "error" && (
        <p className="book-list__status book-list__status--error" role="alert">
          {errorMessage ?? "Une erreur est survenue."}
        </p>
      )}

      {status === "success" && items.length === 0 && (
        <p className="book-list__status">{emptyMessage}</p>
      )}

      {status === "success" && items.length > 0 && (
        <ul className="book-list__results">{items.map(renderItem)}</ul>
      )}
    </div>
  );
}
