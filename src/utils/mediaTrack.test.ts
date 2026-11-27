import { describe, expect, it } from "vitest";


import { makeUser } from "@/test/factories";
import { MediaTypeEnum } from "@/types/media";
import { getTrackFlags, isOneTimeConsumption, oneTimeConsumptionTypes, trackFlagByType } from "@/utils/mediaTrack";

describe("getTrackFlags", () => {
  it("returns true for every type when there is no user", () => {
    const flags = getTrackFlags(null);

    for (const type of Object.values(MediaTypeEnum)) {
      expect(flags[type]).toBe(true);
    }
  });

  it("reads the camelCase flags", () => {
    const user = makeUser({
      trackMovies: false,
      trackMusic: false,
    });

    const flags = getTrackFlags(user);

    expect(flags[MediaTypeEnum.MOVIES]).toBe(false);
    expect(flags[MediaTypeEnum.MUSIC]).toBe(false);
    expect(flags[MediaTypeEnum.ANIME]).toBe(true);
  });

  it("falls back to the legacy snake_case flags", () => {
    const legacyUser = {
      id: 1,
      username: "legacy",
      track_movies: false,
      track_series: false,
    } as unknown as Parameters<typeof getTrackFlags>[0];

    const flags = getTrackFlags(legacyUser);

    expect(flags[MediaTypeEnum.MOVIES]).toBe(false);
    expect(flags[MediaTypeEnum.SERIES]).toBe(false);
    expect(flags[MediaTypeEnum.BOOK]).toBe(true);
  });

  it("prefers the camelCase flag over the legacy one", () => {
    const mixedUser = {
      ...makeUser({ trackMovies: true }),
      track_movies: false,
    } as unknown as Parameters<typeof getTrackFlags>[0];

    expect(getTrackFlags(mixedUser)[MediaTypeEnum.MOVIES]).toBe(true);
  });

  it("defaults a missing flag to true", () => {
    const partialUser = { id: 1, username: "partial" } as unknown as Parameters<
      typeof getTrackFlags
    >[0];

    expect(getTrackFlags(partialUser)[MediaTypeEnum.MANGA]).toBe(true);
  });
});

describe("trackFlagByType", () => {
  it("maps every media type to a flag", () => {
    for (const type of Object.values(MediaTypeEnum)) {
      expect(trackFlagByType[type]).toMatch(/^track/);
    }
  });
});

describe("isOneTimeConsumption", () => {
  it("marks movies and music as single-event types", () => {
    expect(oneTimeConsumptionTypes).toEqual([
      MediaTypeEnum.MOVIES,
      MediaTypeEnum.MUSIC,
    ]);
    expect(isOneTimeConsumption(MediaTypeEnum.MOVIES)).toBe(true);
    expect(isOneTimeConsumption(MediaTypeEnum.MUSIC)).toBe(true);
  });

  it("keeps period-based types and missing values out", () => {
    expect(isOneTimeConsumption(MediaTypeEnum.ANIME)).toBe(false);
    expect(isOneTimeConsumption(MediaTypeEnum.SERIES)).toBe(false);
    expect(isOneTimeConsumption(null)).toBe(false);
    expect(isOneTimeConsumption(undefined)).toBe(false);
  });
});
