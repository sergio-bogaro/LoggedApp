import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import MediaView from "./view";

import { createTestStore, renderWithProviders } from "@/test/render";
import { MediaTypeEnum } from "@/types/media";

vi.mock("./grid", () => ({
  GridItem: ({ item }: { item: { title: string } }) => <div>{item.title}</div>,
}));

vi.mock("./list", () => ({
  default: ({ item }: { item: { title: string } }) => <div>{item.title}</div>,
}));

const item = {
  id: "1",
  title: "Dune",
  type: MediaTypeEnum.MOVIES,
  coverUrl: "",
};

describe("MediaView", () => {
  it("shows a poster skeleton on the first grid load", () => {
    renderWithProviders(<MediaView isLoading error={null} />, {
      store: createTestStore({ ui: { viewMode: "grid" } }),
    });

    expect(
      screen.getByRole("status", { name: "a11y.loading" })
    ).toBeInTheDocument();
  });

  it("shows a row skeleton on the first list load", () => {
    renderWithProviders(<MediaView isLoading error={null} />, {
      store: createTestStore({ ui: { viewMode: "list" } }),
    });

    expect(
      screen.getByRole("status", { name: "a11y.loading" })
    ).toBeInTheDocument();
  });

  it("keeps results visible while a refetch runs", () => {
    renderWithProviders(
      <MediaView isLoading={false} isFetching error={null} mediaData={[item]} />,
      { store: createTestStore({ ui: { viewMode: "grid" } }) }
    );

    expect(screen.getByText("Dune")).toBeInTheDocument();
    expect(
      screen.getByRole("status", { name: "a11y.loading" })
    ).toBeInTheDocument();
  });
});
