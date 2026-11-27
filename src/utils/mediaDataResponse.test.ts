import { describe, expect, it } from "vitest";


import type { AniListMediaDetails } from "@/querries/externalMedia/anilist";
import type { BookDetails } from "@/querries/externalMedia/books";
import type { IGDBGame } from "@/querries/externalMedia/games";
import type { TMDBMovieDetails } from "@/querries/externalMedia/movies";
import type { MusicAlbumDetails } from "@/querries/externalMedia/music";
import type { TMDBTvDetails } from "@/querries/externalMedia/series";
import { MediaTypeEnum } from "@/types/media";
import { getMediaData, getPosterUrl } from "@/utils/mediaDataResponse";

const movie: TMDBMovieDetails = {
  id: 603,
  title: "The Matrix",
  overview: "A computer hacker learns the truth.",
  poster_path: "/matrix.jpg",
  release_date: "1999-03-31",
  genres: [{ id: 28, name: "Action" }],
};

const series: TMDBTvDetails = {
  id: 1396,
  name: "Breaking Bad",
  overview: "A chemistry teacher turns to crime.",
  poster_path: "/bb.jpg",
  first_air_date: "2008-01-20",
  genres: [{ id: 18, name: "Drama" }],
};

const anime: AniListMediaDetails = {
  id: 5114,
  type: "ANIME",
  title: {
    romaji: "Hagane no Renkinjutsushi",
    english: "Fullmetal Alchemist",
  },
  coverImage: {
    large: "https://anilist.co/large.jpg",
    medium: "https://anilist.co/medium.jpg",
    extraLarge: "https://anilist.co/extra-large.jpg",
  },
  description: "<p>A story about <b>alchemy</b>.</p>",
  startDate: { year: 2009, month: 4, day: 5 },
  genres: ["Action", "Fantasy"],
};

const game: IGDBGame = {
  id: 1020,
  slug: "the-witcher-3",
  name: "The Witcher 3",
  summary: "A monster hunter searches for his adopted daughter.",
  firstReleaseDate: "2015-05-19",
  coverUrl: "https://images.igdb.com/cover.jpg",
  genres: [{ id: 12, name: "Role-playing" }],
};

const book: BookDetails = {
  key: "/works/OL123W",
  title: "Dune",
  description: "A desert planet and its spice.",
  covers: [12345],
  first_publish_year: 1965,
  subjects: ["Science fiction", "Space"],
};

const album: MusicAlbumDetails = {
  collectionId: 1440935,
  title: "Kid A",
  artist: "Radiohead",
  genre: "Alternative",
  releaseDate: "2000-10-02",
  coverUrl: "https://itunes.apple.com/kid-a.jpg",
  trackCount: 10,
  tracks: [],
};

