import type {
  Movie,
  SearchMoviesResponse,
  TMDBMovieDetails,
} from "../../src/querries/externalMedia/movies";
import type { MediaLogWithMedia } from "../../src/querries/media/logged";
import type { User } from "../../src/types/auth";
import type { ImportCandidate, ImportCommitResponse, ImportProviderInfo } from "../../src/types/import";
import type { ImportJob, ImportJobItem } from "../../src/types/importJob";
import type { GlobalSyncSettings, SyncProviderInfo } from "../../src/types/librarySync";
import type { MediaLogResponse, MediaResponse, MediaWithLogsResponse } from "../../src/types/logged";
import { MediaStatusEnum, MediaTypeEnum } from "../../src/types/media";
import type { MediaListItem } from "../../src/types/mediaList";
import type { ReviewCommitResponse, ReviewCounts, ReviewItem } from "../../src/types/review";
import type { SuwayomiConfig } from "../../src/types/suwayomi";

export const E2E_USER = {
  id: 1,
  username: "e2e",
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
} satisfies User;

export const MATRIX = {
  id: 1,
  userId: 1,
  externalId: "603",
  title: "The Matrix",
  type: MediaTypeEnum.MOVIES,
  status: MediaStatusEnum.FINISHED,
  description: "A computer hacker learns the truth.",
  coverUrl: "",
  releaseDate: "1999-03-31",
  rating: 9,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-09-21T00:00:00Z",
  logCount: 1,
  lastLogDate: "2026-09-21",
  tags: ["sci-fi"],
} satisfies MediaResponse;

export const DUNE = {
  id: 2,
  userId: 1,
  externalId: "OL123W",
  title: "Dune",
  type: MediaTypeEnum.BOOK,
  status: MediaStatusEnum.FINISHED,
  description: "A desert planet and its spice.",
  coverUrl: "",
  releaseDate: "1965-08-01",
  rating: 8,
  createdAt: "2026-02-01T00:00:00Z",
  updatedAt: "2026-11-05T00:00:00Z",
  logCount: 1,
  lastLogDate: "2026-11-05",
  tags: ["sci-fi"],
} satisfies MediaResponse;

export const MATRIX_LOG = {
  id: 1,
  userId: 1,
  mediaId: 1,
  date: "2026-09-21",
  status: MediaStatusEnum.FINISHED,
  rating: 9,
  createdAt: "2026-09-21T00:00:00Z",
  media: {
    id: 1,
    externalId: "603",
    title: "The Matrix",
    type: MediaTypeEnum.MOVIES,
    coverUrl: "",
    releaseDate: "1999-03-31",
  },
} satisfies MediaLogWithMedia;

export const DUNE_LOG = {
  id: 2,
  userId: 1,
  mediaId: 2,
  date: "2026-11-05",
  status: MediaStatusEnum.FINISHED,
  rating: 8,
  createdAt: "2026-11-05T00:00:00Z",
  media: {
    id: 2,
    externalId: "OL123W",
    title: "Dune",
    type: MediaTypeEnum.BOOK,
    coverUrl: "",
    releaseDate: "1965-08-01",
  },
} satisfies MediaLogWithMedia;

export const EMPTY_REVIEW_COUNTS = {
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
} satisfies ReviewCounts;

const REVIEW_CANDIDATE = {
  provider: "tmdb",
  externalId: "603",
  mediaType: MediaTypeEnum.MOVIES,
  title: "The Matrix",
  year: 1999,
  coverUrl: null,
  overview: "A computer hacker learns the truth.",
  releaseDate: "1999-03-31",
  score: 100,
} satisfies ImportCandidate;

