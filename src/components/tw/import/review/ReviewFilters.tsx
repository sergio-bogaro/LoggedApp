import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { ReviewFilter, ReviewSourceFilter } from "./types";

import { Button } from "@/components/ui/button";
import { BaseInput } from "@/components/ui/input";
import {
  SelectBase,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const FILTERS: { value: ReviewFilter; labelKey: string }[] = [
  { value: "pending", labelKey: "review.filters.pending" },
  { value: "ready", labelKey: "review.filters.ready" },
  { value: "needs_validation", labelKey: "review.filters.needsValidation" },
  { value: "no_match", labelKey: "review.filters.noMatch" },
  { value: "already_in_library", labelKey: "review.filters.alreadyInLibrary" },
  { value: "approved", labelKey: "review.filters.approved" },
  { value: "dismissed", labelKey: "review.filters.dismissed" },
  { value: "failed", labelKey: "review.filters.failed" },
  { value: "all", labelKey: "review.filters.all" },
];

interface ReviewFiltersProps {
  filter: ReviewFilter;
  counts: Record<ReviewFilter, number>;
  source: ReviewSourceFilter;
  search: string;
  providerLabel?: string | null;
  onFilterChange: (filter: ReviewFilter) => void;
  onSourceChange: (source: ReviewSourceFilter) => void;
  onSearchChange: (search: string) => void;
  onClearProvider: () => void;
}

export function ReviewFilters({
  filter,
  counts,
  source,
  search,
  providerLabel,
  onFilterChange,
  onSourceChange,
  onSearchChange,
  onClearProvider,
}: ReviewFiltersProps) {
  const { t } = useTranslation("import");
  const visibleFilters = FILTERS.filter(
    (option) =>
      option.value !== "failed" || counts.failed > 0 || filter === "failed"
  );

  return (
    <div className="space-y-3">
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label={t("review.filters.label")}
      >
        {visibleFilters.map((option) => {
          const active = option.value === filter;
          return (
            <Button
              key={option.value}
              type="button"
              size="xs"
              variant="ghost"
              aria-pressed={active}
              onClick={() => onFilterChange(option.value)}
              className={cn(
                "rounded-full border px-2.5",
                active
                  ? "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/15"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {t(option.labelKey)}
              <span className="tabular-nums text-muted-foreground">
                {counts[option.value]}
              </span>
            </Button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <BaseInput
            id="review-search"
            name="review-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t("review.filters.searchPlaceholder")}
            aria-label={t("review.filters.searchPlaceholder")}
            className="h-8 pr-8 pl-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label={t("review.filters.clearSearch")}
              className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-control text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <SelectBase
          value={source}
          onValueChange={(value) => onSourceChange(value as ReviewSourceFilter)}
        >
          <SelectTrigger
            size="sm"
            id="review-source-filter"
            className="w-40"
            aria-label={t("review.filters.source")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("review.filters.allSources")}</SelectItem>
            <SelectItem value="manual">{t("review.source.manual")}</SelectItem>
            <SelectItem value="sync">{t("review.source.sync")}</SelectItem>
          </SelectContent>
        </SelectBase>

        {providerLabel && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={onClearProvider}
          >
            {t("review.filters.clearProvider", { provider: providerLabel })}
            <X aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
