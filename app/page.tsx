"use client";

import { useState } from "react";
import { BookSearchForm } from "@/components/BookSearchForm";
import { BookList, type SearchStatus } from "@/components/BookList";
import type { AddState } from "@/components/BookCard";
import { supabase } from "@/lib/supabase";
import type { BookSearchResult } from "@/types/book";

const GENERIC_ERROR_MESSAGE =
  "Le service de recherche est momentanément indisponible.";
const ADD_ERROR_MESSAGE = "Impossible d'ajouter ce livre à la bibliothèque.";
const DUPLICATE_ERROR_MESSAGE = "Ce livre est déjà dans votre bibliothèque.";

export default function Home() {
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [addStates, setAddStates] = useState<Record<string, AddState>>({});
  const [addErrorMessages, setAddErrorMessages] = useState<
    Record<string, string>
  >({});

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

  // Insère le livre dans Supabase. `authors` (tableau natif Google) n'est
  // joint en une chaîne unique qu'à cet instant, car la colonne `author` de
  // public.books est un texte simple (cf. types/book.ts).
  async function handleAddToLibrary(book: BookSearchResult) {
    setAddStates((current) => ({ ...current, [book.googleBookId]: "adding" }));

    const { error } = await supabase.from("books").insert({
      google_book_id: book.googleBookId,
      title: book.title,
      author: book.authors.join(", ") || null,
      description: book.description,
      cover_url: book.coverUrl,
      status: "to_read",
    });

    if (error) {
      console.error("Ajout du livre échoué :", error);
      // 23505 = violation de contrainte unique Postgres (google_book_id déjà présent).
      const message =
        error.code === "23505" ? DUPLICATE_ERROR_MESSAGE : ADD_ERROR_MESSAGE;
      setAddStates((current) => ({ ...current, [book.googleBookId]: "error" }));
      setAddErrorMessages((current) => ({
        ...current,
        [book.googleBookId]: message,
      }));
      return;
    }

    setAddStates((current) => ({ ...current, [book.googleBookId]: "added" }));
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
      <BookList
        status={status}
        errorMessage={errorMessage}
        books={results}
        addStates={addStates}
        addErrorMessages={addErrorMessages}
        onAdd={handleAddToLibrary}
      />
    </main>
  );
}