export const REVIEW_ITEM = {
  key: "manual:1:603",
  source: "manual",
  provider: "trakt",
  mediaType: MediaTypeEnum.MOVIES,
  title: "The Matrix",
  year: 1999,
  overview: "A computer hacker learns the truth.",
  sourceUrl: "https://www.imdb.com/title/tt0133093/",
  coverUrl: null,
  externalRefs: { imdbId: "tt0133093" },
  action: "log",
  targetStatus: MediaStatusEnum.FINISHED,
  rating: 9,
  review: null,
  watchedDate: "2026-09-21",
  logs: [
    {
      date: "2026-09-21",
      status: MediaStatusEnum.FINISHED,
      rating: 9,
    },
  ],
  inBacklog: false,
  backlogDate: null,
  candidate: REVIEW_CANDIDATE,
  candidates: [REVIEW_CANDIDATE],
  selected: null,
  match: "ready",
  error: null,
  state: "pending",
  ignored: false,
  jobId: 7,
  jobStatus: "ready",
  syncRunAt: null,
  origin: "manual",
  commitOutcome: null,
  commitReason: null,
  logsCreated: 0,
  backlogAdded: false,
  createdAt: "2026-11-27T10:00:00Z",
  updatedAt: "2026-11-27T10:00:00Z",
} satisfies ReviewItem;

export const REVIEW_COUNTS = {
  ...EMPTY_REVIEW_COUNTS,
  pending: 1,
  ready: 1,
  manualJobs: 1,
  pendingTasks: 1,
} satisfies ReviewCounts;

export const REVIEW_COMMIT = {
  imported: 1,
  merged: 0,
  skipped: 0,
  failed: 0,
  logsCreated: 1,
  backlogAdded: 0,
  items: [
    {
      key: REVIEW_ITEM.key,
      source: "manual",
      outcome: "imported",
      reason: null,
      logsCreated: 1,
      backlogAdded: false,
    },
  ],
  failures: [],
} satisfies ReviewCommitResponse;

export const IMPORT_PROVIDERS = [
  {
    id: "letterboxd",
    label: "Letterboxd",
    mediaTypes: [MediaTypeEnum.MOVIES],
    inputType: "file",
    accepts: ".zip,.csv",
  },
  {
    id: "goodreads",
    label: "Goodreads",
    mediaTypes: [MediaTypeEnum.BOOK],
    inputType: "file",
    accepts: ".csv",
  },
  {
    id: "imdb",
    label: "IMDb",
    mediaTypes: [MediaTypeEnum.MOVIES, MediaTypeEnum.SERIES],
    inputType: "file",
    accepts: ".csv",
  },
  {
    id: "grouvee",
    label: "Grouvee",
    mediaTypes: [MediaTypeEnum.GAME],
    inputType: "file",
    accepts: ".csv",
  },
  {
    id: "infinitebacklog",
    label: "Infinite Backlog",
    mediaTypes: [MediaTypeEnum.GAME],
    inputType: "file",
    accepts: ".csv",
  },
] satisfies ImportProviderInfo[];

export const READY_IMPORT_JOB = {
  id: 7,
  provider: "letterboxd",
  mediaType: MediaTypeEnum.MOVIES,
  inputType: "file",
  status: "ready",
  progressDone: 1,
  progressTotal: 1,
  counts: { total: 1, matched: 1, selected: 1 },
  createdAt: "2026-11-27T10:00:00Z",
  startedAt: "2026-11-27T10:00:01Z",
  finishedAt: "2026-11-27T10:00:02Z",
} satisfies ImportJob;

export const GLOBAL_SYNC_SETTINGS = {
  enabled: false,
  updatesPerDay: 4,
  startTime: "03:00",
  lastSyncAt: null,
  lastSyncStatus: null,
  lastSyncSummary: null,
  nextSyncAt: null,
} satisfies GlobalSyncSettings;

export const SYNC_PROVIDERS: SyncProviderInfo[] = [];

export const ANILIST_SYNC_PROVIDER: SyncProviderInfo = {
  id: "anilist",
  label: "AniList",
  mediaTypes: [MediaTypeEnum.ANIME, MediaTypeEnum.MANGA],
  authKind: "username",
  connected: false,
  account: null,
  enabled: false,
  updatesPerDay: 4,
  baselineCompletedAt: null,
  lastSyncAt: null,
  lastSyncStatus: null,
  lastSyncSummary: null,
  nextSyncAt: null,
  needsReauth: false,
  username: null,
  clientId: null,
  hasToken: false,
  pendingReview: 0,
  syncPartial: false,
  statusMapping: true,
};

