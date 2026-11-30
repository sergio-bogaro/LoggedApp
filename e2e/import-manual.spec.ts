import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";
import {
  IMPORT_JOB_ITEM,
  READY_IMPORT_JOB,
} from "./fixtures/data";

test.describe("manual import", () => {
  test("imports an export file through the manual flow", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { importJobItems: [IMPORT_JOB_ITEM] });

    await page.goto("/import");

    await expect(
      page.getByRole("heading", { name: "Import and review" })
    ).toBeVisible();
    await expect(page.getByText("Choose where to import from.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Source", exact: true })
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Trakt/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /AniList/ })).toHaveCount(0);

    await page.getByRole("button", { name: /Letterboxd/ }).click();
    await page.locator("#import-file").setInputFiles({
      name: "watched.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(
        "Date,Name,Year,Letterboxd URI\n" +
          "2024-01-01,The Matrix,1999,https://boxd.it/abc\n"
      ),
    });
    await expect(page.getByRole("button", { name: "Analyze" })).toBeVisible();

    const createJob = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/import/jobs"
    );

    await page.getByRole("button", { name: "Analyze" }).click();
    await createJob;

    await expect(page).toHaveURL(/\/import\?tab=manual&job=7$/);
    await expect(page.getByText("The Matrix").first()).toBeVisible();
    await expect(page.getByText("Showing 1 of 1 items")).toBeVisible();

    const commitRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/import/jobs/7/commit"
    );

    await page.getByRole("button", { name: "Import 1 items" }).click();
    await commitRequest;

    await expect(page.getByText("Import finished")).toBeVisible();
    await expect(page.getByText("1 items imported")).toBeVisible();
  });

  test("cancels a ready import job", async ({ page }) => {
    await signIn(page);
    await mockApi(page, { importJobs: [READY_IMPORT_JOB] });

    await page.goto("/import");

    await expect(page.getByText("Recent imports")).toBeVisible();
    // O toast de "importação pronta" cobre os botões do job no canto inferior.
    await page.getByRole("button", { name: "Close toast" }).first().click();
    await page.getByRole("button", { name: "Cancel" }).first().click();

    const confirm = page.getByRole("dialog", { name: "Cancel import?" });
    const cancelRequest = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        new URL(request.url()).pathname === "/api/import/jobs/7/cancel"
    );

    await confirm.getByRole("button", { name: "Cancel import" }).click();
    await cancelRequest;

    await expect(page.getByText("Import cancelled.")).toBeVisible();
    await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  });
});
