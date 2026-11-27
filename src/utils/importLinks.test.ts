import { describe, expect, it } from "vitest";


import type { ImportCandidate, ImportEntry } from "@/types/import";
import { MediaTypeEnum } from "@/types/media";
import { metadataProviderKey, metadataUrl, sourceUrl } from "@/utils/importLinks";

function makeCandidate(overrides: Partial<ImportCandidate> = {}): ImportCandidate {
  return {
    provider: "tmdb",
    externalId: "603",
    mediaType: MediaTypeEnum.MOVIES,
    title: "The Matrix",
    score: 100,
    ...overrides,
  };
}

function makeEntry(overrides: Partial<ImportEntry> = {}): ImportEntry {
  return {
    key: "entry-1",
    mediaType: MediaTypeEnum.MOVIES,
    title: "The Matrix",
    source: "imdb",
    externalRefs: {},
    logs: [],
    inBacklog: false,
    ...overrides,
  };
}

describe("metadataUrl", () => {
  it("links TMDB movies and series", () => {
    expect(metadataUrl(makeCandidate())).toBe(
      "https://www.themoviedb.org/movie/603"
    );
    expect(
      metadataUrl(
        makeCandidate({ mediaType: MediaTypeEnum.SERIES, externalId: "1396" })
      )
    ).toBe("https://www.themoviedb.org/tv/1396");
  });

  it("links AniList anime and manga", () => {
    expect(
      metadataUrl(
        makeCandidate({
          provider: "anilist",
          mediaType: MediaTypeEnum.ANIME,
          externalId: "5114",
        })
      )
    ).toBe("https://anilist.co/anime/5114");

    expect(
      metadataUrl(
        makeCandidate({
          provider: "anilist",
          mediaType: MediaTypeEnum.MANGA,
          externalId: "2",
        })
      )
    ).toBe("https://anilist.co/manga/2");
  });

  it("links OpenLibrary works", () => {
    expect(
      metadataUrl(
        makeCandidate({
          provider: "openlibrary",
          mediaType: MediaTypeEnum.BOOK,
          externalId: "OL123W",
        })
      )
    ).toBe("https://openlibrary.org/works/OL123W");
  });

  it("falls back to an IGDB search and encodes the title", () => {
    expect(
      metadataUrl(
        makeCandidate({
          provider: "igdb",
          mediaType: MediaTypeEnum.GAME,
          title: "The Witcher 3: Wild Hunt",
        })
      )
    ).toBe(
      "https://www.igdb.com/search?q=The%20Witcher%203%3A%20Wild%20Hunt"
    );
  });

  it("returns null for an unknown provider", () => {
    expect(metadataUrl(makeCandidate({ provider: "unknown" }))).toBeNull();
  });

  it("builds the metadata provider translation key", () => {
    expect(metadataProviderKey("tmdb")).toBe("metadata.tmdb");
  });
});

describe("sourceUrl", () => {
  it("links IMDb by id and falls back to search", () => {
    expect(
      sourceUrl(makeEntry({ externalRefs: { imdbId: "tt0133093" } }))
    ).toBe("https://www.imdb.com/title/tt0133093/");

    expect(sourceUrl(makeEntry({ title: "The Matrix" }))).toBe(
      "https://www.imdb.com/find/?q=The%20Matrix"
    );
  });

  it("uses the best available Trakt reference", () => {
    expect(
      sourceUrl(
        makeEntry({
          source: "trakt",
          mediaType: MediaTypeEnum.SERIES,
          externalRefs: { traktSlug: "breaking-bad" },
        })
      )
    ).toBe("https://trakt.tv/shows/breaking-bad");

    expect(
      sourceUrl(
        makeEntry({
          source: "trakt",
          externalRefs: { tmdbId: "603" },
        })
      )
    ).toBe("https://www.themoviedb.org/movie/603");

    expect(
      sourceUrl(
        makeEntry({
          source: "trakt",
          externalRefs: { imdbId: "tt0133093" },
        })
      )
    ).toBe("https://www.imdb.com/title/tt0133093/");

    expect(
      sourceUrl(makeEntry({ source: "trakt", title: "The Matrix" }))
    ).toBe("https://trakt.tv/search?query=The%20Matrix");
  });

  it("links AniList and MyAnimeList entries", () => {
    expect(
      sourceUrl(
        makeEntry({
          source: "anilist",
          mediaType: MediaTypeEnum.MANGA,
          externalRefs: { anilistId: "2" },
        })
      )
    ).toBe("https://anilist.co/manga/2");

    expect(
      sourceUrl(
        makeEntry({
          source: "anilist",
          mediaType: MediaTypeEnum.ANIME,
          title: "Berserk",
        })
      )
    ).toBe("https://anilist.co/search/anime?search=Berserk");

    expect(
      sourceUrl(
        makeEntry({
          source: "mal",
          mediaType: MediaTypeEnum.MANGA,
          externalRefs: { malId: "2" },
        })
      )
    ).toBe("https://myanimelist.net/manga/2");

    expect(
      sourceUrl(
        makeEntry({
          source: "mal",
          mediaType: MediaTypeEnum.ANIME,
          title: "Berserk",
        })
      )
    ).toBe("https://myanimelist.net/search/all?q=Berserk");
  });

  it("links Goodreads by ISBN and falls back to search", () => {
    expect(
      sourceUrl(
        makeEntry({
          source: "goodreads",
          mediaType: MediaTypeEnum.BOOK,
          externalRefs: { isbn13: "9780441013593" },
        })
      )
    ).toBe("https://www.goodreads.com/book/isbn/9780441013593");

    expect(
      sourceUrl(
        makeEntry({
          source: "goodreads",
          mediaType: MediaTypeEnum.BOOK,
          externalRefs: { isbn10: "0441013597" },
        })
      )
    ).toBe("https://www.goodreads.com/book/isbn/0441013597");

    expect(
      sourceUrl(
        makeEntry({
          source: "goodreads",
          mediaType: MediaTypeEnum.BOOK,
          title: "Dune",
        })
      )
    ).toBe("https://www.goodreads.com/search?q=Dune");
  });

  it("uses provided Letterboxd and Grouvee links", () => {
    expect(
      sourceUrl(
        makeEntry({
          source: "letterboxd",
          externalRefs: { letterboxdUri: "https://boxd.it/abc" },
        })
      )
    ).toBe("https://boxd.it/abc");

    expect(
      sourceUrl(
        makeEntry({
          source: "grouvee",
          mediaType: MediaTypeEnum.GAME,
          externalRefs: { grouveeUrl: "https://www.grouvee.com/games/1" },
        })
      )
    ).toBe("https://www.grouvee.com/games/1");
  });

  it("returns null for Suwayomi without a URL and for unknown sources", () => {
    expect(
      sourceUrl(
        makeEntry({ source: "suwayomi", mediaType: MediaTypeEnum.MANGA })
      )
    ).toBeNull();

    expect(
      sourceUrl(
        makeEntry({
          source: "suwayomi",
          mediaType: MediaTypeEnum.MANGA,
          externalRefs: { suwayomiUrl: "https://manga.local/title/1" },
        })
      )
    ).toBe("https://manga.local/title/1");

    expect(sourceUrl(makeEntry({ source: "unknown" }))).toBeNull();
  });
});
