import { enUS, ptBR } from "date-fns/locale";
import { enUS as dayPickerEnUS, ptBR as dayPickerPtBR } from "react-day-picker/locale";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  formatDisplayDate,
  formatFromIsoDate,
  formatLongDate,
  formatMonthLabel,
  formatShortDay,
  monthKey,
  newIsoDate,
  parseIsoDate,
  resolveDayPickerLocale,
  resolvePeriodRange,
  toIsoDate,
  toIsoDay,
} from "@/utils/date";

afterEach(() => {
  vi.useRealTimers();
});

describe("newIsoDate", () => {
  it("formats the local current date as yyyy-MM-dd", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 23, 59, 59));

    expect(newIsoDate()).toBe("2026-01-05");
  });
});

describe("toIsoDate", () => {
  it("keeps a complete date and drops the time portion", () => {
    expect(toIsoDate("2026-09-21")).toBe("2026-09-21");
    expect(toIsoDate("2026-09-21T10:30:00Z")).toBe("2026-09-21");
  });

  it("completes missing month and day", () => {
    expect(toIsoDate("2026-09")).toBe("2026-09-01");
    expect(toIsoDate("2026")).toBe("2026-01-01");
  });

  it("rejects impossible dates and unrecognizable years", () => {
    expect(toIsoDate("2026-02-30")).toBeUndefined();
    expect(toIsoDate("2026-13")).toBeUndefined();
    expect(toIsoDate("not-a-date")).toBeUndefined();
    expect(toIsoDate("")).toBeUndefined();
    expect(toIsoDate(null)).toBeUndefined();
    expect(toIsoDate(undefined)).toBeUndefined();
  });
});

describe("formatFromIsoDate", () => {
  it("formats day-first and month-first", () => {
    expect(formatFromIsoDate("2026-09-21")).toBe("21/09/2026");
    expect(formatFromIsoDate("2026-09-21", "mm/dd/yyyy")).toBe("09/21/2026");
  });

  it("returns null for missing or malformed input", () => {
    expect(formatFromIsoDate(undefined)).toBeNull();
    expect(formatFromIsoDate("21/09/2026")).toBeNull();
  });
});

describe("parseIsoDate", () => {
  it("parses as a local date, preserving the calendar day", () => {
    const date = parseIsoDate("2026-09-21");

    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(8);
    expect(date?.getDate()).toBe(21);
  });

  it("ignores the time portion and returns null for invalid input", () => {
    expect(parseIsoDate("2026-09-21T23:59:59Z")?.getDate()).toBe(21);
    expect(parseIsoDate("")).toBeNull();
    expect(parseIsoDate(null)).toBeNull();
    expect(parseIsoDate("21/09/2026")).toBeNull();
  });
});

describe("locale helpers", () => {
  it("resolves date-fns locales from the language tag", () => {
    expect(resolveDayPickerLocale("pt-BR")).toBe(dayPickerPtBR);
    expect(resolveDayPickerLocale("en-US")).toBe(dayPickerEnUS);
    expect(resolveDayPickerLocale(undefined)).toBe(dayPickerEnUS);
    expect(enUS.code).toBe("en-US");
    expect(ptBR.code).toBe("pt-BR");
  });
});

describe("labels", () => {
  it("builds stable month keys", () => {
    expect(monthKey("2026-09-21")).toBe("2026-09");
  });

  it("formats month labels in both languages", () => {
    expect(formatMonthLabel("2026-09-21", "en")).toBe("September 2026");
    expect(formatMonthLabel("2026-09-21", "pt-BR")).toBe("Setembro 2026");
    expect(formatMonthLabel("invalid", "en")).toBe("");
  });

  it("formats short day labels in both languages", () => {
    expect(formatShortDay("2026-09-21", "en")).toBe("21 Sep");
    expect(formatShortDay("2026-09-21", "pt-BR")).toBe("21 set");
    expect(formatShortDay("invalid", "en")).toBe("");
  });

  it("formats long dates in both languages", () => {
    expect(formatLongDate("2026-09-21", "en")).toBe("September 21st, 2026");
    expect(formatLongDate("2026-09-21", "pt-BR")).toBe("21 de setembro de 2026");
    expect(formatLongDate(null, "en")).toBe("");
  });

  it("formats calendar display dates in both languages", () => {
    const date = new Date(2026, 8, 21);

    expect(formatDisplayDate(date, "en")).toBe("09/21/2026");
    expect(formatDisplayDate(date, "pt-BR")).toBe("21/09/2026");
    expect(formatDisplayDate(undefined, "en")).toBe("");
  });
});

describe("resolvePeriodRange", () => {
  // 2026-09-21 is a Monday: en-US weeks start on Sunday, pt-BR weeks on Monday.
  const now = new Date(2026, 8, 21, 12);

  it("uses the locale's week start (both en-US and pt-BR use Sunday)", () => {
    expect(resolvePeriodRange("week", "en", undefined, now)).toEqual({
      start: "2026-09-20",
      end: "2026-09-26",
    });

    expect(resolvePeriodRange("week", "pt-BR", undefined, now)).toEqual({
      start: "2026-09-20",
      end: "2026-09-26",
    });
  });

  it("uses whole calendar months and years", () => {
    expect(resolvePeriodRange("month", "en", undefined, now)).toEqual({
      start: "2026-09-01",
      end: "2026-09-30",
    });

    expect(resolvePeriodRange("year", "en", undefined, now)).toEqual({
      start: "2026-01-01",
      end: "2026-12-31",
    });
  });

  it("returns the custom range as-is and nothing for all", () => {
    expect(
      resolvePeriodRange("custom", "en", {
        start: "2026-01-10",
        end: "2026-02-20",
      })
    ).toEqual({ start: "2026-01-10", end: "2026-02-20" });

    expect(resolvePeriodRange("custom", "en", {}, now)).toEqual({
      start: undefined,
      end: undefined,
    });

    expect(resolvePeriodRange("all", "en", undefined, now)).toEqual({});
  });
});

describe("toIsoDay", () => {
  it("formats a Date as yyyy-MM-dd using local fields", () => {
    expect(toIsoDay(new Date(2026, 8, 21))).toBe("2026-09-21");
  });
});
