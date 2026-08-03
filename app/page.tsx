"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BookSearchForm } from "@/components/BookSearchForm";
import { BookList, type ListStatus } from "@/components/BookList";
import { BookCard, type AddState } from "@/components/BookCard";
import {
  LibraryBookCard,
  type LibraryActionState,
} from "@/components/LibraryBookCard";
import { supabase } from "@/lib/supabase";
import type { BookSearchResult, BookStatus, BookUpdate, LibraryBook } from "@/types/book";

const GENERIC_ERROR_MESSAGE =
  "Le service de recherche est momentanément indisponible.";
const ADD_ERROR_MESSAGE = "Impossible d'ajouter ce livre à la bibliothèque.";
const DUPLICATE_ERROR_MESSAGE = "Ce livre est déjà dans votre bibliothèque.";
const LOAD_LIBRARY_ERROR_MESSAGE = "Impossible de charger votre bibliothèque.";
const UPDATE_ERROR_MESSAGE = "Impossible de modifier ce livre.";
const DELETE_ERROR_MESSAGE = "Impossible de supprimer ce livre.";

type LibraryFilter = BookStatus | "all" | "favorites";

const LIBRARY_FILTERS: { value: LibraryFilter; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "to_read", label: "À lire" },
  { value: "reading", label: "En cours" },
  { value: "finished", label: "Terminé" },
  { value: "favorites", label: "Favoris" },
];

