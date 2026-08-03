import type { BookSearchResult } from "@/types/book";

export type AddState = "idle" | "adding" | "added" | "error";

interface BookCardProps {
  book: BookSearchResult;
  addState: AddState;
  addErrorMessage: string | null;
  onAdd: (book: BookSearchResult) => void;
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

const ADD_BUTTON_LABEL: Record<AddState, string> = {
  idle: "Ajouter à ma bibliothèque",
  adding: "Ajout…",
  added: "Ajouté ✓",
  error: "Réessayer",
};

/**
 * Carte d'un résultat de recherche Google Books.
 * Rendue en <li> car toujours utilisée dans le <ul> fourni par BookList.
 */
export function BookCard({
  book,
  addState,
  addErrorMessage,
  onAdd,
}: BookCardProps) {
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

        {/* aria-label explicite : le libellé du bouton seul ("Ajouter à ma
            bibliothèque") est identique sur chaque carte, insuffisant pour
            distinguer les livres en navigation par lecteur d'écran. */}
        <button
          type="button"
          className="book-card__add"
          onClick={() => onAdd(book)}
          disabled={addState === "adding" || addState === "added"}
          aria-label={`${ADD_BUTTON_LABEL[addState]} : ${book.title}`}
        >
          {ADD_BUTTON_LABEL[addState]}
        </button>
        {addState === "error" && addErrorMessage && (
          <p className="book-card__add-error" role="alert">
            {addErrorMessage}
          </p>
        )}
      </div>
    </li>
  );
}
