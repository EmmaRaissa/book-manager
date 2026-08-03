// import { NextRequest, NextResponse } from "next/server";
// import type { GoogleBook } from "@/types/book";

// type GoogleVolume = {
//   id?: string;
//   volumeInfo?: {
//     title?: string;
//     authors?: string[];
//     description?: string;
//     publishedDate?: string;
//     imageLinks?: { thumbnail?: string; smallThumbnail?: string };
//   };
// };

// export async function GET(request: NextRequest) {
//   const query = request.nextUrl.searchParams.get("q")?.trim();

//   if (!query || query.length < 2) {
//     return NextResponse.json(
//       { message: "La recherche doit contenir au moins deux caractères." },
//       { status: 400 },
//     );
//   }

//   try {
//     const endpoint = new URL("https://www.googleapis.com/books/v1/volumes");
//     endpoint.searchParams.set("q", query);
//     endpoint.searchParams.set("maxResults", "12");
//     endpoint.searchParams.set("printType", "books");

//     const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

//     if (apiKey) {
//       endpoint.searchParams.set("key", apiKey);
//     }

//     const response = await fetch(endpoint, {
//       headers: { Accept: "application/json" },
//       next: { revalidate: 3600 },
//     });

//     // if (!response.ok) {
//     //   throw new Error(`Google Books a répondu avec le statut ${response.status}`);
//     // }

//     if (response.status === 429) {
//       return Response.json(
//         {
//           error:
//             "Trop de recherches ont été effectuées. Veuillez réessayer dans quelques instants.",
//         },
//         { status: 429 },
//       );
//     }

//     if (!response.ok) {
//       return Response.json(
//         {
//           error: "Impossible de contacter Google Books.",
//         },
//         { status: 502 },
//       );
//     }

//     const payload = (await response.json()) as { items?: GoogleVolume[] };
//     const books: GoogleBook[] = (payload.items ?? [])
//       .filter((item) => item.id && item.volumeInfo?.title)
//       .map((item) => ({
//         googleBookId: item.id!,
//         title: item.volumeInfo!.title!,
//         authors: item.volumeInfo?.authors ?? ["Auteur inconnu"],
//         description: item.volumeInfo?.description ?? null,
//         publishedDate: item.volumeInfo?.publishedDate ?? null,
//         coverUrl:
//           item.volumeInfo?.imageLinks?.thumbnail?.replace(
//             "http://",
//             "https://",
//           ) ??
//           item.volumeInfo?.imageLinks?.smallThumbnail?.replace(
//             "http://",
//             "https://",
//           ) ??
//           null,
//       }));

//     return NextResponse.json({ books });
//   } catch (error) {
//     console.error("Book search failed", error);
//     return NextResponse.json(
//       { message: "Le service de recherche est temporairement indisponible." },
//       { status: 502 },
//     );
//   }
// }


import { NextRequest, NextResponse } from "next/server";
import type { GoogleBook } from "@/types/book";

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
 * Effectue une requête vers Google Books.
 * En cas d'erreur temporaire 429 ou 503,
 * la requête est automatiquement retentée.
 */
async function fetchWithRetry(
  endpoint: URL,
  retries = 2
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(endpoint, {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 3600,
      },
    });

    // Succès
    if (response.ok) {
      return response;
    }

    // On ne réessaie que pour les erreurs temporaires
    const isTemporaryError =
      response.status === 429 || response.status === 503;

    // Si ce n'est pas temporaire ou si on a utilisé tous les essais
    if (!isTemporaryError || attempt === retries) {
      return response;
    }

    // 500 ms au premier retry, puis 1000 ms au deuxième
    const delay = 500 * Math.pow(2, attempt);

    console.warn(
      `Google Books a répondu ${response.status}. Nouvelle tentative dans ${delay} ms.`
    );

    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  throw new Error("Échec inattendu de la requête Google Books.");
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  // Validation
  if (!query || query.length < 2) {
    return NextResponse.json(
      {
        message:
          "La recherche doit contenir au moins deux caractères.",
      },
      {
        status: 400,
      }
    );
  }

  try {
    // Construction de l'URL Google Books
    const endpoint = new URL(
      "https://www.googleapis.com/books/v1/volumes"
    );

    endpoint.searchParams.set("q", query);
    endpoint.searchParams.set("maxResults", "12");
    endpoint.searchParams.set("printType", "books");

    // Clé Google Books stockée côté serveur
    const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

    if (apiKey) {
      endpoint.searchParams.set("key", apiKey);
    }

    // Appel avec retry automatique
    const response = await fetchWithRetry(endpoint);

    // Trop de requêtes même après les retries
    if (response.status === 429) {
      const googleError = await response.text();

      console.error("Google Books rate limit :", {
        status: response.status,
        statusText: response.statusText,
        body: googleError,
      });

      return NextResponse.json(
        {
          message:
            "Trop de recherches ont été effectuées. Veuillez réessayer dans quelques instants.",
        },
        {
          status: 429,
        }
      );
    }

    // Google Books indisponible même après les retries
    if (response.status === 503) {
      const googleError = await response.text();

      console.error("Google Books indisponible :", {
        status: response.status,
        statusText: response.statusText,
        body: googleError,
      });

      return NextResponse.json(
        {
          message:
            "Google Books est temporairement indisponible. Veuillez réessayer dans quelques instants.",
        },
        {
          status: 503,
        }
      );
    }

    // Autres erreurs HTTP
    if (!response.ok) {
      const googleError = await response.text();

      console.error("Erreur Google Books :", {
        status: response.status,
        statusText: response.statusText,
        body: googleError,
      });

      return NextResponse.json(
        {
          message:
            "Impossible de contacter Google Books.",
        },
        {
          status: 502,
        }
      );
    }

    // Lecture du JSON
    const payload = (await response.json()) as {
      items?: GoogleVolume[];
    };

    // Transformation des données Google Books
    // vers le format utilisé dans notre application
    const books: GoogleBook[] = (payload.items ?? [])
      .filter(
        (item) =>
          item.id &&
          item.volumeInfo?.title
      )
      .map((item) => ({
        googleBookId: item.id!,
        title: item.volumeInfo!.title!,
        authors:
          item.volumeInfo?.authors ?? ["Auteur inconnu"],
        description:
          item.volumeInfo?.description ?? null,
        publishedDate:
          item.volumeInfo?.publishedDate ?? null,
        coverUrl:
          item.volumeInfo?.imageLinks?.thumbnail?.replace(
            "http://",
            "https://"
          ) ??
          item.volumeInfo?.imageLinks?.smallThumbnail?.replace(
            "http://",
            "https://"
          ) ??
          null,
      }));

    return NextResponse.json({
      books,
    });
  } catch (error) {
    console.error("Book search failed :", error);

    return NextResponse.json(
      {
        message:
          "Le service de recherche est temporairement indisponible.",
      },
      {
        status: 502,
      }
    );
  }
}