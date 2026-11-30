import { describe, expect, it } from "vitest";

import { MediaTypeEnum } from "@/types/media";
import type { MediaListItem } from "@/types/mediaList";
import {
  countListTypes,
  filterListItems,
  getListItemTypes,
  parseListItemsSort,
  parseListTypes,
  serializeListTypes,
  sortListItems,
} from "@/utils/listItemsFilters";

const movie = (overrides: Partial<MediaListItem> = {}): MediaListItem => ({
  id: 1,
  userId: 1,
  mediaType: MediaTypeEnum.MOVIES,
  mediaId: 1,
  listType: "backlog",
  dateLog: "2026-01-01",
  media: {
    id: 1,
    externalId: "movie-1",
    title: "The Matrix",
    coverUrl: "",
    releaseDate: "1999-03-31",
    type: MediaTypeEnum.MOVIES,
  },
  ...overrides,
});

const book = (overrides: Partial<MediaListItem> = {}): MediaListItem => ({
  ...movie(),
  id: 2,
  mediaId: 2,
  mediaType: MediaTypeEnum.BOOK,
  dateLog: "2026-03-01",
  media: {
    id: 2,
    externalId: "book-1",
    title: "Dune",
    coverUrl: "",
    releaseDate: "1965-08-01",
    type: MediaTypeEnum.BOOK,
  },
  ...overrides,
});

const amelie = movie({
  id: 3,
  dateLog: "2026-02-01",
  media: {
    id: 3,
    externalId: "movie-2",
    title: "Amélie",
    coverUrl: "",
    releaseDate: "2001-04-25",
    type: MediaTypeEnum.MOVIES,
  },
});

describe("listItemsFilters", () => {
  it("filters by media type", () => {
    expect(
      filterListItems([movie(), book()], {
        types: [MediaTypeEnum.BOOK],
      })
    ).toEqual([book()]);
  });

  it("searches case and accent insensitively", () => {
    expect(
      filterListItems([amelie, book()], { query: "AMELIE" })
    ).toEqual([amelie]);
  });

  it("sorts by added date with recent as the default", () => {
    const items = [movie(), amelie, book()];

    expect(
      sortListItems(items, "recent").map((item) => item.media?.title)
    ).toEqual(["Dune", "Amélie", "The Matrix"]);
    expect(
      sortListItems(items, "oldest").map((item) => item.media?.title)
    ).toEqual(["The Matrix", "Amélie", "Dune"]);
  });

  it("sorts by title and release date", () => {
    const items = [movie(), amelie, book()];

    expect(
      sortListItems(items, "title").map((item) => item.media?.title)
    ).toEqual(["Amélie", "Dune", "The Matrix"]);
    expect(
      sortListItems(items, "release_desc").map((item) => item.media?.title)
    ).toEqual(["Amélie", "The Matrix", "Dune"]);
    expect(
      sortListItems(items, "release_asc").map((item) => item.media?.title)
    ).toEqual(["Dune", "The Matrix", "Amélie"]);
  });

  it("keeps items without a release date last", () => {
    const undated = book({
      id: 4,
      media: {
        ...book().media!,
        id: 4,
        title: "Undated",
        releaseDate: undefined,
      },
    });

    expect(
      sortListItems([undated, movie()], "release_desc").map(
        (item) => item.media?.title
      )
    ).toEqual(["The Matrix", "Undated"]);
  });

  it("counts and lists available types", () => {
    expect(countListTypes([movie(), movie({ id: 5 }), book()])).toEqual({
      [MediaTypeEnum.MOVIES]: 2,
      [MediaTypeEnum.BOOK]: 1,
    });
    expect(getListItemTypes([movie(), book()])).toEqual([
      MediaTypeEnum.MOVIES,
      MediaTypeEnum.BOOK,
    ]);
  });

  it("parses and serializes type params", () => {
    const available = [MediaTypeEnum.MOVIES, MediaTypeEnum.BOOK];

    expect(parseListTypes(null, available)).toEqual(available);
    expect(parseListTypes("book", available)).toEqual([MediaTypeEnum.BOOK]);
    expect(parseListTypes("none", available)).toEqual([]);
    expect(parseListTypes("unknown", available)).toEqual(available);

    expect(serializeListTypes(available, available)).toBeNull();
    expect(serializeListTypes([MediaTypeEnum.BOOK], available)).toBe("book");
    expect(serializeListTypes([], available)).toBe("none");
  });

  it("parses sort params with a recent fallback", () => {
    expect(parseListItemsSort("title")).toBe("title");
    expect(parseListItemsSort("unknown")).toBe("recent");
    expect(parseListItemsSort(null)).toBe("recent");
  });
});
