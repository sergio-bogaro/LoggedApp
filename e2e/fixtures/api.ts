import type { Page, Route } from "@playwright/test";

import type {
  SearchMoviesResponse,
  TMDBMovieDetails,
} from "../../src/querries/externalMedia/movies";
import type { MediaLogWithMedia } from "../../src/querries/media/logged";
import type { User } from "../../src/types/auth";
import type {
  ImportCandidate,
  ImportCommitResponse,
} from "../../src/types/import";
import type { ImportJob, ImportJobItem } from "../../src/types/importJob";
import type {
  GlobalSyncSettings,
  SyncProviderInfo,
} from "../../src/types/librarySync";
import type {
  MediaResponse,
  MediaWithLogsResponse,
} from "../../src/types/logged";
import {
  MediaStatusEnum,
  MediaTypeEnum,
} from "../../src/types/media";
import type { MediaListItem } from "../../src/types/mediaList";
import type { ReviewCounts, ReviewItem } from "../../src/types/review";
import type { SuwayomiConfig } from "../../src/types/suwayomi";

import {
  ALTERNATE_CANDIDATE,
  DUNE,
  EMPTY_REVIEW_COUNTS,
  E2E_USER,
  GLOBAL_SYNC_SETTINGS,
  IMPORT_JOB_COMMIT,
  IMPORT_PROVIDERS,
  MATRIX,
  READY_IMPORT_JOB,
  REVIEW_COMMIT,
  SUWAYOMI_CONFIG,
  SYNC_PROVIDERS,
} from "./data";

const API_ORIGIN = "http://logged.test";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "access-control-allow-headers": "content-type",
};

export interface ApiScenario {
  user?: User;
  media?: MediaResponse[];
  logs?: MediaLogWithMedia[];
  favorites?: MediaListItem[];
  backlog?: MediaListItem[];
  reviewItems?: ReviewItem[];
  reviewCounts?: ReviewCounts;
  importJobs?: ImportJob[];
  importJobItems?: ImportJobItem[];
  importCommit?: ImportCommitResponse;
  providers?: typeof IMPORT_PROVIDERS;
  tmdbConfigured?: boolean;
  igdbConfigured?: boolean;
  tmdbSearch?: SearchMoviesResponse;
  tmdbMovie?: TMDBMovieDetails;
  existingMedia?: MediaWithLogsResponse | null;
  searchCandidates?: ImportCandidate[];
  suwayomiConfig?: SuwayomiConfig;
  globalSettings?: GlobalSyncSettings;
  syncProviders?: SyncProviderInfo[];
  syncTestOk?: boolean;
  suwayomiTestOk?: boolean;
}

interface ApiState {
  user: User;
  media: MediaResponse[];
  logs: MediaLogWithMedia[];
  favorites: MediaListItem[];
  backlog: MediaListItem[];
  reviewItems: ReviewItem[];
  reviewCounts: ReviewCounts;
  importJobs: ImportJob[];
  importJobItems: ImportJobItem[];
  tmdbConfigured: boolean;
  igdbConfigured: boolean;
  suwayomiConfig: SuwayomiConfig;
  globalSettings: GlobalSyncSettings;
  syncProviders: SyncProviderInfo[];
  syncTestOk: boolean;
  suwayomiTestOk: boolean;
}

