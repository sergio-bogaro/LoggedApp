import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import {
  ANILIST_SYNC_PROVIDER,
  E2E_USER,
  LETTERBOXD_SYNC_PROVIDER,
} from "./fixtures/data";

test.describe("settings", () => {
  test("changes theme, rating mode and language", async ({ page }) => {
    await signIn(page);
    await mockApi(page);

    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();

    await page
      .locator('input[name="settings-theme-mode"][value="dark"]')
      .check({ force: true });

    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

    await page
      .locator('input[name="settings-theme-palette"][value="purple"]')
      .check({ force: true });

    await expect(page.locator("html")).toHaveClass(/purple/);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
      "purple-dark"
    );

    await page
      .locator('input[name="settings-rating-mode"][value="numeric"]')
      .check({ force: true });

    expect(await page.evaluate(() => localStorage.getItem("ratingMode"))).toBe(
      "numeric"
    );

    await page
      .locator('input[name="settings-language"][value="pt-BR"]')
      .click({ force: true });

    await expect(
      page.getByRole("heading", { name: "Configurações" })
    ).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("i18nextLng"))).toBe(
      "pt-BR"
    );
  });

  test("only offers file import for partial sync sources", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      syncProviders: [ANILIST_SYNC_PROVIDER, LETTERBOXD_SYNC_PROVIDER],
    });

    await page.goto("/settings");
    await page.getByRole("link", { name: "Libraries" }).click();

    await page.getByRole("button", { name: /AniList/ }).first().click();
    await expect(
      page.getByRole("dialog").getByRole("link", { name: "Import library" })
    ).toHaveCount(0);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: /Letterboxd/ }).first().click();
    await expect(
      page.getByRole("dialog").getByRole("link", { name: "Import library" })
    ).toBeVisible();
  });

  test("toggles a tracked media type", async ({ page }) => {
    await signIn(page);
    await mockApi(page);

    await page.goto("/settings");
    await page.getByRole("link", { name: "Tracking" }).click();

    const moviesSwitch = page.getByRole("switch", { name: "Movies" });
    await expect(moviesSwitch).toBeEnabled();

    const updateRequest = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/auth/users/1"
    );

    await moviesSwitch.click();
    const update = await updateRequest;

    expect(update.postDataJSON()).toMatchObject({
      trackMovies: false,
      trackAnime: true,
      trackGames: true,
      trackSeries: true,
    });
    await expect(moviesSwitch).toHaveAttribute("aria-checked", "false");

    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("user") ?? "{}")
    );
    expect(stored.trackMovies).toBe(false);
    expect(stored.username).toBe(E2E_USER.username);
  });

  test("saves and clears the TMDB key", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { tmdbConfigured: false, igdbConfigured: false });

    await page.goto("/settings");
    await page.getByRole("link", { name: "Keys" }).click();

    const tmdbInput = page.getByLabel("TMDB API key");
    await expect(tmdbInput).toBeVisible();
    await tmdbInput.fill("tmdb-key-123");

    const saveRequest = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/auth/users/1"
    );

    await page
      .locator("#keys")
      .getByRole("button", { name: "Save", exact: true })
      .first()
      .click();

    const save = await saveRequest;
    expect(save.postDataJSON()).toMatchObject({ tmdbApiKey: "tmdb-key-123" });
    await expect(page.getByText("Keys updated")).toBeVisible();
    await expect(page.locator("#keys").getByText("Set by you")).toBeVisible();

    const clearRequest = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/auth/users/1"
    );

    await page
      .locator("#keys")
      .getByRole("button", { name: "Clear", exact: true })
      .click();

    const clear = await clearRequest;
    expect(clear.postDataJSON()).toMatchObject({ tmdbApiKey: "" });
    await expect(
      page.locator("#keys").getByText("Not configured").first()
    ).toBeVisible();
  });

  test("saves and tests the Suwayomi connection", async ({ page }) => {
    await signIn(page);
    await mockApi(page);

    await page.goto("/settings");
    await page.getByRole("link", { name: "Libraries" }).click();
    await page.getByRole("button", { name: /Suwayomi/ }).first().click();

    const dialog = page.getByRole("dialog", { name: "Suwayomi" });
    await expect(dialog).toBeVisible();

    await dialog
      .getByRole("textbox", { name: "Server URL" })
      .fill("http://suwayomi.local:4567");

    const saveButton = dialog
      .getByRole("button", { name: "Save", exact: true })
      .first();
    const testButton = dialog.getByRole("button", { name: "Test connection" });

    await expect(testButton).toBeDisabled();

    const saveBox = await saveButton.boundingBox();
    const testBox = await testButton.boundingBox();
    expect(saveBox?.x ?? 0).toBeLessThan(testBox?.x ?? 0);

    const firstTestRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/suwayomi/test"
    );
    const saveRequest = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/api/suwayomi/config"
    );

    await saveButton.click();

    await firstTestRequest;
    const save = await saveRequest;
    expect(save.postDataJSON()).toMatchObject({
      baseUrl: "http://suwayomi.local:4567",
      enabled: false,
    });
    await expect(page.getByText("Configuration saved")).toBeVisible();
    await expect(testButton).toBeEnabled();

    const manualTestRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/suwayomi/test"
    );

    await testButton.click();
    await manualTestRequest;

    await expect(
      page.getByText("Connected to Suwayomi 1.0.0")
    ).toBeVisible();
  });
});
