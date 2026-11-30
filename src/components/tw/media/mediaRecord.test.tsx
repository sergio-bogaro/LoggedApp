import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MediaRecord } from "./mediaRecord";

import { makeMedia } from "@/test/factories";
import { renderWithProviders } from "@/test/render";

describe("MediaRecord", () => {
  it("shows a placeholder instead of the empty state while loading", () => {
    renderWithProviders(<MediaRecord isLoading />);

    expect(
      screen.getByRole("status", { name: "a11y.loading" })
    ).toBeInTheDocument();
    expect(screen.queryByText("record.empty")).not.toBeInTheDocument();
  });

  it("renders the record when the media is already loaded", () => {
    renderWithProviders(<MediaRecord media={{ ...makeMedia(), logs: [] }} />);

    expect(screen.getByText("record.title")).toBeInTheDocument();
    expect(screen.getByText("record.logs")).toBeInTheDocument();
  });
});
