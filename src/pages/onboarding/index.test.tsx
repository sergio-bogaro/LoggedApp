import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import OnboardingPage from "./index";

import { authApi } from "@/querries/auth/auth";
import { getActiveSyncRun, startSyncRun } from "@/querries/librarySync";
import { makeUser } from "@/test/factories";
import { createTestStore, renderWithProviders } from "@/test/render";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/querries/auth/auth", () => ({
  authApi: {
    updateUser: vi.fn(),
  },
}));

vi.mock("@/querries/librarySync", () => ({
  getActiveSyncRun: vi.fn(),
  getSyncRun: vi.fn(),
  startSyncRun: vi.fn(),
}));

vi.mock("@/components/tw/settings/IntegrationKeysForm", () => ({
  default: () => null,
}));

vi.mock("@/components/tw/settings/MediaTrackToggles", () => ({
  default: () => null,
}));

vi.mock("@/components/tw/onboarding/OnboardingSyncStep", () => ({
  OnboardingSyncStep: () => null,
}));

const user = makeUser();

function renderPage() {
  const store = createTestStore({
    auth: { user, isAuthenticated: true },
  });

  return renderWithProviders(<OnboardingPage />, {
    store,
    route: "/onboarding",
  });
}

describe("OnboardingPage", () => {
  beforeEach(() => {
    vi.mocked(authApi.updateUser).mockResolvedValue(user);
    vi.mocked(getActiveSyncRun).mockResolvedValue(null);
  });

  it("walks through five steps and saves the tracked media types", async () => {
    const events = userEvent.setup();
    renderPage();

    expect(
      screen.getByRole("heading", { name: "step1Title" })
    ).toBeInTheDocument();

    for (let index = 0; index < 4; index += 1) {
      await events.click(screen.getByRole("button", { name: "next" }));
    }

    expect(
      screen.getByRole("heading", { name: "step5Title" })
    ).toBeInTheDocument();

    await events.click(screen.getByRole("button", { name: "finish" }));

    await waitFor(() =>
      expect(authApi.updateUser).toHaveBeenCalledWith(
        user.id,
        expect.objectContaining({
          trackMovies: true,
          trackAnime: true,
          trackManga: true,
          trackGames: true,
          trackBooks: true,
          trackMusic: true,
          trackSeries: true,
        })
      )
    );

    expect(startSyncRun).not.toHaveBeenCalled();
  });

  it("skips the optional keys step", async () => {
    const events = userEvent.setup();
    renderPage();

    await events.click(screen.getByRole("button", { name: "next" }));
    await events.click(screen.getByRole("button", { name: "next" }));

    expect(
      screen.getByRole("heading", { name: "step3Title" })
    ).toBeInTheDocument();

    await events.click(screen.getByRole("button", { name: "skipStep" }));

    expect(
      screen.getByRole("heading", { name: "step4Title" })
    ).toBeInTheDocument();
  });
});
