import type { Page } from "@playwright/test";

import { E2E_USER } from "./data";

/**
 * Seeds the same storage the app hydrates from. `addInitScript` runs before
 * every navigation, so the Redux store sees an authenticated user.
 */
export async function signIn(page: Page, user = E2E_USER) {
  await page.addInitScript((storedUser) => {
    localStorage.setItem("user", JSON.stringify(storedUser));
    localStorage.setItem("theme", "light");
    localStorage.setItem("i18nextLng", "en");
  }, user);
}
