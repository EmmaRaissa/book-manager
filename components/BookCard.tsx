import type { BookSearchResult } from "@/types/book";

interface BookCardProps {
  book: BookSearchResult;
}

const DESCRIPTION_MAX_LENGTH = 200;

/**
 * Coupe la description à DESCRIPTION_MAX_LENGTH caractères (+ ellipsis) pour
 * garder une hauteur de carte homogène dans la liste de résultats.
 * @param description - texte brut de Google Books, ou null si absent.
 * @returns texte tronqué, texte intact s'il tient déjà, ou null.
 */
function truncateDescription(description: string | null): string | null {
  if (!description) return null;
  if (description.length <= DESCRIPTION_MAX_LENGTH) return description;
  return `${description.slice(0, DESCRIPTION_MAX_LENGTH).trimEnd()}…`;
}

/**
 * Carte d'un résultat de recherche Google Books.
 * Rendue en <li> car toujours utilisée dans le <ul> fourni par BookList.
 */
export function BookCard({ book }: BookCardProps) {
  const authorLabel =
    book.authors.length > 0 ? book.authors.join(", ") : "Auteur inconnu";
  const description = truncateDescription(book.description);

  return (
    <li className="book-card">
      {book.coverUrl ? (
        <img
          src={book.coverUrl}
          alt={`Couverture de ${book.title}`}
          className="book-card__cover"
          loading="lazy"
        />
      ) : (
        <div
          className="book-card__cover book-card__cover--placeholder"
          aria-hidden="true"
        />
      )}
      <div className="book-card__content">
        <h3 className="book-card__title">{book.title}</h3>
        <p className="book-card__author">{authorLabel}</p>
        {book.publishedDate && (
          <p className="book-card__date">{book.publishedDate}</p>
        )}
        {description && <p className="book-card__description">{description}</p>}
      </div>
    </li>
  );
}
