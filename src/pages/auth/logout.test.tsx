import { screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

import LogoutPage from "./logout";

import { makeUser } from "@/test/factories";
import { createTestStore, renderWithProviders } from "@/test/render";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("LogoutPage", () => {
  it("clears the session and returns to the login page", async () => {
    const user = makeUser();
    localStorage.setItem("user", JSON.stringify(user));
    const store = createTestStore({
      auth: { user, isAuthenticated: true },
    });

    renderWithProviders(
      <Routes>
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/login" element={<p>Login screen</p>} />
      </Routes>,
      { route: "/logout", store }
    );

    await waitFor(() =>
      expect(screen.getByText("Login screen")).toBeInTheDocument()
    );

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
