import { Loader2, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import MediaTypeFilter from "@/components/tw/media/MediaTypeFilter";
import { Button } from "@/components/ui/button";
import { BaseInput } from "@/components/ui/input";
import {
  SelectBase,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { MediaTypeEnum } from "@/types/media";
import type { ListItemsSort } from "@/utils/listItemsFilters";

interface ListItemsFiltersProps {
  availableTypes: MediaTypeEnum[];
  selectedTypes: MediaTypeEnum[];
  typeCounts: Partial<Record<MediaTypeEnum, number>>;
  query: string;
  sort: ListItemsSort;
  shown: number;
  total: number;
  active: boolean;
  filtering: boolean;
  onTypesChange: (types: MediaTypeEnum[]) => void;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: ListItemsSort) => void;
  onClear: () => void;
}

const SORT_OPTIONS: { value: ListItemsSort; labelKey: string }[] = [
  { value: "recent", labelKey: "list.filters.sort.recent" },
  { value: "oldest", labelKey: "list.filters.sort.oldest" },
  { value: "title", labelKey: "list.filters.sort.title" },
  { value: "release_desc", labelKey: "list.filters.sort.releaseDesc" },
  { value: "release_asc", labelKey: "list.filters.sort.releaseAsc" },
];

export const ListItemsFiltersSkeleton = () => {
  return (
    <SkeletonGroup className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-24" />

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-8 w-20 rounded-control"
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <Skeleton className="h-9 w-56 rounded-control" />
          <Skeleton className="h-9 w-52 rounded-control" />
        </div>
      </div>

      <Skeleton className="h-3 w-48" />
    </SkeletonGroup>
  );
};

export function ListItemsFilters({
  availableTypes,
  selectedTypes,
  typeCounts,
  query,
  sort,
  shown,
  total,
  active,
  filtering,
  onTypesChange,
  onQueryChange,
  onSortChange,
  onClear,
}: ListItemsFiltersProps) {
  const { t } = useTranslation("media");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-step-1 text-muted-foreground">
            {t("list.filters.types")}
          </p>
          <MediaTypeFilter
            value={selectedTypes}
            onChange={onTypesChange}
            availableTypes={availableTypes}
            counts={typeCounts}
            showAll
            allLabel={t("list.filters.all")}
            focusOnSelect
          />
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <label
              className="text-step-0 text-muted-foreground"
              htmlFor="list-items-search"
            >
              {t("list.filters.searchLabel")}
            </label>
            <div className="relative w-56">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <BaseInput
                id="list-items-search"
                name="list-items-search"
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder={t("list.filters.searchPlaceholder")}
                aria-label={t("list.filters.searchPlaceholder")}
                className="h-9 pr-8 pl-8"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label={t("list.filters.clearSearch")}
                  className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-control text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              className="text-step-0 text-muted-foreground"
              htmlFor="list-items-sort"
            >
              {t("list.filters.sortLabel")}
            </label>
            <SelectBase
              value={sort}
              onValueChange={(value) => onSortChange(value as ListItemsSort)}
            >
              <SelectTrigger
                id="list-items-sort"
                className="w-52"
                aria-label={t("list.filters.sortLabel")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {t(option.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectBase>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-step-0 text-muted-foreground">
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1" aria-live="polite">
          {filtering && (
            <span className="inline-flex items-center gap-1 text-primary">
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              {t("list.filters.filtering")}
            </span>
          )}
          <span>{t("list.filters.showing", { shown, total })}</span>
        </span>
        {active && (
          <Button type="button" size="xs" variant="ghost" onClick={onClear}>
            <X aria-hidden="true" />
            {t("list.filters.clear")}
          </Button>
        )}
      </div>
    </div>
  );
}
