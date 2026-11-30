import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useReviewSelection } from "./useReviewSelection";

import { makeReviewItem } from "@/test/factories";

const READY = makeReviewItem({ key: "sync:1", match: "ready" });
const VALIDATION = makeReviewItem({
  key: "sync:2",
  match: "needs_validation",
});
const ALREADY = makeReviewItem({
  key: "sync:3",
  match: "already_in_library",
});

describe("useReviewSelection", () => {
  it("selects only ready matches by default", () => {
    const { result } = renderHook(() =>
      useReviewSelection({
        items: [READY, VALIDATION, ALREADY],
        scopeKey: "pending",
      })
    );

    expect(result.current.keys).toEqual(["sync:1"]);
    expect(result.current.selectedCount).toBe(1);
    expect(result.current.isSelected("sync:2")).toBe(false);
  });

  it("materializes the default selection when toggling", () => {
    const { result } = renderHook(() =>
      useReviewSelection({
        items: [READY, VALIDATION],
        scopeKey: "pending",
      })
    );

    act(() => result.current.toggle("sync:2"));
    expect(result.current.isSelected("sync:1")).toBe(true);
    expect(result.current.isSelected("sync:2")).toBe(true);

    act(() => result.current.toggle("sync:1"));
    expect(result.current.isSelected("sync:1")).toBe(false);
    expect(result.current.isSelected("sync:2")).toBe(true);
  });

  it("applies all keys from the server and clears them", () => {
    const { result } = renderHook(() =>
      useReviewSelection({
        items: [READY, VALIDATION, ALREADY],
        scopeKey: "pending",
      })
    );

    act(() => result.current.selectKeys(["sync:1", "sync:2", "sync:3"]));
    expect(result.current.allSelected).toBe(true);
    expect(result.current.selectedCount).toBe(3);

    act(() => result.current.clear());
    expect(result.current.allSelected).toBe(false);
    expect(result.current.selectedCount).toBe(0);
  });

  it("returns to the default rule when the scope changes", () => {
    const { result, rerender } = renderHook(
      ({ scopeKey }: { scopeKey: string }) =>
        useReviewSelection({
          items: [READY, VALIDATION],
          scopeKey,
        }),
      { initialProps: { scopeKey: "pending" } }
    );

    act(() => result.current.clear());
    expect(result.current.selectedCount).toBe(0);

    rerender({ scopeKey: "ready" });

    expect(result.current.isSelected("sync:1")).toBe(true);
    expect(result.current.isSelected("sync:2")).toBe(false);
  });
});
