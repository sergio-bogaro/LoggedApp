import { expect, test } from "@playwright/test";

import { mockApi } from "./fixtures/api";
import { signIn } from "./fixtures/auth";

test.describe("app shell", () => {
  test("content expands when the sidebar collapses", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await signIn(page);
    await mockApi(page);

    await page.goto("/media/home");

    const content = page.locator('[data-slot="app-content"]');
    await expect(content).toBeVisible();

    const before = (await content.boundingBox())?.width ?? 0;

    await page.getByRole("button", { name: "Toggle sidebar" }).click();

    await expect
      .poll(async () => (await content.boundingBox())?.width ?? 0)
      .toBeGreaterThan(before + 200);

    const box = await content.boundingBox();
    expect(1920 - ((box?.x ?? 0) + (box?.width ?? 0))).toBeLessThanOrEqual(32);
  });
});
