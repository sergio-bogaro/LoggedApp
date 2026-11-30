import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";

test.describe("route loading", () => {
  test("shows the page skeleton while a lazy route loads", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { backlog: [] });

    await page.goto("/media/home");
    await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();

    await page.route(
      "**/src/pages/media/backlog/BacklogPage.tsx*",
      async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        await route.continue();
      }
    );

    await page.getByRole("link", { name: "Backlog" }).click();

    await expect(page).toHaveURL(/\/media\/backlog$/);
    await expect(page.getByTestId("page-fallback")).toBeVisible();
    await expect(page.getByRole("link", { name: "Home" })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Backlog" })).toBeVisible();
    await expect(page.getByTestId("page-fallback")).toHaveCount(0);
  });
});
