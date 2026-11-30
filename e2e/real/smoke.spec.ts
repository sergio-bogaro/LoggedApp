import { expect, request, test } from "@playwright/test";

/*
 * Minimal smoke against a real LoggedApi. Create a disposable database and run
 * the API with the scheduler/backups disabled before this suite; see README.
 */
const API_BASE_URL =
  process.env.LOGGED_E2E_API_URL ?? "http://127.0.0.1:8001";
const PASSWORD = "secret123";

let username = "";

test.beforeAll(async () => {
  username = `e2e_${Date.now()}`;

  const api = await request.newContext({ baseURL: API_BASE_URL });
  const response = await api.post("/auth/register", {
    data: { username, password: PASSWORD },
  });

  expect(
    response.ok(),
    `register failed: ${response.status()} ${await response.text()}`
  ).toBeTruthy();

  await api.dispose();
});

test("@real logs in and reaches the logbook", async ({ page }) => {
  await page.goto("/login");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/media\/home$/);
  await expect(page.getByRole("heading", { name: "Logbook" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
});
