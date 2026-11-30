import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  ACTIVE_JOB_STATUSES,
  IMPORT_JOBS_LIMIT,
  isActiveJobStatus,
  useImportJobs,
  useReadyImportJobs,
} from "./useImportJobs";
import { useReviewCounts } from "./useReviewCounts";

import { listImportJobs } from "@/querries/import";
import { getReviewCounts } from "@/querries/review";
import { createTestQueryClient } from "@/test/render";
import type { ImportJob } from "@/types/importJob";

vi.mock("@/querries/import", () => ({
  listImportJobs: vi.fn(),
  getImportJob: vi.fn(),
  getImportJobItems: vi.fn(),
}));

vi.mock("@/querries/review", () => ({
  getReviewCounts: vi.fn(),
}));

function makeJob(overrides: Partial<ImportJob> = {}): ImportJob {
  return {
    id: 1,
    provider: "trakt",
    inputType: "file",
    status: "ready",
    progressDone: 10,
    progressTotal: 10,
    counts: { total: 10 },
    createdAt: "2026-09-21T00:00:00Z",
    ...overrides,
  };
}

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={createTestQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.mocked(listImportJobs).mockResolvedValue([]);
  vi.mocked(getReviewCounts).mockResolvedValue({
    pending: 0,
    approved: 0,
    dismissed: 0,
    failed: 0,
    ready: 0,
    needsValidation: 0,
    noMatch: 0,
    alreadyInLibrary: 0,
    manualJobs: 0,
    syncItems: 0,
    pendingTasks: 0,
  });
});

describe("isActiveJobStatus", () => {
  it("recognizes queued, parsing and matching jobs", () => {
    expect(ACTIVE_JOB_STATUSES).toEqual(["queued", "parsing", "matching"]);

    for (const status of ACTIVE_JOB_STATUSES) {
      expect(isActiveJobStatus(status)).toBe(true);
    }
  });

  it("rejects finished states and missing values", () => {
    expect(isActiveJobStatus("ready")).toBe(false);
    expect(isActiveJobStatus("done")).toBe(false);
    expect(isActiveJobStatus("failed")).toBe(false);
    expect(isActiveJobStatus("cancelled")).toBe(false);
    expect(isActiveJobStatus(null)).toBe(false);
    expect(isActiveJobStatus(undefined)).toBe(false);
  });
});

describe("useImportJobs", () => {
  it("does not query while there is no user", () => {
    const { result } = renderHook(() => useImportJobs(undefined), { wrapper });

    expect(result.current.isLoading).toBe(false);
    expect(listImportJobs).not.toHaveBeenCalled();
  });

  it("loads the recent jobs for a user", async () => {
    vi.mocked(listImportJobs).mockResolvedValue([makeJob(), makeJob({ id: 2, status: "failed" })]);

    const { result } = renderHook(() => useImportJobs(1), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(listImportJobs).toHaveBeenCalledWith(1, undefined, IMPORT_JOBS_LIMIT);
    expect(result.current.data).toHaveLength(2);
  });
});

describe("useReadyImportJobs", () => {
  it("keeps only jobs ready for review", async () => {
    vi.mocked(listImportJobs).mockResolvedValue([
      makeJob({ id: 1, status: "ready" }),
      makeJob({ id: 2, status: "done" }),
      makeJob({ id: 3, status: "ready" }),
    ]);

    const { result } = renderHook(() => useReadyImportJobs(1), { wrapper });

    await waitFor(() => expect(result.current.data).toHaveLength(2));

    expect(result.current.data?.map((job) => job.id)).toEqual([1, 3]);
  });
});

describe("useReviewCounts", () => {
  it("maps API counts to the sidebar badges", async () => {
    vi.mocked(getReviewCounts).mockResolvedValue({
      pending: 7,
      approved: 0,
      dismissed: 0,
      failed: 0,
      ready: 5,
      needsValidation: 2,
      noMatch: 0,
      alreadyInLibrary: 0,
      manualJobs: 2,
      syncItems: 3,
      pendingTasks: 5,
    });

    const { result } = renderHook(() => useReviewCounts(1), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.manualReady).toBe(2);
    expect(result.current.syncPending).toBe(3);
    expect(result.current.total).toBe(7);
  });

  it("defaults to zero before data arrives", () => {
    const { result } = renderHook(() => useReviewCounts(undefined), { wrapper });

    expect(result.current.manualReady).toBe(0);
    expect(result.current.syncPending).toBe(0);
    expect(result.current.total).toBe(0);
  });
});