export default function Home() {
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [status, setStatus] = useState<ListStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [addStates, setAddStates] = useState<Record<string, AddState>>({});
  const [addErrorMessages, setAddErrorMessages] = useState<
    Record<string, string>
  >({});

  const [library, setLibrary] = useState<LibraryBook[]>([]);
  const [libraryStatus, setLibraryStatus] = useState<ListStatus>("loading");
  const [libraryErrorMessage, setLibraryErrorMessage] = useState<
    string | null
  >(null);
  const [libraryActionStates, setLibraryActionStates] = useState<
    Record<string, LibraryActionState>
  >({});
  const [libraryActionErrorMessages, setLibraryActionErrorMessages] =
    useState<Record<string, string>>({});
  const [filter, setFilter] = useState<LibraryFilter>("all");

  // Charge la bibliothèque depuis Supabase. Sert à la fois à afficher la
  // section "Ma bibliothèque" et à savoir quels résultats de recherche sont
  // déjà ajoutés (cf. addedIds plus bas).
  const loadLibrary = useCallback(async () => {
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Chargement de la bibliothèque échoué :", error);
      setLibraryStatus("error");
      setLibraryErrorMessage(LOAD_LIBRARY_ERROR_MESSAGE);
      return;
    }

    setLibrary((data ?? []) as LibraryBook[]);
    setLibraryStatus("success");
  }, []);

  useEffect(() => {
    // loadLibrary ne fait de la synchronisation avec Supabase (chargement au
    // montage), pas une cascade de rendus : la règle ne distingue pas les
    // setState après un `await` de ceux vraiment synchrones dans l'effet.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadLibrary();
  }, [loadLibrary]);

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
  // public.books est un texte simple (cf. types/book.ts). La ligne créée est
  // ajoutée directement à `library` (mise à jour optimiste) pour éviter un
  // rechargement complet de la bibliothèque.
  async function handleAddToLibrary(book: BookSearchResult) {
    setAddStates((current) => ({ ...current, [book.googleBookId]: "adding" }));

    const { data, error } = await supabase
      .from("books")
      .insert({
        google_book_id: book.googleBookId,
        title: book.title,
        author: book.authors.join(", ") || null,
        description: book.description,
        cover_url: book.coverUrl,
        status: "to_read",
      })
      .select()
      .single();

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

    setLibrary((current) => [data as LibraryBook, ...current]);
    setAddStates((current) => ({ ...current, [book.googleBookId]: "added" }));
  }

  // Modifie statut, favori ou note d'un livre déjà en bibliothèque.
  async function handleUpdateBook(id: string, update: BookUpdate) {
    setLibraryActionStates((current) => ({ ...current, [id]: "saving" }));

    const { data, error } = await supabase
      .from("books")
      .update(update)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Modification du livre échouée :", error);
      setLibraryActionStates((current) => ({ ...current, [id]: "error" }));
      setLibraryActionErrorMessages((current) => ({
        ...current,
        [id]: UPDATE_ERROR_MESSAGE,
      }));
      return;
    }

    setLibrary((current) =>
      current.map((book) => (book.id === id ? (data as LibraryBook) : book)),
    );
    setLibraryActionStates((current) => ({ ...current, [id]: "idle" }));
  }

  // Supprime un livre après confirmation explicite de l'utilisateur.
  async function handleDeleteBook(id: string) {
    const book = library.find((item) => item.id === id);
    const confirmed = window.confirm(
      `Supprimer « ${book?.title ?? "ce livre"} » de votre bibliothèque ?`,
    );
    if (!confirmed) return;

    setLibraryActionStates((current) => ({ ...current, [id]: "deleting" }));

    const { error } = await supabase.from("books").delete().eq("id", id);

    if (error) {
      console.error("Suppression du livre échouée :", error);
      setLibraryActionStates((current) => ({ ...current, [id]: "error" }));
      setLibraryActionErrorMessages((current) => ({
        ...current,
        [id]: DELETE_ERROR_MESSAGE,
      }));
      return;
    }

    setLibrary((current) => current.filter((item) => item.id !== id));
  }

  // Livres déjà en bibliothèque : sert à afficher "Ajouté ✓" sur un résultat
  // de recherche même après un rechargement de page (état dérivé de Supabase,
  // pas seulement du suivi local addStates).
  const addedIds = useMemo(
    () =>
      new Set(
        library
          .map((book) => book.google_book_id)
          .filter((id): id is string => id !== null),
      ),
    [library],
  );

  const filteredLibrary = useMemo(() => {
    if (filter === "all") return library;
    if (filter === "favorites") return library.filter((book) => book.is_favorite);
    return library.filter((book) => book.status === filter);
  }, [filter, library]);

  return (
    <main className="page">
      <h1>Shelfspace</h1>
      <p className="page__intro">
        Recherchez un livre par titre ou auteur pour l&apos;ajouter à votre
        bibliothèque personnelle.
      </p>

      <section aria-labelledby="search-heading">
        <h2 id="search-heading" className="page__section-title">
          Rechercher un livre
        </h2>
        <BookSearchForm
          onSearch={handleSearch}
          isLoading={status === "loading"}
        />
        <BookList
          status={status}
          errorMessage={errorMessage}
          items={results}
          emptyMessage="Aucun résultat pour cette recherche."
          renderItem={(book) => (
            <BookCard
              key={book.googleBookId}
              book={book}
              addState={
                addStates[book.googleBookId] ??
                (addedIds.has(book.googleBookId) ? "added" : "idle")
              }
              addErrorMessage={addErrorMessages[book.googleBookId] ?? null}
              onAdd={handleAddToLibrary}
            />
          )}
        />
      </section>

      <section aria-labelledby="library-heading">
        <h2 id="library-heading" className="page__section-title">
          Ma bibliothèque
        </h2>
        <div className="library__filters" role="group" aria-label="Filtrer la bibliothèque">
          {LIBRARY_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={
                filter === value
                  ? "library__filter library__filter--active"
                  : "library__filter"
              }
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
            >
              {label}
            </button>
          ))}
        </div>
        <BookList
          status={libraryStatus}
          errorMessage={libraryErrorMessage}
          items={filteredLibrary}
          emptyMessage={
            library.length
              ? "Aucun livre pour ce filtre."
              : "Recherchez un livre puis ajoutez-le à votre bibliothèque."
          }
          renderItem={(book) => (
            <LibraryBookCard
              key={book.id}
              book={book}
              actionState={libraryActionStates[book.id] ?? "idle"}
              actionErrorMessage={libraryActionErrorMessages[book.id] ?? null}
              onUpdate={handleUpdateBook}
              onDelete={handleDeleteBook}
            />
          )}
        />
      </section>
    </main>
  );
}
