import { screen } from "@testing-library/react";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";

import ProtectedRoute from "@/components/ProtectedRoute";
import { makeUser } from "@/test/factories";
import { createTestStore, renderWithProviders } from "@/test/render";

function LocationProbe() {
  const location = useLocation();
  const state = location.state as { from?: string } | null;

  return <p>{`from:${state?.from ?? ""}`}</p>;
}

describe("ProtectedRoute", () => {
  it("redirects unauthenticated users to login and keeps the origin", () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LocationProbe />} />
        <Route
          path="/media/home"
          element={
            <ProtectedRoute>
              <p>Protected content</p>
            </ProtectedRoute>
          }
        />
      </Routes>,
      {
        route: "/media/home?period=month",
        store: createTestStore({
          auth: { user: null, isAuthenticated: false },
        }),
      }
    );

    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
    expect(screen.getByText("from:/media/home?period=month")).toBeInTheDocument();
  });

  it("renders the children for authenticated users", () => {
    renderWithProviders(
      <ProtectedRoute>
        <p>Protected content</p>
      </ProtectedRoute>,
      {
        store: createTestStore({
          auth: { user: makeUser(), isAuthenticated: true },
        }),
      }
    );

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });
});
