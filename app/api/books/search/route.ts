import { NextRequest, NextResponse } from "next/server";
import type { BookSearchResult } from "@/types/book";

type GoogleVolume = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    publishedDate?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
};

/**
 * Interroge Google Books avec un retry automatique (backoff exponentiel)
 * sur les erreurs temporaires (429 quota, 503 indisponibilité).
 */
async function fetchWithRetry(endpoint: URL, retries = 2): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });

    if (response.ok) {
      return response;
    }

    const isTemporaryError = response.status === 429 || response.status === 503;
    if (!isTemporaryError || attempt === retries) {
      return response;
    }

    const delay = 500 * Math.pow(2, attempt);
    console.warn(
      `Google Books a répondu ${response.status}. Nouvelle tentative dans ${delay} ms.`,
    );
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  throw new Error("Échec inattendu de la requête Google Books.");
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json(
      { message: "La recherche doit contenir au moins deux caractères." },
      { status: 400 },
    );
  }

  try {
    const endpoint = new URL("https://www.googleapis.com/books/v1/volumes");
    endpoint.searchParams.set("q", query);
    endpoint.searchParams.set("maxResults", "12");
    endpoint.searchParams.set("printType", "books");

    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
    if (apiKey) {
      endpoint.searchParams.set("key", apiKey);
    }

    const response = await fetchWithRetry(endpoint);

    if (response.status === 429) {
      console.error("Google Books rate limit :", await response.text());
      return NextResponse.json(
        {
          message:
            "Trop de recherches ont été effectuées. Veuillez réessayer dans quelques instants.",
        },
        { status: 429 },
      );
    }

    if (response.status === 503) {
      console.error("Google Books indisponible :", await response.text());
      return NextResponse.json(
        {
          message:
            "Google Books est temporairement indisponible. Veuillez réessayer dans quelques instants.",
        },
        { status: 503 },
      );
    }

    if (!response.ok) {
      console.error(
        "Erreur Google Books :",
        response.status,
        response.statusText,
        await response.text(),
      );
      return NextResponse.json(
        { message: "Impossible de contacter Google Books." },
        { status: 502 },
      );
    }

    const payload = (await response.json()) as { items?: GoogleVolume[] };

    const books: BookSearchResult[] = (payload.items ?? [])
      .filter((item) => item.id && item.volumeInfo?.title)
      .map((item) => ({
        googleBookId: item.id!,
        title: item.volumeInfo!.title!,
        authors: item.volumeInfo?.authors ?? [],
        description: item.volumeInfo?.description ?? null,
        publishedDate: item.volumeInfo?.publishedDate ?? null,
        coverUrl:
          item.volumeInfo?.imageLinks?.thumbnail?.replace(
            "http://",
            "https://",
          ) ??
          item.volumeInfo?.imageLinks?.smallThumbnail?.replace(
            "http://",
            "https://",
          ) ??
          null,
      }));

    return NextResponse.json({ books });
  } catch (error) {
    console.error("Book search failed :", error);
    return NextResponse.json(
      { message: "Le service de recherche est temporairement indisponible." },
      { status: 502 },
    );
  }
}
