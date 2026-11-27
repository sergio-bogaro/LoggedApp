import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchWithTimeout } from "@/lib/fetchWithTimeout";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.useRealTimers();
});

describe("fetchWithTimeout", () => {
  it("returns the fetch response when it resolves in time", async () => {
    const response = new Response("ok", { status: 200 });
    const fetchMock = vi.fn().mockResolvedValue(response);
    globalThis.fetch = fetchMock;

    const result = await fetchWithTimeout("/api/health", {}, 1_000);

    expect(result).toBe(response);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe("/api/health");
    expect(fetchMock.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it("aborts the request when the timeout elapses", async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn(
      (_input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        })
    );
    globalThis.fetch = fetchMock;

    const request = fetchWithTimeout("/api/slow", {}, 500);
    const rejection = expect(request).rejects.toMatchObject({ name: "AbortError" });

    await vi.advanceTimersByTimeAsync(500);
    await rejection;
  });

  it("forwards an external abort signal", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn(
      (_input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        })
    );
    globalThis.fetch = fetchMock;

    const request = fetchWithTimeout(
      "/api/slow",
      { signal: controller.signal },
      5_000
    );
    controller.abort();

    await expect(request).rejects.toMatchObject({ name: "AbortError" });
  });

  it("clears the timeout after a successful request", async () => {
    const clearSpy = vi.spyOn(window, "clearTimeout");
    globalThis.fetch = vi.fn().mockResolvedValue(new Response("ok"));

    await fetchWithTimeout("/api/health", {}, 1_000);

    expect(clearSpy).toHaveBeenCalled();
  });
});
