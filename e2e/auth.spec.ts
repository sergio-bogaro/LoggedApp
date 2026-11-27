import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import { E2E_USER, MATRIX_LOG } from "./fixtures/data";

test.describe("authentication", () => {
  test("redirects protected pages to login", async ({ page }) => {
    await mockApi(page);

    await page.goto("/media/home");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
  });

  test("shows an error for invalid credentials", async ({ page }) => {
    await mockApi(page);
    await page.goto("/login");

    await page.getByLabel("Username").fill("wrong");
    await page.getByLabel("Password").fill("wrong");
    await page.getByRole("button", { name: "Login" }).click();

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
    await page.getByRole("button", { name: "Login" }).click();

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
    await page.getByRole("button", { name: "Register" }).click();

    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(page.getByText("Welcome to Logged")).toBeVisible();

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
    await expect(page.getByText("Setup complete!")).toBeVisible();

    const stored = await page.evaluate(() => localStorage.getItem("user"));
    expect(stored).toContain("new-reader");
  });

  test("logs out from the user menu", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { logs: [MATRIX_LOG] });

    await page.goto("/media/home");
    await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();

    await page.getByRole("button", { name: "Logged in as" }).click();
    await page.getByRole("menuitem", { name: "Logout" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { name: "Hello, welcome to our application!" })
    ).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("user"))).toBeNull();
  });
});
