import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import {
  DUNE,
  DUNE_BACKLOG,
  DUNE_FAVORITE,
  DUNE_LOG,
  MATRIX,
  MATRIX_BACKLOG,
  MATRIX_FAVORITE,
  MATRIX_LOG,
} from "./fixtures/data";

test.describe("library", () => {
  test("lists the library and filters it by the route type", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX, DUNE],
      logs: [MATRIX_LOG, DUNE_LOG],
    });

    await page.goto("/media/list");

    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dune" }).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Full library" })
    ).toBeVisible();

    await page.goto("/media/list/movies");

    await expect(page.getByRole("heading", { name: "Movies" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dune" })).toHaveCount(0);
  });

  test("adds a title to favorites from the library", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { media: [MATRIX], logs: [MATRIX_LOG] });

    await page.goto("/media/list/movies");
    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();

    await page.getByRole("button", { name: "More options" }).first().click();
    await page.getByRole("menuitem", { name: "Add to favorites" }).click();

    await expect(page.getByText("Added to favorites")).toBeVisible();

    await page.getByRole("button", { name: "More options" }).first().click();
    await expect(
      page.getByRole("menuitem", { name: "Remove from favorites" })
    ).toBeVisible();
  });

  test("removes a title from the favorites page", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX],
      logs: [MATRIX_LOG],
      favorites: [MATRIX_FAVORITE],
    });

    await page.goto("/media/favorites");
    await expect(page.getByRole("heading", { name: "Favorites" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();

    const removeRequest = page.waitForRequest(
      (request) =>
        request.method() === "DELETE" &&
        new URL(request.url()).pathname === "/api/favorites/10"
    );

    await page.getByRole("button", { name: "Remove from favorites" }).click();
    await removeRequest;

    await expect(page.getByText("Removed from favorites")).toBeVisible();
    await expect(page.getByRole("heading", { name: "The Matrix" })).toHaveCount(0);
  });

  test("removes a title from the backlog page", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX],
      logs: [MATRIX_LOG],
      backlog: [MATRIX_BACKLOG],
    });

    await page.goto("/media/backlog");
    await expect(page.getByRole("heading", { name: "Backlog" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();

    const removeRequest = page.waitForRequest(
      (request) =>
        request.method() === "DELETE" &&
        new URL(request.url()).pathname === "/api/backlog/20"
    );

    await page.getByRole("button", { name: "Remove from backlog" }).click();
    await removeRequest;

    await expect(page.getByText("Removed from backlog")).toBeVisible();
    await expect(page.getByRole("heading", { name: "The Matrix" })).toHaveCount(0);
  });

  test("filters the backlog by media type and title", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX, DUNE],
      logs: [MATRIX_LOG, DUNE_LOG],
      backlog: [MATRIX_BACKLOG, DUNE_BACKLOG],
    });

    await page.goto("/media/backlog");
    await expect(page.getByText("Showing 2 of 2")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dune" }).first()).toBeVisible();

    const books = page.getByRole("button", { name: /^Books/ });
    const before = await books.boundingBox();
    await books.click();

    await expect(page.getByText("Filtering…")).toBeVisible();
    const after = await books.boundingBox();
    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    expect(Math.abs((before?.width ?? 0) - (after?.width ?? 0))).toBeLessThan(1);
    expect(Math.abs((before?.height ?? 0) - (after?.height ?? 0))).toBeLessThan(1);

    await expect(page).toHaveURL(/type=book/);
    await expect(page.getByText("Showing 1 of 2")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dune" }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "The Matrix" })).toHaveCount(0);

    await page.getByPlaceholder("Search titles…").fill("matrix");
    await expect(page.getByText("No items match the filters")).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).first().click();
    await expect(page.getByText("Showing 2 of 2")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Matrix" }).first()
    ).toBeVisible();
  });

  test("keeps the selected filter chip readable in dark mode", async ({ page }) => {
    await signIn(page);
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await mockApi(page, {
      media: [MATRIX, DUNE],
      logs: [MATRIX_LOG, DUNE_LOG],
      backlog: [MATRIX_BACKLOG, DUNE_BACKLOG],
    });

    await page.goto("/media/backlog");
    await page.getByRole("button", { name: /^Books/ }).click();
    await expect(page.getByText("Showing 1 of 2")).toBeVisible();

    // O clique deixa o ponteiro sobre o chip; mede o estado em repouso.
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);

    const colors = await page
      .getByRole("button", { name: /^Books/ })
      .evaluate((element) => {
        const root = getComputedStyle(document.documentElement);
        const probe = document.createElement("span");
        document.body.appendChild(probe);

        probe.style.color = root.getPropertyValue("--primary").trim();
        const primary = getComputedStyle(probe).color;
        probe.style.color = root.getPropertyValue("--primary-foreground").trim();
        const primaryForeground = getComputedStyle(probe).color;
        probe.remove();

        const style = getComputedStyle(element);
        return {
          isDark: document.documentElement.classList.contains("dark"),
          primary,
          primaryForeground,
          background: style.backgroundColor,
          color: style.color,
        };
      });

    expect(colors.isDark).toBe(true);
    expect(colors.background).toBe(colors.primary);
    expect(colors.color).toBe(colors.primaryForeground);
  });

  test("filters favorites by media type", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX, DUNE],
      logs: [MATRIX_LOG, DUNE_LOG],
      favorites: [MATRIX_FAVORITE, DUNE_FAVORITE],
    });

    await page.goto("/media/favorites");
    await expect(page.getByText("Showing 2 of 2")).toBeVisible();

    await page.getByRole("button", { name: /^Books/ }).click();
    await expect(page.getByText("Showing 1 of 2")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dune" }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "The Matrix" })).toHaveCount(0);
  });

  test("shows statistics for the filtered type", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX],
      logs: [MATRIX_LOG, DUNE_LOG],
    });

    await page.goto("/media/list/movies");
    await page.getByRole("tab", { name: "Statistics" }).click();

    await expect(
      page.getByRole("img", { name: "Distribution by type" })
    ).toBeVisible();
    await expect(page.getByText("Logs by month")).toBeVisible();
    await expect(page.getByText("Logs by day of the week")).toBeVisible();
  });
});
