export type ReviewFilter =
  | "pending"
  | "ready"
  | "needs_validation"
  | "no_match"
  | "already_in_library"
  | "approved"
  | "dismissed"
  | "failed"
  | "all";

export type ReviewSourceFilter = "all" | "manual" | "sync";
