import {
  ExternalLink,
  ImageOff,
  Loader2,
  RotateCcw,
  Search,
  SkipForward,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { TypeMark } from "@/components/tw/generic/badges";
import { ImportOutcomeMark } from "@/components/tw/import/ImportStatusMark";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  SelectBase,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ImportCandidate } from "@/types/import";
import type { ReviewItem, ReviewMatch } from "@/types/review";
import { metadataUrl } from "@/utils/importLinks";

const MATCH_KEYS: Record<ReviewMatch, string> = {
  ready: "automatic.match.exact",
  needs_validation: "automatic.match.validation",
  no_match: "automatic.match.none",
  already_in_library: "automatic.match.alreadyInLibrary",
};

function formatDate(value?: string | null): string | null {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : /[zZ]|[+-]\d{2}:?\d{2}$/.test(value)
      ? value
      : `${value}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function ReviewMatchMark({ match }: { match: ReviewMatch }) {
  const { t } = useTranslation("import");
  const tone =
    match === "ready"
      ? { text: "text-foreground", mark: "border-primary bg-primary" }
      : match === "already_in_library"
        ? {
          text: "text-muted-foreground",
          mark: "border-muted-foreground bg-muted-foreground",
        }
        : match === "needs_validation"
          ? {
            text: "text-amber-600 dark:text-amber-400",
            mark: "border-amber-500 bg-transparent",
          }
          : {
            text: "text-destructive",
            mark: "border-destructive bg-transparent",
          };

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-step-0", tone.text)}>
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-[2px] border", tone.mark)}
      />
      {t(MATCH_KEYS[match])}
    </span>
  );
}

interface ReviewRowProps {
  item: ReviewItem;
  selected: boolean;
  selectable: boolean;
  busy: boolean;
  onToggle: () => void;
  onSelectCandidate: (candidate: ImportCandidate) => void;
  onFindMatch: () => void;
  onDismiss: () => void;
  onRestore: () => void;
}

export function ReviewRow({
  item,
  selected,
  selectable,
  busy,
  onToggle,
  onSelectCandidate,
  onFindMatch,
  onDismiss,
  onRestore,
}: ReviewRowProps) {
  const { t } = useTranslation(["import", "librarySync", "media"]);
  const pending = item.state === "pending";
  const approved = item.state === "approved";
  const failed = item.state === "failed";
  const canRestore =
    item.state === "dismissed" &&
    (item.source === "sync" || item.jobStatus === "ready");
  const outcome: "imported" | "merged" | "skipped" | "failed" =
    item.commitOutcome === "merged"
      ? "merged"
      : item.commitOutcome === "skipped"
        ? "skipped"
        : item.commitOutcome === "failed"
          ? "failed"
          : "imported";
  const cover = item.coverUrl;
  const candidateMap = new Map<string, ImportCandidate>();
  for (const candidate of [...item.candidates, item.candidate, item.selected]) {
    if (candidate) candidateMap.set(candidate.externalId, candidate);
  }
  const candidates = [...candidateMap.values()];
  const target =
    item.action === "backlog"
      ? t("actions.backlog", { ns: "librarySync" })
      : item.targetStatus
        ? t(`status.${item.targetStatus}`, { ns: "media" })
        : t(`actions.${item.action}`, {
          ns: "librarySync",
          defaultValue: item.action,
        });
  const sourceHref = item.sourceUrl;
  const selectedCandidate = item.selected ?? item.candidate;
  const metaHref = selectedCandidate ? metadataUrl(selectedCandidate) : null;
  const watched = formatDate(item.watchedDate);
  const sourceKind =
    item.source === "manual"
      ? t("review.source.manual")
      : t("review.source.sync");
  const providerLabel =
    item.source === "manual"
      ? t(`providers.${item.provider}.label`, { defaultValue: item.provider })
      : t(`providers.${item.provider}.label`, {
        ns: "librarySync",
        defaultValue: item.provider,
      });

  return (
    <div
      className={cn(
        "flex gap-3 border-b border-border p-3 last:border-b-0",
        !pending && "opacity-60"
      )}
    >
      {pending && selectable ? (
        <Checkbox
          checked={selected}
          onCheckedChange={onToggle}
          className="mt-1"
          aria-label={item.title}
        />
      ) : (
        <span className="mt-1 size-4 shrink-0" />
      )}

      <div className="h-20 w-14 shrink-0 overflow-hidden rounded-control bg-muted">
        {cover ? (
          <img
            src={cover}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="size-4" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="break-words text-step-1 font-medium">
            {item.title}
            {item.year ? (
              <span className="ml-2 tabular-nums text-muted-foreground">
                {item.year}
              </span>
            ) : null}
          </p>
          <TypeMark type={item.mediaType} />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {pending ? <ReviewMatchMark match={item.match} /> : null}
          {approved && (
            <>
              <ImportOutcomeMark outcome={outcome} />
              <span className="text-step-0 text-muted-foreground">
                {t(
                  item.origin === "auto"
                    ? "automatic.autoOrigin"
                    : "automatic.reviewOrigin"
                )}
              </span>
            </>
          )}
          {failed && <ImportOutcomeMark outcome="failed" />}
          {item.state === "dismissed" && (
            <span className="text-step-0 text-muted-foreground">
              {t("automatic.dismissedState")}
            </span>
          )}
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-step-0 text-muted-foreground">
          <span>{sourceKind}</span>
          {item.jobId ? <span>{t("review.job", { id: item.jobId })}</span> : null}
          <span>
            {providerLabel} → {target}
          </span>
          {watched && <span>{t("automatic.watched", { date: watched })}</span>}
          {item.rating != null && (
            <span>{t("automatic.rating", { value: item.rating.toFixed(1) })}</span>
          )}
          {item.logs.length > 0 && (
            <span className="tabular-nums">
              {t("review.row.logs", { count: item.logs.length })}
            </span>
          )}
        </p>

        {item.review && (
          <p className="line-clamp-2 text-step-0 text-muted-foreground">
            {item.review}
          </p>
        )}

        {pending && item.match === "already_in_library" && (
          <p className="text-step-0 text-muted-foreground">
            {t("review.row.mergeHint")}
          </p>
        )}

        {item.error && (
          <p className="text-step-0 text-amber-600 dark:text-amber-400">
            {item.error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-step-0">
          {sourceHref && (
            <a
              href={sourceHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
            >
              {t("automatic.openSource")}
              <ExternalLink className="size-3" />
            </a>
          )}
          {metaHref && (
            <a
              href={metaHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
            >
              {t("automatic.openMetadata")}
              <ExternalLink className="size-3" />
            </a>
          )}
        </div>

        {pending && candidates.length > 0 && (
          <SelectBase
            value={selectedCandidate?.externalId ?? ""}
            onValueChange={(value) => {
              const candidate = candidates.find(
                (entry) => entry.externalId === value
              );
              if (candidate) onSelectCandidate(candidate);
            }}
          >
            <SelectTrigger size="sm" className="max-w-72" aria-label={t("automatic.chooseMatch")}>
              <SelectValue placeholder={t("automatic.chooseMatch")} />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((candidate) => (
                <SelectItem
                  key={candidate.externalId}
                  value={candidate.externalId}
                >
                  {candidate.title} ({candidate.year ?? "—"})
                </SelectItem>
              ))}
            </SelectContent>
          </SelectBase>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        {pending && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={onFindMatch}
            disabled={busy}
          >
            <Search />
            {t(item.candidate ? "automatic.changeMatch" : "automatic.findMatch")}
          </Button>
        )}
        {pending && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={onDismiss}
            disabled={busy}
          >
            {busy ? <Loader2 className="animate-spin" /> : <SkipForward />}
            {t("automatic.dismiss")}
          </Button>
        )}
        {canRestore && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={onRestore}
            disabled={busy}
          >
            {busy ? <Loader2 className="animate-spin" /> : <RotateCcw />}
            {t("automatic.restore")}
          </Button>
        )}
      </div>
    </div>
  );
}
