import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";

import { useMediaTypeFilter } from "./useMediaTypeFilter";

import { makeUser } from "@/test/factories";
import { createTestStore, type TestStoreOverrides } from "@/test/render";
import { MediaTypeEnum } from "@/types/media";

const ALL_TYPES = Object.values(MediaTypeEnum);

function renderFilter(overrides: TestStoreOverrides = {}) {
  const store = createTestStore(overrides);

  function Wrapper({ children }: { children: ReactNode }) {
    return <Provider store={store}>{children}</Provider>;
  }

  const hook = renderHook(() => useMediaTypeFilter(), { wrapper: Wrapper });

  return { ...hook, store };
}

describe("useMediaTypeFilter", () => {
  it("defaults to the media types the user tracks", () => {
    const { result } = renderFilter({
      auth: {
        user: makeUser({ trackMovies: false }),
        isAuthenticated: true,
      },
    });

    expect(result.current.availableTypes).not.toContain(MediaTypeEnum.MOVIES);
    expect(result.current.availableTypes).toHaveLength(ALL_TYPES.length - 1);
    expect(result.current.selectedTypes).toEqual(result.current.availableTypes);
  });

  it("falls back to every type when the user tracks none", () => {
    const { result } = renderFilter({
      auth: {
        user: makeUser({
          trackMovies: false,
          trackAnime: false,
          trackManga: false,
          trackGames: false,
          trackBooks: false,
          trackMusic: false,
          trackSeries: false,
        }),
        isAuthenticated: true,
      },
    });

    expect(result.current.availableTypes).toEqual(ALL_TYPES);
  });

  it("uses the stored filter over the tracked defaults", () => {
    const { result } = renderFilter({
      auth: { user: makeUser(), isAuthenticated: true },
      ui: { mediaTypeFilter: [MediaTypeEnum.BOOK] },
    });

    expect(result.current.selectedTypes).toEqual([MediaTypeEnum.BOOK]);
    expect(result.current.availableTypes).toEqual(ALL_TYPES);
  });

  it("persists the selection in the store and localStorage", () => {
    const { result, store } = renderFilter({
      auth: { user: makeUser(), isAuthenticated: true },
    });

    act(() => {
      result.current.setSelectedTypes([MediaTypeEnum.GAME, MediaTypeEnum.MUSIC]);
    });

    expect(result.current.selectedTypes).toEqual([
      MediaTypeEnum.GAME,
      MediaTypeEnum.MUSIC,
    ]);
    expect(store.getState().ui.mediaTypeFilter).toEqual([
      MediaTypeEnum.GAME,
      MediaTypeEnum.MUSIC,
    ]);
    expect(JSON.parse(localStorage.getItem("mediaTypeFilter")!)).toEqual([
      MediaTypeEnum.GAME,
      MediaTypeEnum.MUSIC,
    ]);
  });
});
