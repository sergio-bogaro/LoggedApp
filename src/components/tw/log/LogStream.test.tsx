import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LogStream } from "@/components/tw/log/LogStream";
import { makeLog } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { MediaStatusEnum, MediaTypeEnum } from "@/types/media";

const logs = [
  makeLog({
    id: 1,
    mediaId: 1,
    date: "2026-08-15",
    status: MediaStatusEnum.FINISHED,
    media: {
      id: 1,
      externalId: "tmdb-1",
      title: "August title",
      type: MediaTypeEnum.MOVIES,
    },
  }),
  makeLog({
    id: 2,
    mediaId: 2,
    date: "2026-09-22",
    status: MediaStatusEnum.IN_PROGRESS,
    media: {
      id: 2,
      externalId: "anilist-2",
      title: "September later",
      type: MediaTypeEnum.ANIME,
    },
  }),
  makeLog({
    id: 3,
    mediaId: 3,
    date: "2026-09-21",
    status: MediaStatusEnum.FINISHED,
    media: {
      id: 3,
      externalId: "ol-3",
      title: "September earlier",
      type: MediaTypeEnum.BOOK,
    },
  }),
];

describe("LogStream", () => {
  it("groups entries by month in reverse chronological order", () => {
    renderWithProviders(<LogStream logs={logs} />);

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);

    expect(headings).toEqual(["September 2026", "August 2026"]);

    const titles = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);

    expect(titles).toEqual([
      "September later",
      "September earlier",
      "August title",
    ]);
  });

  it("renders poster cards in grid mode", () => {
    renderWithProviders(<LogStream logs={logs} viewMode="grid" />);

    expect(screen.getByText("September later")).toBeInTheDocument();
    expect(screen.getAllByRole("link").length).toBeGreaterThanOrEqual(3);
  });

  it("shows the unfiltered empty state", () => {
    renderWithProviders(<LogStream logs={[]} />);

    expect(screen.getByText("log.empty")).toBeInTheDocument();
    expect(screen.getByText("log.emptyHint")).toBeInTheDocument();
  });

  it("shows the filtered empty state when a period narrows the view", () => {
    renderWithProviders(<LogStream logs={[]} filtered />);

    expect(screen.getByText("log.emptyPeriod")).toBeInTheDocument();
    expect(screen.getByText("log.emptyPeriodHint")).toBeInTheDocument();
  });
});