describe("getMediaData", () => {
  it("normalizes a movie", () => {
    expect(getMediaData(MediaTypeEnum.MOVIES, movie)).toEqual({
      id: "603",
      title: "The Matrix",
      type: MediaTypeEnum.MOVIES,
      coverUrl: "https://image.tmdb.org/t/p/w500/matrix.jpg",
      description: "A computer hacker learns the truth.",
      releaseDate: "1999-03-31",
      tags: ["Action"],
    });
  });

  it("normalizes a series", () => {
    const result = getMediaData(MediaTypeEnum.SERIES, series);

    expect(result.title).toBe("Breaking Bad");
    expect(result.coverUrl).toContain("/w500/bb.jpg");
    expect(result.releaseDate).toBe("2008-01-20");
    expect(result.tags).toEqual(["Drama"]);
  });

  it("normalizes anime and flattens its HTML description", () => {
    const result = getMediaData(MediaTypeEnum.ANIME, anime);

    expect(result.title).toBe("Fullmetal Alchemist (Hagane no Renkinjutsushi)");
    expect(result.coverUrl).toBe("https://anilist.co/extra-large.jpg");
    expect(result.description).toBe("A story about alchemy.");
    expect(result.releaseDate).toBe("2009-04-05");
    expect(result.tags).toEqual(["Action", "Fantasy"]);
  });

  it("keeps the romaji title when it matches the English one", () => {
    const result = getMediaData(MediaTypeEnum.MANGA, {
      ...anime,
      title: { romaji: "One Piece", english: "One Piece" },
    });

    expect(result.title).toBe("One Piece");
  });

  it("falls back to the romaji title when English is missing", () => {
    const result = getMediaData(MediaTypeEnum.MANGA, {
      ...anime,
      title: { romaji: "Berserk" },
    });

    expect(result.title).toBe("Berserk");
  });

  it("completes missing AniList dates with the first day", () => {
    expect(
      getMediaData(MediaTypeEnum.ANIME, {
        ...anime,
        startDate: { year: 2020 },
      }).releaseDate
    ).toBe("2020-01-01");

    expect(
      getMediaData(MediaTypeEnum.ANIME, {
        ...anime,
        startDate: undefined,
      }).releaseDate
    ).toBeUndefined();
  });

  it("normalizes a game", () => {
    const result = getMediaData(MediaTypeEnum.GAME, game);

    expect(result.id).toBe("1020");
    expect(result.title).toBe("The Witcher 3");
    expect(result.coverUrl).toBe("https://images.igdb.com/cover.jpg");
    expect(result.releaseDate).toBe("2015-05-19");
    expect(result.tags).toEqual(["Role-playing"]);
  });

  it("normalizes a book and derives the release date", () => {
    const result = getMediaData(MediaTypeEnum.BOOK, book);

    expect(result.id).toBe("OL123W");
    expect(result.title).toBe("Dune");
    expect(result.coverUrl).toBe("https://covers.openlibrary.org/b/id/12345-L.jpg");
    expect(result.description).toBe("A desert planet and its spice.");
    expect(result.releaseDate).toBe("1965-01-01");
    expect(result.tags).toEqual(["Science fiction", "Space"]);
  });

  it("prefers the book's exact publish date", () => {
    expect(
      getMediaData(MediaTypeEnum.BOOK, {
        ...book,
        first_publish_date: "1965-08-01",
      }).releaseDate
    ).toBe("1965-08-01");
  });

  it("normalizes an album", () => {
    const result = getMediaData(MediaTypeEnum.MUSIC, album);

    expect(result.id).toBe("1440935");
    expect(result.title).toBe("Kid A");
    expect(result.coverUrl).toBe("https://itunes.apple.com/kid-a.jpg");
    expect(result.releaseDate).toBe("2000-10-02");
    expect(result.description).toContain("Radiohead");
    expect(result.description).toContain("Alternative");
    expect(result.tags).toEqual(["Alternative"]);
  });

  it("throws for an unknown media type", () => {
    expect(() =>
      getMediaData("unknown" as MediaTypeEnum, movie)
    ).toThrow("Unknown media type");
  });
});

describe("getPosterUrl", () => {
  it("returns an empty string for missing data", () => {
    expect(getPosterUrl(MediaTypeEnum.MOVIES, null)).toBe("");
    expect(getPosterUrl(MediaTypeEnum.MOVIES, undefined)).toBe("");
  });

  it("resolves the poster for each media family", () => {
    expect(getPosterUrl(MediaTypeEnum.MOVIES, movie)).toContain("/w500/matrix.jpg");
    expect(getPosterUrl(MediaTypeEnum.SERIES, series)).toContain("/w500/bb.jpg");
    expect(getPosterUrl(MediaTypeEnum.ANIME, anime)).toBe(
      "https://anilist.co/extra-large.jpg"
    );
    expect(getPosterUrl(MediaTypeEnum.BOOK, book)).toBe(
      "https://covers.openlibrary.org/b/id/12345-L.jpg"
    );
    expect(getPosterUrl(MediaTypeEnum.GAME, game)).toBe(
      "https://images.igdb.com/cover.jpg"
    );
    expect(getPosterUrl(MediaTypeEnum.MUSIC, album)).toBe(
      "https://itunes.apple.com/kid-a.jpg"
    );
  });
});