export const LETTERBOXD_SYNC_PROVIDER: SyncProviderInfo = {
  id: "letterboxd",
  label: "Letterboxd",
  mediaTypes: [MediaTypeEnum.MOVIES],
  authKind: "username",
  connected: false,
  account: null,
  enabled: false,
  updatesPerDay: 4,
  baselineCompletedAt: null,
  lastSyncAt: null,
  lastSyncStatus: null,
  lastSyncSummary: null,
  nextSyncAt: null,
  needsReauth: false,
  username: null,
  clientId: null,
  hasToken: false,
  pendingReview: 0,
  syncPartial: true,
  statusMapping: false,
};

export const MATRIX_LOG_RESPONSE = {
  id: 1,
  userId: 1,
  mediaId: 1,
  date: "2026-09-21",
  status: MediaStatusEnum.FINISHED,
  rating: 9,
  review: "A classic.",
  startDate: "2026-09-21",
  endDate: "2026-09-21",
  createdAt: "2026-09-21T00:00:00Z",
} satisfies MediaLogResponse;

export const MATRIX_WITH_LOGS = {
  ...MATRIX,
  review: "Still holds up.",
  logs: [MATRIX_LOG_RESPONSE],
} satisfies MediaWithLogsResponse;

const MATRIX_LIST_MEDIA = {
  id: 1,
  externalId: "603",
  title: "The Matrix",
  description: "A computer hacker learns the truth.",
  coverUrl: "",
  releaseDate: "1999-03-31",
  type: MediaTypeEnum.MOVIES,
};

export const MATRIX_FAVORITE = {
  id: 10,
  userId: 1,
  mediaType: MediaTypeEnum.MOVIES,
  mediaId: 1,
  listType: "favorites",
  dateLog: "2026-09-21",
  media: MATRIX_LIST_MEDIA,
} satisfies MediaListItem;

export const MATRIX_BACKLOG = {
  id: 20,
  userId: 1,
  mediaType: MediaTypeEnum.MOVIES,
  mediaId: 1,
  listType: "backlog",
  dateLog: "2026-09-21",
  media: MATRIX_LIST_MEDIA,
} satisfies MediaListItem;

const DUNE_LIST_MEDIA = {
  id: 2,
  externalId: "OL123W",
  title: "Dune",
  description: "A desert planet and its spice.",
  coverUrl: "",
  releaseDate: "1965-08-01",
  type: MediaTypeEnum.BOOK,
};

export const DUNE_FAVORITE = {
  id: 11,
  userId: 1,
  mediaType: MediaTypeEnum.BOOK,
  mediaId: 2,
  listType: "favorites",
  dateLog: "2026-11-05",
  media: DUNE_LIST_MEDIA,
} satisfies MediaListItem;

export const DUNE_BACKLOG = {
  id: 21,
  userId: 1,
  mediaType: MediaTypeEnum.BOOK,
  mediaId: 2,
  listType: "backlog",
  dateLog: "2026-11-05",
  media: DUNE_LIST_MEDIA,
} satisfies MediaListItem;

export const TMDB_MOVIE_RESULT = {
  id: 603,
  title: "The Matrix",
  overview: "A computer hacker learns the truth.",
  poster_path: "/matrix.jpg",
  release_date: "1999-03-31",
} satisfies Movie;

export const TMDB_MOVIE_SEARCH = {
  page: 1,
  results: [TMDB_MOVIE_RESULT],
  total_pages: 1,
  total_results: 1,
} satisfies SearchMoviesResponse;