async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    headers: {
      ...CORS_HEADERS,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

async function noContent(route: Route) {
  await route.fulfill({
    status: 204,
    headers: CORS_HEADERS,
    body: "",
  });
}

function readBody(route: Route): Record<string, unknown> {
  try {
    return (route.request().postDataJSON() as Record<string, unknown>) ?? {};
  } catch {
    return {};
  }
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function optionalStr(value: unknown): string | undefined {
  const text = str(value);
  return text.length > 0 ? text : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function filterMedia(media: MediaResponse[], url: URL): MediaResponse[] {
  let result = [...media];
  const types = url.searchParams.getAll("type");
  if (types.length > 0) {
    result = result.filter((item) => types.includes(item.type));
  }

  const status = url.searchParams.get("status");
  if (status) {
    result = result.filter((item) => item.status === status);
  }

  const search = url.searchParams.get("search");
  if (search) {
    const needle = search.toLowerCase();
    result = result.filter((item) => item.title.toLowerCase().includes(needle));
  }

  if (url.searchParams.get("has_logs") === "true") {
    result = result.filter((item) => item.logCount > 0);
  }

  const tags = url.searchParams.getAll("tags");
  if (tags.length > 0) {
    result = result.filter((item) =>
      tags.every((tag) => item.tags?.includes(tag))
    );
  }

  return result;
}

function paginate<T>(items: T[], url: URL): T[] {
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const limit = Number(url.searchParams.get("limit") ?? 0);
  if (!Number.isFinite(offset) || offset < 0) return items;
  if (!Number.isFinite(limit) || limit <= 0) return items.slice(offset);
  return items.slice(offset, offset + limit);
}

function filterLogs(logs: MediaLogWithMedia[], url: URL): MediaLogWithMedia[] {
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");

  return logs.filter((log) => {
    if (start && log.date < start) return false;
    if (end && log.date > end) return false;
    return true;
  });
}

function computedReviewCounts(items: ReviewItem[]): ReviewCounts {
  const pending = items.filter((item) => item.state === "pending").length;

  return {
    ...EMPTY_REVIEW_COUNTS,
    pending,
    approved: items.filter((item) => item.state === "approved").length,
    dismissed: items.filter((item) => item.state === "dismissed").length,
    failed: items.filter((item) => item.state === "failed").length,
    ready: items.filter((item) => item.match === "ready").length,
    needsValidation: items.filter((item) => item.match === "needs_validation").length,
    noMatch: items.filter((item) => item.match === "no_match").length,
    alreadyInLibrary: items.filter((item) => item.match === "already_in_library").length,
    manualJobs: pending > 0 ? 1 : 0,
    pendingTasks: pending,
  };
}

function adjustReviewCounts(
  counts: ReviewCounts,
  from: ReviewItem["state"],
  to: ReviewItem["state"]
) {
  if (from === to) return;

  const decrement = (state: ReviewItem["state"]) => {
    if (state === "pending") {
      counts.pending = Math.max(0, counts.pending - 1);
      counts.pendingTasks = Math.max(0, counts.pendingTasks - 1);
    } else if (state === "approved") {
      counts.approved = Math.max(0, counts.approved - 1);
    } else if (state === "dismissed") {
      counts.dismissed = Math.max(0, counts.dismissed - 1);
    } else if (state === "failed") {
      counts.failed = Math.max(0, counts.failed - 1);
    }
  };

  const increment = (state: ReviewItem["state"]) => {
    if (state === "pending") {
      counts.pending += 1;
      counts.pendingTasks += 1;
    } else if (state === "approved") {
      counts.approved += 1;
    } else if (state === "dismissed") {
      counts.dismissed += 1;
    } else if (state === "failed") {
      counts.failed += 1;
    }
  };

  decrement(from);
  increment(to);
}

function filteredReviewItems(
  items: ReviewItem[],
  url: URL
): ReviewItem[] {
  const state = url.searchParams.get("state") ?? "pending";
  const match = url.searchParams.get("match");
  const source = url.searchParams.get("source");

  return items.filter((item) => {
    if (state !== "all" && item.state !== state) return false;
    if (match && match !== "all" && item.match !== match) return false;
    if (source && source !== "all" && item.source !== source) return false;
    return true;
  });
}

function reviewResponse(
  items: ReviewItem[],
  counts: ReviewCounts,
  url: URL
) {
  const filtered = filteredReviewItems(items, url);
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const limit = Number(url.searchParams.get("limit") ?? 50);

  return {
    items: filtered.slice(offset, offset + limit),
    total: filtered.length,
    counts,
    offset,
    limit,
  };
}

function mediaSummary(media: MediaResponse) {
  return {
    id: media.id,
    externalId: media.externalId,
    title: media.title,
    type: media.type,
    coverUrl: media.coverUrl,
    imagePath: media.imagePath,
    releaseDate: media.releaseDate,
  };
}

function mediaListItem(
  id: number,
  listType: "favorites" | "backlog",
  body: Record<string, unknown>
): MediaListItem {
  return {
    id,
    userId: 1,
    mediaType: (body.mediaType as MediaTypeEnum) ?? MediaTypeEnum.MOVIES,
    mediaId: 1,
    listType,
    dateLog: "2026-11-27",
    media: {
      id: 1,
      externalId: str(body.externalId),
      title: str(body.title),
      description: optionalStr(body.description),
      coverUrl: optionalStr(body.coverUrl),
      releaseDate: optionalStr(body.releaseDate),
      type: (body.mediaType as MediaTypeEnum) ?? MediaTypeEnum.MOVIES,
    },
  };
}

export async function mockApi(page: Page, scenario: ApiScenario = {}) {
  const reviewItems = structuredClone(scenario.reviewItems ?? []);

  const state: ApiState = {
    user: { ...(scenario.user ?? E2E_USER) },
    media: structuredClone(scenario.media ?? [MATRIX, DUNE]),
    logs: structuredClone(scenario.logs ?? []),
    favorites: structuredClone(scenario.favorites ?? []),
    backlog: structuredClone(scenario.backlog ?? []),
    reviewItems,
    reviewCounts: scenario.reviewCounts
      ? { ...scenario.reviewCounts }
      : computedReviewCounts(reviewItems),
    importJobs: structuredClone(scenario.importJobs ?? []),
    importJobItems: structuredClone(scenario.importJobItems ?? []),
    tmdbConfigured: scenario.tmdbConfigured ?? true,
    igdbConfigured: scenario.igdbConfigured ?? true,
    suwayomiConfig: { ...(scenario.suwayomiConfig ?? SUWAYOMI_CONFIG) },
    globalSettings: { ...(scenario.globalSettings ?? GLOBAL_SYNC_SETTINGS) },
    syncProviders: structuredClone(scenario.syncProviders ?? SYNC_PROVIDERS),
    syncTestOk: scenario.syncTestOk ?? true,
    suwayomiTestOk: scenario.suwayomiTestOk ?? true,
  };

  await page.route(`${API_ORIGIN}/**`, async (route) => {
    const request = route.request();
    const method = request.method();
    const url = new URL(request.url());
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (method === "OPTIONS") {
      await noContent(route);
      return;
    }

    /* ------------------------------- auth ------------------------------- */

    if (path === "/auth/login" && method === "POST") {
      const body = readBody(route);
      const valid =
        str(body.password) === "secret" && str(body.username).length > 0;

      if (valid) {
        await json(route, { user: state.user, message: "ok" });
      } else {
        await json(route, { detail: "Invalid username or password" }, 401);
      }
      return;
    }

    if (path === "/auth/register" && method === "POST") {
      const body = readBody(route);
      state.user = {
        ...state.user,
        username: str(body.username) || state.user.username,
      };
      await json(route, state.user);
      return;
    }

    if (path.startsWith("/auth/users/")) {
      if (method === "PUT") {
        const body = readBody(route);
        const {
          tmdbApiKey,
          igdbClientId,
          igdbClientSecret,
          ...userPatch
        } = body;

        if (tmdbApiKey !== undefined) {
          state.tmdbConfigured = str(tmdbApiKey).length > 0;
        }
        if (igdbClientId !== undefined || igdbClientSecret !== undefined) {
          state.igdbConfigured =
            str(igdbClientId).length > 0 && str(igdbClientSecret).length > 0;
        }

        state.user = { ...state.user, ...(userPatch as Partial<User>) };
        await json(route, state.user);
      } else {
        await json(route, state.user);
      }
      return;
    }

    /* ------------------------------- media ------------------------------ */

    if (path === "/api/media/tags" && method === "GET") {
      await json(route, ["sci-fi"]);
      return;
    }

    if (path === "/api/media/batch-check" && method === "POST") {
      await json(route, {});
      return;
    }

    if (
      path.startsWith("/api/media/external/") &&
      path.endsWith("/with-logs") &&
      method === "GET"
    ) {
      if (scenario.existingMedia !== undefined) {
        if (scenario.existingMedia === null) {
          await json(route, { detail: "Not found" }, 404);
        } else {
          await json(route, scenario.existingMedia);
        }
        return;
      }

      const externalId = path.split("/").slice(-2)[0];
      const item = state.media.find((entry) => entry.externalId === externalId);
      if (!item) {
        await json(route, { detail: "Not found" }, 404);
        return;
      }

      await json(route, {
        ...item,
        logs: state.logs
          .filter((log) => log.mediaId === item.id)
          .map(({ media: _media, ...log }) => log),
      });
      return;
    }

    if (path.startsWith("/api/media/external/") && method === "GET") {
      await json(route, { detail: "Not found" }, 404);
      return;
    }

    if (path === "/api/media" && method === "GET") {
      const filtered = filterMedia(state.media, url);
      await json(route, paginate(filtered, url));
      return;
    }

    if (path === "/api/media" && method === "POST") {
      const body = readBody(route);
      const id = Math.max(0, ...state.media.map((item) => item.id)) + 1;
      const item: MediaResponse = {
        id,
        userId: 1,
        externalId: str(body.externalId),
        title: str(body.title),
        type: (body.type as MediaTypeEnum) ?? MediaTypeEnum.MOVIES,
        status: (body.status as MediaStatusEnum | null) ?? null,
        description: optionalStr(body.description),
        coverUrl: optionalStr(body.coverUrl),
        releaseDate: optionalStr(body.releaseDate),
        rating: optionalNumber(body.rating),
        review: optionalStr(body.review),
        createdAt: "2026-11-27T12:00:00Z",
        updatedAt: "2026-11-27T12:00:00Z",
        logCount: 0,
        tags: Array.isArray(body.tags) ? (body.tags as string[]) : undefined,
      };

      state.media.push(item);
      await json(route, item);
      return;
    }

    if (/^\/api\/media\/\d+$/.test(path)) {
      const id = Number(path.split("/").pop());
      const index = state.media.findIndex((entry) => entry.id === id);

      if (method === "GET") {
        await json(route, state.media[index] ?? { detail: "Not found" }, index >= 0 ? 200 : 404);
      } else if (method === "PATCH" && index >= 0) {
        const body = readBody(route);
        state.media[index] = {
          ...state.media[index],
          ...(body as Partial<MediaResponse>),
          updatedAt: "2026-11-27T12:00:00Z",
        };
        await json(route, state.media[index]);
      } else if (method === "DELETE" && index >= 0) {
        state.media.splice(index, 1);
        await noContent(route);
      } else {
        await json(route, { detail: "Not found" }, 404);
      }
      return;
    }

    /* ------------------------------ logs -------------------------------- */

    if (path.startsWith("/api/media-logs/media/") && method === "GET") {
      const mediaId = Number(path.split("/").pop());
      await json(route, state.logs.filter((log) => log.mediaId === mediaId));
      return;
    }

    if (path === "/api/media-logs" && method === "GET") {
      const filtered = filterLogs(state.logs, url);
      await json(route, paginate(filtered, url));
      return;
    }

    if (path === "/api/media-logs" && method === "POST") {
      const body = readBody(route);
      const id = Math.max(0, ...state.logs.map((log) => log.id)) + 1;
      const mediaId = Number(body.mediaId);
      const media = state.media.find((item) => item.id === mediaId);
      const log: MediaLogWithMedia = {
        id,
        userId: 1,
        mediaId,
        date: str(body.date),
        status: (body.status as MediaStatusEnum | null) ?? null,
        rating: optionalNumber(body.rating),
        review: optionalStr(body.review),
        startDate: optionalStr(body.startDate),
        endDate: optionalStr(body.endDate),
        createdAt: "2026-11-27T12:00:00Z",
        media: media ? mediaSummary(media) : null,
      };

      state.logs.push(log);
      if (media) {
        media.logCount += 1;
        media.lastLogDate = log.date;
      }
      await json(route, log);
      return;
    }

    if (/^\/api\/media-logs\/\d+$/.test(path)) {
      const id = Number(path.split("/").pop());
      const index = state.logs.findIndex((log) => log.id === id);

      if (method === "PATCH" && index >= 0) {
        const body = readBody(route);
        state.logs[index] = {
          ...state.logs[index],
          ...(body as Partial<MediaLogWithMedia>),
          media: state.logs[index].media,
        };
        await json(route, state.logs[index]);
      } else if (method === "DELETE" && index >= 0) {
        state.logs.splice(index, 1);
        await noContent(route);
      } else {
        await json(route, { detail: "Not found" }, 404);
      }
      return;
    }

    /* --------------------------- favorites ------------------------------ */

    if (path.startsWith("/api/favorites")) {
      if (method === "GET") {
        await json(route, state.favorites);
      } else if (method === "POST") {
        const item = mediaListItem(
          900 + state.favorites.length,
          "favorites",
          readBody(route)
        );
        state.favorites.push(item);
        await json(route, item);
      } else {
        const id = Number(path.split("/").pop());
        const index = state.favorites.findIndex((item) => item.id === id);
        if (index >= 0) state.favorites.splice(index, 1);
        await noContent(route);
      }
      return;
    }

    if (path.startsWith("/api/backlog")) {
      if (method === "GET") {
        await json(route, state.backlog);
      } else if (method === "POST") {
        const item = mediaListItem(
          800 + state.backlog.length,
          "backlog",
          readBody(route)
        );
        state.backlog.push(item);
        await json(route, item);
      } else {
        const id = Number(path.split("/").pop());
        const index = state.backlog.findIndex((item) => item.id === id);
        if (index >= 0) state.backlog.splice(index, 1);
        await noContent(route);
      }
      return;
    }

    /* ------------------------------ review ------------------------------ */

    if (path === "/api/review/counts" && method === "GET") {
      await json(route, state.reviewCounts);
      return;
    }

    if (path === "/api/review/items" && method === "GET") {
      await json(
        route,
        reviewResponse(state.reviewItems, state.reviewCounts, url)
      );
      return;
    }

    if (path === "/api/review/keys" && method === "GET") {
      await json(
        route,
        filteredReviewItems(state.reviewItems, url)
          .filter((item) => item.state === "pending" && item.candidate)
          .map((item) => item.key)
      );
      return;
    }

    if (path === "/api/review/commit" && method === "POST") {
      const body = readBody(route);
      const keys = Array.isArray(body.keys) ? (body.keys as string[]) : [];

      for (const key of keys) {
        const item = state.reviewItems.find((entry) => entry.key === key);
        if (!item) continue;
        adjustReviewCounts(state.reviewCounts, item.state, "approved");
        item.state = "approved";
      }

      await json(route, REVIEW_COMMIT);
      return;
    }

    if (path === "/api/review/state" && method === "POST") {
      const body = readBody(route);
      const keys = Array.isArray(body.keys) ? (body.keys as string[]) : [];
      const next = body.state === "dismissed" ? "dismissed" : "pending";

      for (const key of keys) {
        const item = state.reviewItems.find((entry) => entry.key === key);
        if (!item) continue;
        adjustReviewCounts(state.reviewCounts, item.state, next);
        item.state = next;
        item.ignored = next === "dismissed";
      }

      await noContent(route);
      return;
    }

    if (path.startsWith("/api/review/items/") && method === "PATCH") {
      const key = decodeURIComponent(path.slice("/api/review/items/".length));
      const item = state.reviewItems.find((entry) => entry.key === key);
      if (item) {
        const body = readBody(route);
        if ("selected" in body) {
          item.selected = body.selected as ImportCandidate | null;
        }
        if ("ignored" in body) {
          item.ignored = Boolean(body.ignored);
        }
      }
      await noContent(route);
      return;
    }

    /* ------------------------------ import ------------------------------ */

    if (path === "/api/import/search" && method === "POST") {
      await json(route, scenario.searchCandidates ?? [ALTERNATE_CANDIDATE]);
      return;
    }

    if (path === "/api/import/providers" && method === "GET") {
      await json(route, scenario.providers ?? IMPORT_PROVIDERS);
      return;
    }

    if (path === "/api/import/jobs" && method === "GET") {
      await json(route, state.importJobs);
      return;
    }

    if (path === "/api/import/jobs" && method === "POST") {
      await json(route, READY_IMPORT_JOB);
      return;
    }

    if (/^\/api\/import\/jobs\/\d+\/items\/\d+$/.test(path) && method === "PATCH") {
      const itemId = Number(path.split("/").pop());
      const item = state.importJobItems.find((entry) => entry.id === itemId);
      if (item) {
        const body = readBody(route);
        if ("selected" in body) {
          item.selected = body.selected as ImportCandidate | null;
        }
        if ("ignored" in body) {
          item.ignored = Boolean(body.ignored);
        }
      }
      await noContent(route);
      return;
    }

    if (/^\/api\/import\/jobs\/\d+\/items$/.test(path) && method === "GET") {
      const items = state.importJobItems;
      await json(route, {
        items,
        total: items.length,
        offset: 0,
        limit: 50,
        counts: {
          total: items.length,
          log: items.filter((item) => item.logs.length > 0).length,
          backlog: items.filter((item) => item.inBacklog).length,
          validated: items.filter((item) => item.matchStatus === "matched").length,
          attention: items.filter((item) => item.matchStatus === "ambiguous").length,
          errors: items.filter((item) => item.matchStatus === "error").length,
        },
      });
      return;
    }

    if (/^\/api\/import\/jobs\/\d+\/commit$/.test(path) && method === "POST") {
      await json(route, scenario.importCommit ?? IMPORT_JOB_COMMIT);
      return;
    }

    if (/^\/api\/import\/jobs\/\d+\/cancel$/.test(path) && method === "POST") {
      const id = Number(path.split("/")[4]);
      const job = state.importJobs.find((entry) => entry.id === id);
      if (job) job.status = "cancelled";
      await json(route, job ?? { ...READY_IMPORT_JOB, status: "cancelled" });
      return;
    }

    if (/^\/api\/import\/jobs\/\d+$/.test(path)) {
      const id = Number(path.split("/").pop());
      const index = state.importJobs.findIndex((entry) => entry.id === id);

      if (method === "DELETE") {
        if (index >= 0) state.importJobs.splice(index, 1);
        await noContent(route);
      } else {
        await json(route, state.importJobs[index] ?? READY_IMPORT_JOB);
      }
      return;
    }

    /* --------------------------- integrations --------------------------- */

    if (path === "/api/tmdb/config" && method === "GET") {
      await json(route, {
        configured: state.tmdbConfigured,
        source: state.tmdbConfigured ? "user" : "none",
      });
      return;
    }

    if (path === "/api/igdb/config" && method === "GET") {
      await json(route, {
        configured: state.igdbConfigured,
        source: state.igdbConfigured ? "user" : "none",
      });
      return;
    }

    if (path === "/api/tmdb/search" && method === "GET") {
      await json(
        route,
        scenario.tmdbSearch ?? {
          page: 1,
          results: [],
          total_pages: 0,
          total_results: 0,
        }
      );
      return;
    }

    if (/^\/api\/tmdb\/movie\/\d+$/.test(path) && method === "GET") {
      await json(
        route,
        scenario.tmdbMovie ?? { detail: "TMDB movie not mocked" },
        scenario.tmdbMovie ? 200 : 404
      );
      return;
    }

    if (path === "/api/integrations/sync-runs/active" && method === "GET") {
      await json(route, null);
      return;
    }

    if (path === "/api/integrations/sync-runs" && method === "POST") {
      await json(route, {
        started: true,
        run: {
          id: "sync-run-e2e",
          userId: 1,
          scope: "all",
          status: "running",
          phase: "working",
          label: "Sync",
          providerIndex: 0,
          providerTotal: state.syncProviders.filter(
            (provider) => provider.connected && provider.enabled
          ).length,
          done: 0,
          total: 0,
          providers: [],
          startedAt: "2026-11-27T10:00:00Z",
          finishedAt: null,
          summary: null,
        },
      });
      return;
    }

    if (path.startsWith("/api/integrations/sync-runs/") && method === "GET") {
      await json(route, {
        id: path.split("/").pop(),
        userId: 1,
        scope: "all",
        status: "success",
        phase: "done",
        label: "Sync",
        providerIndex: 0,
        providerTotal: 0,
        done: 0,
        total: 0,
        providers: [],
        startedAt: "2026-11-27T10:00:00Z",
        finishedAt: "2026-11-27T10:00:01Z",
        summary: {},
      });
      return;
    }

    if (path === "/api/integrations/global") {
      if (method === "PUT") {
        state.globalSettings = {
          ...state.globalSettings,
          ...(readBody(route) as Partial<GlobalSyncSettings>),
        };
      }
      await json(route, state.globalSettings);
      return;
    }

    if (path === "/api/integrations" && method === "GET") {
      await json(route, state.syncProviders);
      return;
    }

    if (/^\/api\/integrations\/[^/]+\/config$/.test(path) && method === "PUT") {
      const providerId = path.split("/")[3];
      const provider = state.syncProviders.find((item) => item.id === providerId);
      if (!provider) {
        await json(route, { detail: "Not found" }, 404);
        return;
      }

      const body = readBody(route);
      const username = optionalStr(body.username);
      const token = optionalStr(body.token);
      provider.enabled = Boolean(body.enabled);
      provider.updatesPerDay = optionalNumber(body.updatesPerDay) ?? 4;
      provider.username = username ?? provider.username;
      provider.connected = Boolean(
        username || token || provider.connected
      );
      provider.hasToken = Boolean(token || provider.hasToken);
      provider.account = username ?? provider.account;

      await json(route, provider);
      return;
    }

    if (/^\/api\/integrations\/[^/]+\/test$/.test(path) && method === "POST") {
      const providerId = path.split("/")[3];
      const provider = state.syncProviders.find((item) => item.id === providerId);
      if (provider) provider.needsReauth = !state.syncTestOk;
      await json(route, {
        ok: state.syncTestOk,
        account: state.syncTestOk
          ? provider?.username ?? provider?.label ?? providerId
          : null,
        error: state.syncTestOk ? null : "Test failed",
      });
      return;
    }

    if (path.startsWith("/api/integrations/") && method === "GET") {
      if (path.endsWith("/statuses")) {
        await json(route, { statuses: [] });
      } else {
        await json(route, { detail: "Not mocked" }, 404);
      }
      return;
    }

    /* ----------------------------- suwayomi ----------------------------- */

    if (path === "/api/suwayomi/config") {
      if (method === "PUT") {
        const body = readBody(route);
        state.suwayomiConfig = {
          ...state.suwayomiConfig,
          configured: str(body.baseUrl).length > 0,
          baseUrl: optionalStr(body.baseUrl) ?? null,
          username: optionalStr(body.username) ?? null,
          enabled: Boolean(body.enabled),
          hasPassword: Boolean(state.suwayomiConfig.hasPassword || body.password),
        };
      }
      await json(route, state.suwayomiConfig);
      return;
    }

    if (path === "/api/suwayomi/test" && method === "POST") {
      await json(route, {
        ok: state.suwayomiTestOk,
        serverName: state.suwayomiTestOk ? "Suwayomi" : null,
        version: state.suwayomiTestOk ? "1.0.0" : null,
        error: state.suwayomiTestOk ? null : "Test failed",
      });
      return;
    }

    if (path === "/api/suwayomi/categories" && method === "GET") {
      await json(route, { categories: [], stale: false });
      return;
    }

    if (path === "/api/suwayomi/sync" && method === "POST") {
      await json(route, { status: "success", summary: {} });
      return;
    }

    await json(route, { detail: `No mock for ${method} ${path}` }, 404);
  });

  /*
   * Covers and metadata come from external hosts in real use. Abort them so the
   * suite never depends on the network; local app assets and the mocked API are
   * excluded from this route.
   */
  await page.route(
    /^https?:\/\/(?!(?:localhost|127\.0\.0\.1|logged\.test)(?::|\/))/,
    (route) => route.abort()
  );
}
