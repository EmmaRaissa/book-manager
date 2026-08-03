"use client";

import { useState } from "react";
import { Heart, Pencil, Trash2 } from "lucide-react";
import { BookCover } from "./BookCover";
import type { BookStatus, BookUpdate, LibraryBook } from "@/types/book";

export type LibraryActionState = "idle" | "saving" | "deleting" | "error";

const STATUS_LABEL: Record<BookStatus, string> = {
  to_read: "À lire",
  reading: "En cours",
  finished: "Terminé",
};

interface LibraryBookCardProps {
  book: LibraryBook;
  actionState: LibraryActionState;
  actionErrorMessage: string | null;
  onUpdate: (id: string, update: BookUpdate) => void;
  onDelete: (id: string) => void;
}

/**
 * Carte d'un livre déjà dans la bibliothèque : statut, favori, note
 * personnelle (éditable), suppression. Contrairement à BookCard (résultat
 * de recherche en lecture seule), cette carte porte plusieurs actions
 * Supabase, d'où un état local d'édition en plus de l'état réseau.
 */
export function LibraryBookCard({
  book,
  actionState,
  actionErrorMessage,
  onUpdate,
  onDelete,
}: LibraryBookCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftStatus, setDraftStatus] = useState<BookStatus>(book.status);
  const [draftNote, setDraftNote] = useState(book.personal_note ?? "");
  const isBusy = actionState === "saving" || actionState === "deleting";

  /**
   * Envoie le statut/note en brouillon à Supabase (via onUpdate) et referme
   * le panneau d'édition. Le texte vide est normalisé en `null` pour rester
   * cohérent avec la colonne `personal_note` nullable.
   */
  function handleSave() {
    onUpdate(book.id, {
      status: draftStatus,
      personal_note: draftNote.trim() || null,
    });
    setEditing(false);
  }

  /** Abandonne l'édition en cours et restaure les valeurs actuelles du livre. */
  function handleCancel() {
    setDraftStatus(book.status);
    setDraftNote(book.personal_note ?? "");
    setEditing(false);
  }

  return (
    <li className="library-card">
      <BookCover src={book.cover_url} title={book.title} />
      <div className="library-card__content">
        <div className="library-card__header">
          <div>
            <span
              className={`library-card__status library-card__status--${book.status}`}
            >
              {STATUS_LABEL[book.status]}
            </span>
            <h3 className="library-card__title">{book.title}</h3>
            <p className="library-card__author">
              {book.author ?? "Auteur inconnu"}
            </p>
          </div>
          <button
            type="button"
            className={
              book.is_favorite
                ? "library-card__favorite library-card__favorite--active"
                : "library-card__favorite"
            }
            onClick={() => onUpdate(book.id, { is_favorite: !book.is_favorite })}
            disabled={isBusy}
            aria-pressed={book.is_favorite}
            aria-label={
              book.is_favorite
                ? `Retirer ${book.title} des favoris`
                : `Ajouter ${book.title} aux favoris`
            }
          >
            <Heart
              aria-hidden="true"
              size={18}
              fill={book.is_favorite ? "currentColor" : "none"}
            />
          </button>
        </div>

        {editing ? (
          <div className="library-card__edit">
            <label className="library-card__field">
              Statut de lecture
              <select
                value={draftStatus}
                onChange={(event) =>
                  setDraftStatus(event.target.value as BookStatus)
                }
              >
                <option value="to_read">À lire</option>
                <option value="reading">En cours</option>
                <option value="finished">Terminé</option>
              </select>
            </label>
            <label className="library-card__field">
              Note personnelle
              <textarea
                value={draftNote}
                onChange={(event) => setDraftNote(event.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Votre impression sur ce livre…"
              />
            </label>
            <div className="library-card__actions">
              <button
                type="button"
                className="library-card__save"
                onClick={handleSave}
                disabled={isBusy}
              >
                Enregistrer
              </button>
              <button
                type="button"
                className="library-card__cancel"
                onClick={handleCancel}
                disabled={isBusy}
              >
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <p className="library-card__note">
            {book.personal_note || "Aucune note personnelle."}
          </p>
        )}

        {actionState === "error" && actionErrorMessage && (
          <p className="library-card__error" role="alert">
            {actionErrorMessage}
          </p>
        )}

        {!editing && (
          <div className="library-card__actions">
            <button
              type="button"
              className="library-card__edit-toggle"
              onClick={() => setEditing(true)}
              disabled={isBusy}
            >
              <Pencil aria-hidden="true" size={16} /> Modifier
            </button>
            <button
              type="button"
              className="library-card__delete"
              onClick={() => onDelete(book.id)}
              disabled={isBusy}
            >
              <Trash2 aria-hidden="true" size={16} />{" "}
              {actionState === "deleting" ? "Suppression…" : "Supprimer"}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
