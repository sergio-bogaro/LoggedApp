import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import { MediaTypeEnum } from "@/types/media";
import {
  MEDIA_TYPE_PATH,
  getMediaTypesOptions,
  mediaTypeToPath,
  pathToMediaType,
} from "@/utils/mediaText";


describe("mediaTypeToPath", () => {
  it("maps every media type to a route segment", () => {
    for (const type of Object.values(MediaTypeEnum)) {
      expect(mediaTypeToPath(type)).toBe(MEDIA_TYPE_PATH[type]);
    }

    expect(mediaTypeToPath(MediaTypeEnum.BOOK)).toBe("books");
    expect(mediaTypeToPath(MediaTypeEnum.GAME)).toBe("games");
  });
});

describe("pathToMediaType", () => {
  it("round-trips every route segment", () => {
    for (const type of Object.values(MediaTypeEnum)) {
      expect(pathToMediaType(mediaTypeToPath(type))).toBe(type);
    }
  });

  it("returns undefined for unknown or missing segments", () => {
    expect(pathToMediaType("unknown")).toBeUndefined();
    expect(pathToMediaType("")).toBeUndefined();
    expect(pathToMediaType(undefined)).toBeUndefined();
  });
});

describe("getMediaTypesOptions", () => {
  it("returns translated options for every media type", () => {
    const t = ((key: string, options?: { ns?: string }) =>
      `${options?.ns ?? "common"}:${key}`) as unknown as TFunction;

    const options = getMediaTypesOptions(t);

    expect(options).toHaveLength(Object.values(MediaTypeEnum).length);
    expect(options[0]).toEqual({
      value: MediaTypeEnum.MOVIES,
      label: "media:typePlural.movies",
    });
    expect(options.map((option) => option.value)).toEqual(
      expect.arrayContaining(Object.values(MediaTypeEnum))
    );
  });
});
