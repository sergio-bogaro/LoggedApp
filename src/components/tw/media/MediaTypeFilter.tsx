import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { MediaTypeEnum } from "@/types/media";
import { getMediaTypesOptions } from "@/utils/mediaText";

interface MediaTypeFilterProps {
  value: MediaTypeEnum[];
  onChange: (types: MediaTypeEnum[]) => void;
  availableTypes?: MediaTypeEnum[];
  counts?: Partial<Record<MediaTypeEnum, number>>;
  showAll?: boolean;
  allLabel?: string;
  /** Com todos ativos, o primeiro clique isola o tipo em vez de desmarcá-lo. */
  focusOnSelect?: boolean;
}

export const MediaTypeFilterSkeleton = ({ count = 7 }: { count?: number }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} className="h-8 w-20 rounded-control" />
      ))}
    </div>
  );
};

/**
 * Multi-select filter of media types rendered as toggle chips.
 */
const MediaTypeFilter = ({
  value,
  onChange,
  availableTypes,
  counts,
  showAll = false,
  allLabel,
  focusOnSelect = false,
}: MediaTypeFilterProps) => {
  const { t } = useTranslation("media");

  const options = getMediaTypesOptions(t).filter(
    (option) => !availableTypes || availableTypes.includes(option.value)
  );
  const allSelected =
    options.length > 0 &&
    options.every((option) => value.includes(option.value));
  const totalCount = counts
    ? options.reduce((total, option) => total + (counts[option.value] ?? 0), 0)
    : null;

  const chipClassName = (selected: boolean) =>
    cn(
      "border bg-background text-muted-foreground shadow-none hover:text-foreground active:scale-[0.98]",
      "transition-[color,background-color,border-color,transform]",
      selected &&
        "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:border-primary dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90 dark:hover:text-primary-foreground"
    );

  const countClassName = (selected: boolean) =>
    cn(
      "w-6 shrink-0 text-right text-step-0 tabular-nums",
      selected ? "text-primary-foreground/80" : "text-muted-foreground"
    );

  const toggle = (type: MediaTypeEnum) => {
    if (focusOnSelect && allSelected) {
      onChange([type]);
      return;
    }

    if (value.includes(type)) {
      const next = value.filter((item) => item !== type);
      onChange(
        focusOnSelect && next.length === 0
          ? options.map((option) => option.value)
          : next
      );
    } else {
      onChange([...value, type]);
    }
  };

  return (
    <div
      role="group"
      aria-label={t("views.filterLabel")}
      className="flex flex-wrap gap-2"
    >
      {showAll && options.length > 0 && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-pressed={allSelected}
          onClick={() => {
            if (!allSelected) onChange(options.map((option) => option.value));
          }}
          className={chipClassName(allSelected)}
        >
          {allLabel ?? t("list.filters.all")}
          {totalCount !== null && (
            <span className={countClassName(allSelected)}>{totalCount}</span>
          )}
        </Button>
      )}

      {options.map((option) => {
        const selected = value.includes(option.value);

        return (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={selected}
            onClick={() => toggle(option.value)}
            className={chipClassName(selected)}
          >
            {option.label}
            {counts && (
              <span className={countClassName(selected)}>
                {counts[option.value] ?? 0}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
};

export default MediaTypeFilter;
