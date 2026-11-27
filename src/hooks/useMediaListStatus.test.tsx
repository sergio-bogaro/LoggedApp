import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMediaListStatus } from "./useMediaListStatus";

import { getBacklog, getFavorites } from "@/querries/media/listItems";
import { makeListItem, makeUser } from "@/test/factories";
import { createTestQueryClient, createTestStore } from "@/test/render";
import { MediaTypeEnum } from "@/types/media";
import type { MediaItem } from "@/types/media";

vi.mock("@/querries/media/listItems", () => ({
  getFavorites: vi.fn(),
  getBacklog: vi.fn(),
}));

const mediaItem: MediaItem = {
  id: "tmdb-603",
  title: "The Matrix",
  type: MediaTypeEnum.MOVIES,
  coverUrl: "",
};

function renderStatus(options: { authenticated?: boolean } = {}) {
  const { authenticated = true } = options;
  const store = createTestStore({
    auth: {
      user: authenticated ? makeUser() : null,
      isAuthenticated: authenticated,
    },
  });
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </Provider>
    );
  }

  return renderHook(() => useMediaListStatus(mediaItem), { wrapper: Wrapper });
}

beforeEach(() => {
  vi.mocked(getFavorites).mockResolvedValue([]);
  vi.mocked(getBacklog).mockResolvedValue([]);
});

describe("useMediaListStatus", () => {
  it("finds the item in favorites", async () => {
    vi.mocked(getFavorites).mockResolvedValue([
      makeListItem({ id: 10, listType: "favorites" }),
    ]);

    const { result } = renderStatus();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.favoritesStatus).toEqual({ inList: true, itemId: 10 });
    expect(result.current.backlogStatus).toEqual({ inList: false, itemId: null });
  });

  it("finds the item in the backlog", async () => {
    vi.mocked(getBacklog).mockResolvedValue([
      makeListItem({
        id: 22,
        listType: "backlog",
        media: {
          id: 1,
          externalId: "tmdb-603",
          title: "The Matrix",
          type: MediaTypeEnum.MOVIES,
        },
      }),
    ]);

    const { result } = renderStatus();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.backlogStatus).toEqual({ inList: true, itemId: 22 });
    expect(result.current.favoritesStatus).toEqual({ inList: false, itemId: null });
  });

  it("requires the media type and external id to match", async () => {
    vi.mocked(getFavorites).mockResolvedValue([
      makeListItem({
        id: 10,
        mediaType: MediaTypeEnum.ANIME,
        media: {
          id: 1,
          externalId: "tmdb-603",
          title: "The Matrix",
          type: MediaTypeEnum.ANIME,
        },
      }),
    ]);

    const { result } = renderStatus();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.favoritesStatus).toEqual({ inList: false, itemId: null });
  });

  it("does not query lists while logged out", async () => {
    const { result } = renderStatus({ authenticated: false });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(getFavorites).not.toHaveBeenCalled();
    expect(getBacklog).not.toHaveBeenCalled();
    expect(result.current.favoritesStatus.inList).toBe(false);
  });
});
