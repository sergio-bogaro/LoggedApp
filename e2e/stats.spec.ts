import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import { DUNE, DUNE_LOG, MATRIX, MATRIX_LOG } from "./fixtures/data";

const NOW = new Date("2026-11-27T12:00:00");

test.describe("register and statistics", () => {
  test("renders the register and the aggregated statistics", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX, DUNE],
      logs: [MATRIX_LOG, DUNE_LOG],
    });
    await page.clock.setFixedTime(NOW);

    await page.goto("/media/home");

    await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dune" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Matrix" })
    ).toBeVisible();

    await page.getByRole("tab", { name: "Statistics" }).click();

    await expect(page.getByText("across 2 titles")).toBeVisible();
    await expect(page.getByText("8.5")).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Distribution by type" })
    ).toBeVisible();
    await expect(page.getByText("Entries by month")).toBeVisible();
  });

  test("requests the selected period range", async ({ page }) => {
    await signIn(page);
    await mockApi(page, {
      media: [MATRIX, DUNE],
      logs: [MATRIX_LOG, DUNE_LOG],
    });
    await page.clock.setFixedTime(NOW);

    await page.goto("/media/home");
    await expect(
      page.getByRole("heading", { name: "The Matrix" })
    ).toBeVisible();

    const requestPromise = page.waitForRequest((request) => {
      const url = new URL(request.url());
      return (
        url.pathname.startsWith("/api/media-logs") &&
        url.searchParams.get("start") === "2026-11-01"
      );
    });

    await page.getByLabel("Period").click();
    await page.getByRole("option", { name: "This month" }).click();

    const request = await requestPromise;
    const url = new URL(request.url());
    expect(url.searchParams.get("end")).toBe("2026-11-30");
  });
});
