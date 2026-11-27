import { beforeEach, describe, expect, it, vi } from "vitest";

import { MediaTypeEnum } from "@/types/media";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  document.documentElement.className = "";
});

async function loadSlice() {
  return import("@/store/settings/slice");
}

describe("settings slice theme", () => {
  it("applies a valid stored theme and its DOM classes", async () => {
    localStorage.setItem("theme", "purple-dark");

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.theme).toBe("purple-dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("purple")).toBe(true);
  });

  it("maps legacy theme names to their closest counterpart", async () => {
    localStorage.setItem("theme", "rose-pine");

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.theme).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("falls back to light for unknown theme names", async () => {
    localStorage.setItem("theme", "neon");

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.theme).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("applies and persists a theme change", async () => {
    const { default: reducer, setTheme } = await loadSlice();
    const initial = reducer(undefined, { type: "@@INIT" });

    const state = reducer(initial, setTheme("green-light"));

    expect(state.theme).toBe("green-light");
    expect(localStorage.getItem("theme")).toBe("green-light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.classList.contains("green")).toBe(true);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("purple")).toBe(false);
  });

  it("applies theme classes directly", async () => {
    const { applyThemeClasses } = await loadSlice();

    applyThemeClasses("purple-light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.classList.contains("purple")).toBe(true);

    applyThemeClasses("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("light")).toBe(false);
    expect(document.documentElement.classList.contains("purple")).toBe(false);
  });
});

describe("settings slice preferences", () => {
  it("falls back to defaults when stored values are invalid", async () => {
    localStorage.setItem("viewMode", "carousel");
    localStorage.setItem("libraryViewMode", "carousel");
    localStorage.setItem("ratingMode", "stars100");
    localStorage.setItem("lastSearchType", "podcasts");

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.viewMode).toBe("list");
    expect(state.libraryViewMode).toBe("list");
    expect(state.ratingMode).toBe("stars5");
    expect(state.lastSearchType).toBe("movies");
  });

  it("hydrates valid stored preferences", async () => {
    localStorage.setItem("viewMode", "grid");
    localStorage.setItem("libraryViewMode", "grid");
    localStorage.setItem("ratingMode", "numeric");
    localStorage.setItem("lastSearchType", "anime");

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.viewMode).toBe("grid");
    expect(state.libraryViewMode).toBe("grid");
    expect(state.ratingMode).toBe("numeric");
    expect(state.lastSearchType).toBe("anime");
  });

  it("updates and persists each preference", async () => {
    const {
      default: reducer,
      setViewMode,
      setLibraryViewMode,
      setRatingMode,
      setLastSearchType,
    } = await loadSlice();
    let state = reducer(undefined, { type: "@@INIT" });

    state = reducer(state, setViewMode("grid"));
    state = reducer(state, setLibraryViewMode("grid"));
    state = reducer(state, setRatingMode("stars10"));
    state = reducer(state, setLastSearchType("manga"));

    expect(state.viewMode).toBe("grid");
    expect(state.libraryViewMode).toBe("grid");
    expect(state.ratingMode).toBe("stars10");
    expect(state.lastSearchType).toBe("manga");
    expect(localStorage.getItem("viewMode")).toBe("grid");
    expect(localStorage.getItem("libraryViewMode")).toBe("grid");
    expect(localStorage.getItem("ratingMode")).toBe("stars10");
    expect(localStorage.getItem("lastSearchType")).toBe("manga");
  });

  it("stores breadcrumbs without persisting them", async () => {
    const { default: reducer, setBreadcrumbs } = await loadSlice();
    const state = reducer(
      undefined,
      setBreadcrumbs([{ label: "Home", to: "/media/home" }])
    );

    expect(state.breadcrumbs).toEqual([{ label: "Home", to: "/media/home" }]);
    expect(localStorage.getItem("breadcrumbs")).toBeNull();
  });
});

describe("settings slice media type filter", () => {
  it("hydrates a valid stored filter", async () => {
    const filter = [MediaTypeEnum.MOVIES, MediaTypeEnum.ANIME];
    localStorage.setItem("mediaTypeFilter", JSON.stringify(filter));

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.mediaTypeFilter).toEqual(filter);
  });

  it("drops invalid entries and nullifies empty selections", async () => {
    localStorage.setItem(
      "mediaTypeFilter",
      JSON.stringify([MediaTypeEnum.MOVIES, "podcasts"])
    );

    let { default: reducer } = await loadSlice();
    let state = reducer(undefined, { type: "@@INIT" });
    expect(state.mediaTypeFilter).toEqual([MediaTypeEnum.MOVIES]);

    vi.resetModules();
    localStorage.setItem("mediaTypeFilter", JSON.stringify(["podcasts"]));
    ({ default: reducer } = await loadSlice());
    state = reducer(undefined, { type: "@@INIT" });
    expect(state.mediaTypeFilter).toBeNull();
  });

  it("falls back to null for malformed or non-array storage", async () => {
    localStorage.setItem("mediaTypeFilter", "{not json");
    let { default: reducer } = await loadSlice();
    expect(reducer(undefined, { type: "@@INIT" }).mediaTypeFilter).toBeNull();

    vi.resetModules();
    localStorage.setItem("mediaTypeFilter", JSON.stringify({ type: "movies" }));
    ({ default: reducer } = await loadSlice());
    expect(reducer(undefined, { type: "@@INIT" }).mediaTypeFilter).toBeNull();
  });

  it("persists a selection and clears it when set to null", async () => {
    const { default: reducer, setMediaTypeFilter } = await loadSlice();
    let state = reducer(undefined, { type: "@@INIT" });

    const selection = [MediaTypeEnum.BOOK, MediaTypeEnum.GAME];
    state = reducer(state, setMediaTypeFilter(selection));

    expect(state.mediaTypeFilter).toEqual(selection);
    expect(JSON.parse(localStorage.getItem("mediaTypeFilter")!)).toEqual(selection);

    state = reducer(state, setMediaTypeFilter(null));

    expect(state.mediaTypeFilter).toBeNull();
    expect(localStorage.getItem("mediaTypeFilter")).toBeNull();
  });
});
