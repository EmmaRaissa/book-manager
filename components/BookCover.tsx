interface BookCoverProps {
  src: string | null;
  title: string;
}

/**
 * Couverture partagée entre BookCard (recherche) et LibraryBookCard
 * (bibliothèque), avec un placeholder visuel quand Google Books ne fournit
 * pas d'image.
 */
export function BookCover({ src, title }: BookCoverProps) {
  if (!src) {
    return (
      <div className="book-cover book-cover--placeholder" aria-hidden="true" />
    );
  }

  return (
    <img
      src={src}
      alt={`Couverture de ${title}`}
      className="book-cover"
      loading="lazy"
    />
  );
}
