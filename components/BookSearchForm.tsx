"use client";

import { useState } from "react";
import type { FormEvent } from "react";

interface BookSearchFormProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

/**
 * Formulaire de recherche Google Books.
 * Déclenche onSearch uniquement à la soumission (pas à chaque frappe) pour
 * éviter de spammer la route /api/books/search.
 */
export function BookSearchForm({ onSearch, isLoading }: BookSearchFormProps) {
  const [query, setQuery] = useState("");

  /**
   * Empêche le rechargement natif du formulaire et ignore une soumission
   * vide (garde-fou en plus de `required`/`minLength` sur le champ).
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  return (
    <form className="book-search-form" onSubmit={handleSubmit} role="search">
      <label htmlFor="book-search-input" className="book-search-form__label">
        Rechercher un livre par titre ou auteur
      </label>
      <div className="book-search-form__controls">
        <input
          id="book-search-input"
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Titre ou auteur…"
          className="book-search-form__input"
          autoComplete="off"
          required
          minLength={2}
        />
        <button
          type="submit"
          className="book-search-form__submit"
          disabled={isLoading}
        >
          {isLoading ? "Recherche…" : "Rechercher"}
        </button>
      </div>
    </form>
  );
}
