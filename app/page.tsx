"use client";

import { useState } from "react";
import { BookSearchForm } from "@/components/BookSearchForm";
import { BookList, type SearchStatus } from "@/components/BookList";
import type { BookSearchResult } from "@/types/book";

const GENERIC_ERROR_MESSAGE =
  "Le service de recherche est momentanément indisponible.";

export default function Home() {
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Lance la recherche et fait correspondre chaque issue possible de la route
  // (succès, erreur applicative, erreur réseau) à un des 4 états gérés par BookList.
  async function handleSearch(query: string) {
    setStatus("loading");
    setErrorMessage(null);

    try {
      const response = await fetch(
        `/api/books/search?q=${encodeURIComponent(query)}`,
      );
      const payload = (await response.json()) as {
        books?: BookSearchResult[];
        message?: string;
      };

      if (!response.ok) {
        setStatus("error");
        setErrorMessage(payload.message ?? GENERIC_ERROR_MESSAGE);
        return;
      }

      setResults(payload.books ?? []);
      setStatus("success");
    } catch (error) {
      console.error("Recherche de livres échouée :", error);
      setStatus("error");
      setErrorMessage(GENERIC_ERROR_MESSAGE);
    }
  }

  return (
    <main className="page">
      <h1>Shelfspace</h1>
      <p className="page__intro">
        Recherchez un livre par titre ou auteur pour l&apos;ajouter à votre
        bibliothèque personnelle.
      </p>

      <BookSearchForm
        onSearch={handleSearch}
        isLoading={status === "loading"}
      />
      <BookList status={status} errorMessage={errorMessage} books={results} />
    </main>
  );
}
