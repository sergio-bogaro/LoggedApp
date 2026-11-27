import { describe, expect, it } from "vitest";


import { makeMedia } from "@/test/factories";
import { MediaStatusEnum } from "@/types/media";
import {
  collectionSections,
  filterByCollection,
  getCollection,
  matchesCollection,
  mediaCollections,
} from "@/utils/mediaCollections";

describe("mediaCollections", () => {
  it("has unique keys and sections that reference known collections", () => {
    const keys = mediaCollections.map((collection) => collection.key);

    expect(new Set(keys).size).toBe(keys.length);
    for (const section of collectionSections) {
      for (const key of section.keys) {
        expect(keys).toContain(key);
      }
    }
  });

  it("finds a collection by key", () => {
    expect(getCollection("finished")?.statuses).toEqual([MediaStatusEnum.FINISHED]);
    expect(getCollection("unknown")).toBeUndefined();
  });
});

describe("matchesCollection", () => {
  it("matches by status", () => {
    const inProgress = getCollection("in_progress")!;

    expect(
      matchesCollection(
        makeMedia({ status: MediaStatusEnum.IN_PROGRESS }),
        inProgress
      )
    ).toBe(true);
    expect(
      matchesCollection(makeMedia({ status: MediaStatusEnum.FINISHED }), inProgress)
    ).toBe(false);
    expect(matchesCollection(makeMedia({ status: null }), inProgress)).toBe(false);
  });

  it("matches continue on in-progress and following", () => {
    const continueCollection = getCollection("continue")!;

    expect(
      matchesCollection(
        makeMedia({ status: MediaStatusEnum.FOLLOWING }),
        continueCollection
      )
    ).toBe(true);
    expect(
      matchesCollection(
        makeMedia({ status: MediaStatusEnum.ON_HOLD }),
        continueCollection
      )
    ).toBe(false);
  });

  it("applies the minimum rating for top rated", () => {
    const topRated = getCollection("top_rated")!;

    expect(matchesCollection(makeMedia({ rating: 8 }), topRated)).toBe(true);
    expect(matchesCollection(makeMedia({ rating: 7.9 }), topRated)).toBe(false);
    expect(matchesCollection(makeMedia({ rating: undefined }), topRated)).toBe(false);
  });
});

describe("filterByCollection", () => {
  it("filters items while preserving their order", () => {
    const items = [
      makeMedia({ id: 1, title: "A", status: MediaStatusEnum.FINISHED }),
      makeMedia({ id: 2, title: "B", status: MediaStatusEnum.DROPPED }),
      makeMedia({ id: 3, title: "C", status: MediaStatusEnum.FINISHED }),
    ];

    const result = filterByCollection(items, getCollection("finished")!);

    expect(result.map((item) => item.id)).toEqual([1, 3]);
  });
});