export const TMDB_MOVIE_DETAILS = {
  id: 603,
  title: "The Matrix",
  overview: "A computer hacker learns the truth.",
  tagline: "Welcome to the real world.",
  poster_path: "/matrix.jpg",
  release_date: "1999-03-31",
  runtime: 136,
  genres: [
    { id: 28, name: "Action" },
    { id: 878, name: "Science Fiction" },
  ],
  credits: {
    cast: [
      {
        credit_id: "cast-1",
        id: 6384,
        name: "Keanu Reeves",
        character: "Neo",
        profile_path: null,
        order: 1,
      },
      {
        credit_id: "cast-2",
        id: 2975,
        name: "Laurence Fishburne",
        character: "Morpheus",
        profile_path: null,
        order: 2,
      },
    ],
    crew: [
      {
        credit_id: "crew-1",
        id: 9330,
        name: "Lana Wachowski",
        job: "Director",
        department: "Directing",
        profile_path: null,
      },
      {
        credit_id: "crew-2",
        id: 9331,
        name: "Lilly Wachowski",
        job: "Writer",
        department: "Writing",
        profile_path: null,
      },
    ],
  },
  videos: {
    results: [
      {
        id: "video-1",
        iso_639_1: "en",
        iso_3166_1: "US",
        key: "vKQi3bBA1y8",
        name: "Official Trailer",
        site: "YouTube",
        size: 1080,
        type: "Trailer",
      },
    ],
  },
  images: {
    posters: [],
    backdrops: [],
  },
  recommendations: {
    results: [
      {
        id: 604,
        title: "The Matrix Reloaded",
        poster_path: "/reloaded.jpg",
      },
    ],
  },
} satisfies TMDBMovieDetails;

export const ALTERNATE_CANDIDATE = {
  provider: "tmdb",
  externalId: "604",
  mediaType: MediaTypeEnum.MOVIES,
  title: "The Matrix Reloaded",
  year: 2003,
  coverUrl: null,
  overview: "The next chapter.",
  releaseDate: "2003-05-15",
  score: 91,
} satisfies ImportCandidate;

export const IMPORT_JOB_ITEM = {
  id: 1,
  key: "trakt:matrix",
  mediaType: MediaTypeEnum.MOVIES,
  title: "The Matrix",
  year: 1999,
  overview: "A computer hacker learns the truth.",
  source: "trakt",
  externalRefs: { traktId: "481" },
  status: MediaStatusEnum.FINISHED,
  rating: 9,
  review: null,
  logs: [
    {
      date: "2026-09-21",
      status: MediaStatusEnum.FINISHED,
      rating: 9,
    },
  ],
  inBacklog: false,
  backlogDate: null,
  matchStatus: "matched",
  match: REVIEW_CANDIDATE,
  candidates: [REVIEW_CANDIDATE],
  existingMediaId: null,
  matchError: null,
  selected: REVIEW_CANDIDATE,
  ignored: false,
  commitOutcome: null,
  commitReason: null,
  logsCreated: 0,
  backlogAdded: false,
} satisfies ImportJobItem;

export const IMPORT_JOB_COMMIT = {
  imported: 1,
  merged: 0,
  skipped: 0,
  logsCreated: 1,
  backlogAdded: 0,
  items: [
    {
      key: IMPORT_JOB_ITEM.key,
      externalId: "603",
      mediaType: MediaTypeEnum.MOVIES,
      title: "The Matrix",
      outcome: "imported",
      logsCreated: 1,
      backlogAdded: false,
    },
  ],
  failures: [],
} satisfies ImportCommitResponse;

export const SUWAYOMI_CONFIG = {
  configured: false,
  baseUrl: null,
  username: null,
  hasPassword: false,
  enabled: false,
  lastSyncAt: null,
  lastSyncStatus: null,
  lastSyncSummary: null,
} satisfies SuwayomiConfig;

export const SUWAYOMI_CONFIG_SAVED = {
  configured: true,
  baseUrl: "http://suwayomi.local:4567",
  username: null,
  hasPassword: false,
  enabled: true,
  lastSyncAt: null,
  lastSyncStatus: null,
  lastSyncSummary: null,
} satisfies SuwayomiConfig;

