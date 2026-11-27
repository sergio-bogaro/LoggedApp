import { defineConfig, devices } from "@playwright/test";

/*
 * Optional smoke suite against a real API. It is intentionally outside CI:
 * start LoggedApi locally on :8001 (with an isolated SQLite database, Alembic
 * upgraded, scheduler and backups disabled), then run `npm run test:e2e:real`.
 * The backend default CORS list already allows http://localhost:5173.
 */
const PORT = 5173;
const API_BASE_URL = process.env.LOGGED_E2E_API_URL ?? "http://127.0.0.1:8001";

export default defineConfig({
  testDir: "./e2e/real",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium-real-api",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      VITE_API_BASE_URL: API_BASE_URL,
    },
  },
});
