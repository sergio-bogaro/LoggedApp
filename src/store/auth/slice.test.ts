import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeUser } from "@/test/factories";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

async function loadSlice() {
  return import("@/store/auth/slice");
}

describe("auth slice", () => {
  it("hydrates an authenticated state from a valid stored user", async () => {
    const user = makeUser();
    localStorage.setItem("user", JSON.stringify(user));

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.user).toEqual(user);
    expect(state.isAuthenticated).toBe(true);
  });

  it("starts logged out when storage is empty", async () => {
    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it("discards malformed stored users", async () => {
    localStorage.setItem("user", "{not json");

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.user).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("discards stored users with an invalid shape", async () => {
    localStorage.setItem("user", JSON.stringify({ id: "not-a-number" }));

    const { default: reducer } = await loadSlice();
    const state = reducer(undefined, { type: "@@INIT" });

    expect(state.user).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("stores the user and authenticates on setUser", async () => {
    const { default: reducer, setUser } = await loadSlice();
    const user = makeUser({ username: "new-reader" });

    const state = reducer(undefined, setUser(user));

    expect(state.user).toEqual(user);
    expect(state.isAuthenticated).toBe(true);
    expect(localStorage.getItem("user")).toBe(JSON.stringify(user));
  });

  it("clears the user and storage on logout", async () => {
    const { default: reducer, setUser, logout } = await loadSlice();
    const loggedIn = reducer(undefined, setUser(makeUser()));

    const state = reducer(loggedIn, logout());

    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("merges partial settings updates and persists them", async () => {
    const { default: reducer, setUser, updateUserSettings } = await loadSlice();
    const loggedIn = reducer(undefined, setUser(makeUser()));

    const state = reducer(
      loggedIn,
      updateUserSettings({ ratingMode: "numeric", trackMovies: false })
    );

    expect(state.user?.ratingMode).toBe("numeric");
    expect(state.user?.trackMovies).toBe(false);
    expect(state.user?.username).toBe("reader");
    expect(JSON.parse(localStorage.getItem("user")!)).toMatchObject({
      ratingMode: "numeric",
      trackMovies: false,
    });
  });

  it("ignores settings updates while logged out", async () => {
    const { default: reducer, updateUserSettings } = await loadSlice();

    const state = reducer(undefined, updateUserSettings({ ratingMode: "numeric" }));

    expect(state.user).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
