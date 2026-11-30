import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import {
  ANILIST_SYNC_PROVIDER,
  E2E_USER,
  MATRIX_LOG,
  SUWAYOMI_CONFIG_SAVED,
} from "./fixtures/data";

test.describe("authentication", () => {
  test("redirects protected pages to login", async ({ page }) => {
    await mockApi(page);

    await page.goto("/media/home");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("redirects the root to login when signed out", async ({ page }) => {
    await mockApi(page);

    await page.goto("/");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  });

  test("redirects the root to the logbook when signed in", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { logs: [MATRIX_LOG] });

    await page.goto("/");

    await expect(page).toHaveURL(/\/media\/home$/);
    await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();
  });

  test("redirects authenticated users away from login and register", async ({
    page,
  }) => {
    await signIn(page);
    await mockApi(page);

    await page.goto("/login");
    await expect(page).toHaveURL(/\/media\/home$/);

    await page.goto("/register");
    await expect(page).toHaveURL(/\/media\/home$/);
  });

  test("shows an error for invalid credentials", async ({ page }) => {
    await mockApi(page);
    await page.goto("/login");

    await page.getByLabel("Username").fill("wrong");
    await page.getByLabel("Password").fill("wrong");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("alert")).toContainText(
      "Invalid username or password"
    );
    await expect(page).toHaveURL(/\/login$/);
  });

  test("logs in and lands on the logbook", async ({ page }) => {
    await mockApi(page, { logs: [MATRIX_LOG] });
    await page.goto("/login");

    await page.getByLabel("Username").fill(E2E_USER.username);
    await page.getByLabel("Password").fill("secret");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/media\/home$/);
    await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();

    const stored = await page.evaluate(() => localStorage.getItem("user"));
    expect(stored).toContain(E2E_USER.username);
  });

  test("registers, completes onboarding and reaches the logbook", async ({ page }) => {
    await mockApi(page);
    await page.goto("/register");

    await page.getByLabel("Username").fill("new-reader");
    await page.locator('input[name="password"]').fill("secret");
    await page.locator('input[name="confirmPassword"]').fill("secret");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(page.getByText("Welcome to Logged")).toBeVisible();

    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Next" }).click();

    const updateUser = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/auth/users/1"
    );

    await page.getByRole("button", { name: "Finish" }).click();
    const update = await updateUser;

    expect(update.postDataJSON()).toMatchObject({
      trackMovies: true,
      trackAnime: true,
      trackBooks: true,
    });
    await expect(page).toHaveURL(/\/media\/home$/);
    await expect(page.getByText("Setup complete.")).toBeVisible();

    const stored = await page.evaluate(() => localStorage.getItem("user"));
    expect(stored).toContain("new-reader");
  });

  test("connects a library during onboarding and starts the first sync", async ({
    page,
  }) => {
    await signIn(page);
    await mockApi(page, {
      syncProviders: [{ ...ANILIST_SYNC_PROVIDER }],
    });

    await page.goto("/onboarding");
    await expect(page.getByText("Welcome to Logged")).toBeVisible();

    for (let index = 0; index < 4; index += 1) {
      await page.getByRole("button", { name: "Next" }).click();
    }

    await expect(
      page.getByRole("heading", { name: "Bring your library" })
    ).toBeVisible();

    await page.getByRole("button", { name: /AniList/ }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("button", { name: "Where do I find my username?" })
    ).toBeVisible();
    await dialog
      .getByRole("button", { name: "Where do I find my username?" })
      .click();
    await expect(
      page.getByText("anilist.co/user/your-name.")
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await dialog
      .getByRole("textbox", { name: "Username" })
      .fill("e2e-anilist");

    const configRequest = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/api/integrations/anilist/config"
    );
    const testRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/integrations/anilist/test"
    );

    await dialog.getByRole("button", { name: "Connect", exact: true }).click();

    const config = await configRequest;
    expect(config.postDataJSON()).toMatchObject({
      userId: 1,
      enabled: true,
      username: "e2e-anilist",
    });
    await testRequest;
    await expect(dialog).not.toBeVisible();

    const syncSwitch = page.getByRole("checkbox", {
      name: "Sync my libraries now",
    });
    await expect(syncSwitch).toBeChecked();

    const updateUser = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/auth/users/1"
    );
    const startSync = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/integrations/sync-runs"
    );

    await page.getByRole("button", { name: "Finish" }).click();

    const update = await updateUser;
    expect(update.postDataJSON()).toMatchObject({
      trackMovies: true,
      trackAnime: true,
      trackBooks: true,
    });
    expect((await startSync).postDataJSON()).toMatchObject({
      userId: 1,
      scope: "all",
    });

    await expect(page).toHaveURL(/\/media\/home$/);
    await expect(
      page.getByText("Setup complete. Libraries are syncing")
    ).toBeVisible();
  });

  test("keeps the Suwayomi onboarding dialog to connection fields", async ({
    page,
  }) => {
    await signIn(page);
    await mockApi(page, { suwayomiConfig: SUWAYOMI_CONFIG_SAVED });

    await page.goto("/onboarding");
    for (let index = 0; index < 4; index += 1) {
      await page.getByRole("button", { name: "Next" }).click();
    }

    await page.getByRole("button", { name: /Suwayomi/ }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("textbox", { name: "Server URL" })
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Test connection" })
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Connect", exact: true })
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Where do I find the server URL?" })
    ).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Where do I find the credentials?" })
    ).toBeVisible();

    await expect(
      dialog.getByRole("button", { name: "Sync now" })
    ).toHaveCount(0);
    await expect(
      dialog.getByRole("button", { name: "Import library" })
    ).toHaveCount(0);
    await expect(dialog.getByText("Categories")).toHaveCount(0);
    await expect(dialog.getByText("Last sync")).toHaveCount(0);
    await expect(dialog.getByText("Include in global sync")).toHaveCount(0);
  });

  test("enables the Suwayomi connection test only after connecting", async ({
    page,
  }) => {
    await signIn(page);
    await mockApi(page);

    await page.goto("/onboarding");
    for (let index = 0; index < 4; index += 1) {
      await page.getByRole("button", { name: "Next" }).click();
    }

    await page.getByRole("button", { name: /Suwayomi/ }).first().click();

    const dialog = page.getByRole("dialog");
    const connectButton = dialog.getByRole("button", {
      name: "Connect",
      exact: true,
    });
    const testButton = dialog.getByRole("button", {
      name: "Test connection",
    });

    await expect(testButton).toBeDisabled();

    await dialog
      .getByRole("button", { name: "Where do I find the server URL?" })
      .click();
    await expect(
      page.getByText(
        "In Docker it is usually http://localhost:4567 or http://YOUR-SERVER-IP:4567."
      )
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await dialog
      .getByRole("button", { name: "Where do I find the credentials?" })
      .click();
    await expect(
      page.getByText(
        "Find them in server.conf as server.authUsername and server.authPassword."
      )
    ).toBeVisible();
    await page.keyboard.press("Escape");

    const connectBox = await connectButton.boundingBox();
    const testBox = await testButton.boundingBox();
    expect(connectBox?.x ?? 0).toBeLessThan(testBox?.x ?? 0);

    await dialog
      .getByRole("textbox", { name: "Server URL" })
      .fill("http://suwayomi.local:4567");

    const saveRequest = page.waitForRequest(
      (request) =>
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/api/suwayomi/config"
    );

    await connectButton.click();

    expect((await saveRequest).postDataJSON()).toMatchObject({
      baseUrl: "http://suwayomi.local:4567",
      enabled: true,
    });
    await expect(testButton).toBeEnabled();
  });

  test("does not keep a provider connected when verification fails", async ({
    page,
  }) => {
    await signIn(page);
    await mockApi(page, {
      syncProviders: [{ ...ANILIST_SYNC_PROVIDER }],
      syncTestOk: false,
    });

    await page.goto("/onboarding");
    for (let index = 0; index < 4; index += 1) {
      await page.getByRole("button", { name: "Next" }).click();
    }

    await page.getByRole("button", { name: /AniList/ }).first().click();

    const dialog = page.getByRole("dialog");
    await dialog
      .getByRole("textbox", { name: "Username" })
      .fill("e2e-anilist");
    await dialog.getByRole("button", { name: "Connect", exact: true }).click();

    await expect(dialog.getByText("Test failed")).toBeVisible();
    await page.keyboard.press("Escape");

    await expect(
      page.getByRole("checkbox", { name: "Sync my libraries now" })
    ).toHaveCount(0);
  });

  test("does not save Suwayomi when its connection test fails", async ({
    page,
  }) => {
    await signIn(page);
    await mockApi(page, { suwayomiTestOk: false });

    await page.goto("/onboarding");
    for (let index = 0; index < 4; index += 1) {
      await page.getByRole("button", { name: "Next" }).click();
    }

    await page.getByRole("button", { name: /Suwayomi/ }).first().click();

    const dialog = page.getByRole("dialog");
    await dialog
      .getByRole("textbox", { name: "Server URL" })
      .fill("http://suwayomi.local:4567");

    let saved = false;
    page.on("request", (request) => {
      if (
        request.method() === "PUT" &&
        new URL(request.url()).pathname === "/api/suwayomi/config"
      ) {
        saved = true;
      }
    });

    const testRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/suwayomi/test"
    );

    await dialog.getByRole("button", { name: "Connect", exact: true }).click();
    await testRequest;

    await expect(page.getByText("Test failed")).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Test connection" })
    ).toBeDisabled();
    expect(saved).toBe(false);
  });

  test("logs out from the user menu", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { logs: [MATRIX_LOG] });

    await page.goto("/media/home");
    await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();

    await page.getByRole("button", { name: "Signed in as" }).click();
    await page.getByRole("menuitem", { name: "Log out" }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("user"))).toBeNull();
  });
});
