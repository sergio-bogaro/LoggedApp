import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import {
  ALTERNATE_CANDIDATE,
  REVIEW_COUNTS,
  REVIEW_ITEM,
} from "./fixtures/data";

const SECOND_REVIEW_ITEM = {
  ...REVIEW_ITEM,
  key: "manual:2:604",
  title: "The Matrix Reloaded",
  year: 2003,
  watchedDate: "2026-09-22",
  candidate: ALTERNATE_CANDIDATE,
  candidates: [ALTERNATE_CANDIDATE],
  logs: [
    {
      date: "2026-09-22",
      status: REVIEW_ITEM.logs[0].status,
      rating: 8,
    },
  ],
};

test.describe("import review", () => {
  test("reviews and commits a pending item", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      reviewItems: [REVIEW_ITEM],
      reviewCounts: REVIEW_COUNTS,
    });

    await page.goto("/import?tab=auto");

    await expect(
      page.getByRole("heading", { name: "Import and review" })
    ).toBeVisible();
    await expect(page.getByText("Pending review")).toBeVisible();
    await expect(page.getByText("The Matrix").first()).toBeVisible();
    await expect(page.getByText("100% match").first()).toBeVisible();

    const commitRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/review/commit"
    );

    await page.getByRole("button", { name: /Add selected \(1\)/ }).click();
    await commitRequest;

    await expect(
      page.getByText("1 title(s) added to the library.")
    ).toBeVisible();
  });

  test("changes the metadata match of an item", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      reviewItems: [REVIEW_ITEM],
      reviewCounts: REVIEW_COUNTS,
    });

    await page.goto("/import?tab=auto");
    await page.getByRole("button", { name: "Change match" }).click();

    const dialog = page.getByRole("dialog", { name: "Find match" });
    await expect(dialog.getByText("The Matrix Reloaded")).toBeVisible();

    const patchRequest = page.waitForRequest(
      (request) =>
        request.method() === "PATCH" &&
        new URL(request.url()).pathname ===
          `/api/review/items/${encodeURIComponent(REVIEW_ITEM.key)}`
    );

    await dialog.getByRole("button", { name: "Use this" }).click();
    const patch = await patchRequest;

    expect(patch.postDataJSON()).toMatchObject({
      selected: { externalId: "604" },
    });
    await expect(
      page.getByText("Match saved. You can now add the title.")
    ).toBeVisible();
  });

  test("dismisses and restores an item", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      reviewItems: [REVIEW_ITEM],
      reviewCounts: REVIEW_COUNTS,
    });

    await page.goto("/import?tab=auto");
    await expect(page.getByText("The Matrix").first()).toBeVisible();

    const dismissRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/review/state"
    );

    await page.getByRole("button", { name: "Ignore" }).click();
    const dismiss = await dismissRequest;

    expect(dismiss.postDataJSON()).toMatchObject({
      keys: [REVIEW_ITEM.key],
      state: "dismissed",
    });
    await expect(page.getByText("Title ignored.")).toBeVisible();
    await expect(page.getByText("The Matrix")).toHaveCount(0);

    await page.getByLabel("Filter").click();
    await page.getByRole("option", { name: /^Ignored/ }).click();
    await expect(page.getByText("The Matrix").first()).toBeVisible();

    const restoreRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/review/state"
    );

    await page.getByRole("button", { name: "Restore" }).click();
    const restore = await restoreRequest;

    expect(restore.postDataJSON()).toMatchObject({
      keys: [REVIEW_ITEM.key],
      state: "pending",
    });
    await expect(page.getByText("Title restored.")).toBeVisible();
    await expect(page.getByText("The Matrix")).toHaveCount(0);
  });

  test("selects all pending items and clears the selection", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      reviewItems: [REVIEW_ITEM, SECOND_REVIEW_ITEM],
    });

    await page.goto("/import?tab=auto");
    await expect(page.getByText("The Matrix Reloaded").first()).toBeVisible();
    await expect(page.getByText("2 selected")).toBeVisible();

    await page.getByRole("button", { name: "Clear selection" }).click();
    await expect(page.getByText("0 selected")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Add selected \(0\)/ })
    ).toBeDisabled();

    const keysRequest = page.waitForRequest(
      (request) =>
        request.method() === "GET" &&
        new URL(request.url()).pathname === "/api/review/keys"
    );

    await page.getByRole("button", { name: "Select all" }).click();
    await keysRequest;

    await expect(page.getByText("2 selected")).toBeVisible();
  });
});
