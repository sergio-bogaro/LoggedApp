import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";

import { useMediaStats } from "./useMediaStats";

import type { MediaLogWithMedia } from "@/querries/media/logged";
import { makeLog } from "@/test/factories";
import { createTestStore } from "@/test/render";
import { MediaStatusEnum, MediaTypeEnum } from "@/types/media";

function renderStats(logs?: MediaLogWithMedia[]) {
  const store = createTestStore();

  function Wrapper({ children }: { children: ReactNode }) {
    return <Provider store={store}>{children}</Provider>;
  }

  return renderHook(() => useMediaStats(logs), { wrapper: Wrapper });
}

function log(overrides: Partial<MediaLogWithMedia> = {}): MediaLogWithMedia {
  return makeLog(overrides);
}

const logs: MediaLogWithMedia[] = [
  log({
    id: 1,
    mediaId: 1,
    date: "2026-09-21",
    status: MediaStatusEnum.FINISHED,
    rating: 10,
    media: {
      id: 1,
      externalId: "tmdb-1",
      title: "Alpha",
      type: MediaTypeEnum.MOVIES,
      releaseDate: "1999-03-31",
    },
  }),
  log({
    id: 2,
    mediaId: 2,
    date: "2026-09-22",
    status: MediaStatusEnum.IN_PROGRESS,
    rating: 8,
    media: {
      id: 2,
      externalId: "anilist-2",
      title: "Beta",
      type: MediaTypeEnum.ANIME,
      releaseDate: "2009-04-05",
    },
  }),
  log({
    id: 3,
    mediaId: 1,
    date: "2026-08-15",
    status: MediaStatusEnum.FINISHED,
    rating: 6,
    media: {
      id: 1,
      externalId: "tmdb-1",
      title: "Alpha",
      type: MediaTypeEnum.MOVIES,
      releaseDate: "1999-03-31",
    },
  }),
  log({
    id: 4,
    mediaId: 3,
    date: "2025-01-02",
    status: null,
    rating: undefined,
    media: {
      id: 3,
      externalId: "ol-3",
      title: "Gamma",
      type: MediaTypeEnum.BOOK,
      releaseDate: "1965-01-01",
    },
  }),
];

describe("useMediaStats", () => {
  it("counts logs and distinct titles", () => {
    const { result } = renderStats(logs);

    expect(result.current.totalLogs).toBe(4);
    expect(result.current.totalTitles).toBe(3);
  });

  it("averages only rated logs", () => {
    const { result } = renderStats(logs);

    expect(result.current.averageRating).toBe(8);
  });

  it("computes the completion rate from finished logs", () => {
    const { result } = renderStats(logs);

    expect(result.current.groupedByStatus).toEqual({
      [MediaStatusEnum.FINISHED]: 2,
      [MediaStatusEnum.IN_PROGRESS]: 1,
    });
    expect(result.current.completionRate).toBe(50);
  });

  it("groups by media type, decade, rating and top logged", () => {
    const { result } = renderStats(logs);

    expect(result.current.typeChartData.datasets[0].data).toEqual([
      2, 0, 1, 0, 0, 1, 0,
    ]);
    expect(result.current.decadeChartData.labels).toEqual([
      "1960s",
      "1990s",
      "2000s",
    ]);
    expect(result.current.decadeChartData.datasets[0].data).toEqual([1, 2, 1]);
    expect(result.current.ratingChartData.datasets[0].data).toEqual([
      0, 0, 0, 0, 0, 1, 0, 1, 0, 1,
    ]);
    expect(result.current.topLogged[0]).toEqual({ title: "Alpha", count: 2 });
    expect(result.current.topLogged).toHaveLength(3);
  });

  it("groups by month and by weekday", () => {
    const { result } = renderStats(logs);

    expect(result.current.monthChartData.labels).toEqual([
      "01/25",
      "08/26",
      "09/26",
    ]);
    expect(result.current.monthChartData.datasets[0].data).toEqual([1, 1, 2]);

    const weekdays = result.current.weekDayChartData.datasets[0].data;
    expect(weekdays).toHaveLength(7);
    expect(weekdays[1]).toBe(1); // Monday 2026-09-21
    expect(weekdays[2]).toBe(1); // Tuesday 2026-09-22
    expect(weekdays.reduce((sum, value) => sum + value, 0)).toBe(4);
  });

  it("keeps only the last twelve months", () => {
    const months = Array.from({ length: 13 }, (_, index) => {
      const year = 2025 + Math.floor(index / 12);
      const month = (index % 12) + 1;
      return `${year}-${String(month).padStart(2, "0")}`;
    });

    const manyLogs = months.map((month, index) =>
      log({
        id: index + 1,
        mediaId: index + 1,
        date: `${month}-15`,
        media: {
          id: index + 1,
          externalId: `tmdb-${index + 1}`,
          title: `Title ${index + 1}`,
          type: MediaTypeEnum.MOVIES,
        },
      })
    );

    const { result } = renderStats(manyLogs);

    expect(result.current.monthChartData.labels).toHaveLength(12);
    expect(result.current.monthChartData.labels[0]).toBe("02/25");
    expect(result.current.monthChartData.labels[11]).toBe("01/26");
  });

  it("returns zeroed statistics for an empty list", () => {
    const { result } = renderStats([]);

    expect(result.current.totalLogs).toBe(0);
    expect(result.current.totalTitles).toBe(0);
    expect(result.current.averageRating).toBe(0);
    expect(result.current.completionRate).toBe(0);
    expect(result.current.topLogged).toEqual([]);
    expect(result.current.ratingChartData.datasets[0].data).toEqual(
      Array(10).fill(0)
    );
  });

  it("treats missing logs as an empty list", () => {
    const { result } = renderStats(undefined);

    expect(result.current.totalLogs).toBe(0);
    expect(result.current.typeChartData.datasets[0].data).toEqual(
      Array(7).fill(0)
    );
  });
});
