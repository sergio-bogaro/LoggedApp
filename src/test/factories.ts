import type { MediaLogWithMedia } from "@/querries/media/logged";
import type { User } from "@/types/auth";
import type { MediaLogResponse, MediaResponse } from "@/types/logged";
import { MediaStatusEnum, MediaTypeEnum } from "@/types/media";
import type { MediaListItem } from "@/types/mediaList";
import type { ReviewItem } from "@/types/review";

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    username: "reader",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    ratingMode: "stars5",
    viewMode: "list",
    trackMovies: true,
    trackAnime: true,
    trackManga: true,
    trackGames: true,
    trackBooks: true,
    trackMusic: true,
    trackSeries: true,
    ...overrides,
  };
}

export function makeMedia(overrides: Partial<MediaResponse> = {}): MediaResponse {
  return {
    id: 1,
    userId: 1,
    externalId: "tmdb-603",
    title: "The Matrix",
    type: MediaTypeEnum.MOVIES,
    status: MediaStatusEnum.FINISHED,
    description: "A computer hacker learns the truth.",
    coverUrl: "https://image.tmdb.org/t/p/w500/matrix.jpg",
    releaseDate: "1999-03-31",
    rating: 9,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    logCount: 1,
    lastLogDate: "2026-09-21",
    tags: ["sci-fi"],
    ...overrides,
  };
}

export function makeLog(overrides: Partial<MediaLogWithMedia> = {}): MediaLogWithMedia {
  const base: MediaLogResponse = {
    id: 1,
    userId: 1,
    mediaId: 1,
    date: "2026-09-21",
    status: MediaStatusEnum.FINISHED,
    rating: 9,
    createdAt: "2026-09-21T00:00:00Z",
  };

  return {
    ...base,
    media: {
      id: base.mediaId,
      externalId: "tmdb-603",
      title: "The Matrix",
      type: MediaTypeEnum.MOVIES,
      coverUrl: "https://image.tmdb.org/t/p/w500/matrix.jpg",
      releaseDate: "1999-03-31",
    },
    ...overrides,
  };
}

export function makeListItem(overrides: Partial<MediaListItem> = {}): MediaListItem {
  return {
    id: 10,
    userId: 1,
    mediaType: MediaTypeEnum.MOVIES,
    mediaId: 1,
    listType: "favorites",
    dateLog: "2026-09-21",
    media: {
      id: 1,
      externalId: "tmdb-603",
      title: "The Matrix",
      coverUrl: "https://image.tmdb.org/t/p/w500/matrix.jpg",
      releaseDate: "1999-03-31",
      type: MediaTypeEnum.MOVIES,
    },
    ...overrides,
  };
}

export function makeReviewItem(overrides: Partial<ReviewItem> = {}): ReviewItem {
  return {
    key: "manual:1",
    source: "manual",
    provider: "trakt",
    mediaType: MediaTypeEnum.MOVIES,
    title: "The Matrix",
    year: 1999,
    overview: null,
    sourceUrl: null,
    coverUrl: null,
    externalRefs: {},
    action: "log",
    targetStatus: MediaStatusEnum.FINISHED,
    rating: null,
    review: null,
    watchedDate: null,
    logs: [],
    inBacklog: false,
    backlogDate: null,
    candidate: null,
    candidates: [],
    selected: null,
    match: "ready",
    error: null,
    state: "pending",
    ignored: false,
    jobId: null,
    jobStatus: null,
    syncRunAt: null,
    origin: "review",
    commitOutcome: null,
    commitReason: null,
    logsCreated: 0,
    backlogAdded: false,
    createdAt: null,
    updatedAt: null,
    ...overrides,
  };
}
