import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import {
  MATRIX,
  MATRIX_LOG,
  MATRIX_WITH_LOGS,
  TMDB_MOVIE_DETAILS,
  TMDB_MOVIE_SEARCH,
} from "./fixtures/data";

const NOW = new Date("2026-11-27T12:00:00");

test.describe("search and media details", () => {
  test("searches a movie and opens its details", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX],
      logs: [MATRIX_LOG],
      tmdbSearch: TMDB_MOVIE_SEARCH,
      tmdbMovie: TMDB_MOVIE_DETAILS,
      existingMedia: null,
    });

    await page.goto("/search");

    await page.getByRole("textbox", { name: "Search" }).fill("The Matrix");
    await page.getByRole("button", { name: "Search" }).click();

    await page.getByRole("link", { name: /The Matrix/ }).first().click();

    await expect(page).toHaveURL(/\/media\/movies\/details\/603$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "The Matrix" })
    ).toBeVisible();
    await expect(page.getByText("A computer hacker learns the truth.")).toBeVisible();
    await expect(page.getByText("Action", { exact: true })).toBeVisible();

    await page.getByRole("tab", { name: "Cast" }).click();
    await expect(page.getByText("Keanu Reeves")).toBeVisible();
    await expect(page.getByText("Neo")).toBeVisible();
  });

  test("tracks a new movie from its details page", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX],
      logs: [MATRIX_LOG],
      tmdbMovie: TMDB_MOVIE_DETAILS,
      existingMedia: null,
    });
    await page.clock.setFixedTime(NOW);

    await page.goto("/media/movies/details/603");
    await page.getByRole("button", { name: "Track" }).click();

    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("heading", { name: "The Matrix" })
    ).toBeVisible();

    await dialog.getByRole("slider", { name: "Rating" }).press("End");
    await dialog.getByLabel("Review").fill("A classic.");

    const mediaRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname.replace(/\/+$/, "") === "/api/media"
    );
    const logRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname.replace(/\/+$/, "") === "/api/media-logs"
    );

    await dialog.getByRole("button", { name: "Save" }).click();

    const [createdMedia, createdLog] = await Promise.all([
      mediaRequest,
      logRequest,
    ]);
    const mediaPayload = createdMedia.postDataJSON();
    const logPayload = createdLog.postDataJSON();

    expect(mediaPayload).toMatchObject({
      title: "The Matrix",
      type: "movies",
      externalId: "603",
      status: "finished",
      rating: 10,
      review: "A classic.",
    });
    expect(logPayload).toMatchObject({
      date: "2026-11-27",
      status: "finished",
      rating: 10,
      review: "A classic.",
    });

    await expect(
      page.getByText("Media tracked successfully")
    ).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("edits and deletes a log from the history dialog", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX],
      logs: [MATRIX_LOG],
      existingMedia: MATRIX_WITH_LOGS,
      tmdbMovie: TMDB_MOVIE_DETAILS,
    });

    await page.goto("/media/movies/details/603");
    await expect(page.getByText("Still holds up.")).toBeVisible();

    await page.getByRole("button", { name: "More options" }).click();
    await page.getByRole("menuitem", { name: "View history" }).click();

    const history = page.getByRole("dialog", { name: "Log history" });
    await expect(history.getByText("21/09/2026")).toBeVisible();

    await history.getByRole("button", { name: "Edit" }).click();

    const editDialog = page.getByRole("dialog", { name: "Edit entry" });
    await editDialog.getByLabel("Review").fill("Updated after rewatch.");

    const updateRequest = page.waitForRequest(
      (request) =>
        request.method() === "PATCH" &&
        new URL(request.url()).pathname === "/api/media-logs/1"
    );

    await editDialog.getByRole("button", { name: "Save" }).click();

    const update = await updateRequest;
    expect(update.postDataJSON()).toMatchObject({
      review: "Updated after rewatch.",
    });
    await expect(page.getByText("Entry updated")).toBeVisible();

    await history.getByRole("button", { name: "Delete" }).click();

    const confirm = page.getByRole("dialog", { name: "Delete entry?" });
    const deleteRequest = page.waitForRequest(
      (request) =>
        request.method() === "DELETE" &&
        new URL(request.url()).pathname === "/api/media-logs/1"
    );

    await confirm.getByRole("button", { name: "Delete" }).click();

    await deleteRequest;
    await expect(page.getByText("Entry deleted")).toBeVisible();
  });
});
