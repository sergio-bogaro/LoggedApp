import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface ReviewSelectionBarProps {
  selected: number;
  selectableTotal: number;
  loadedTotal: number;
  itemsTotal: number;
  validationWarning: number;
  alreadyInLibraryWarning: number;
  masterChecked: boolean;
  masterIndeterminate: boolean;
  selectingAll: boolean;
  onToggleLoaded: (checked: boolean) => void;
  onSelectAll: () => void;
  onClear: () => void;
}

export function ReviewSelectionBar({
  selected,
  selectableTotal,
  loadedTotal,
  itemsTotal,
  validationWarning,
  alreadyInLibraryWarning,
  masterChecked,
  masterIndeterminate,
  selectingAll,
  onToggleLoaded,
  onSelectAll,
  onClear,
}: ReviewSelectionBarProps) {
  const { t } = useTranslation("import");
  const canSelectAll = selected < selectableTotal;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control border border-border bg-muted/30 px-3 py-2">
      <label className="flex items-center gap-2">
        <Checkbox
          checked={masterIndeterminate ? "indeterminate" : masterChecked}
          onCheckedChange={(value) => onToggleLoaded(value === true)}
          aria-label={t("review.selection.master")}
        />
        <span className="text-step-1" aria-live="polite">
          {t("review.selection.selectedOf", {
            selected,
            total: selectableTotal,
            count: selected,
          })}
        </span>
      </label>

      {loadedTotal < itemsTotal && (
        <span className="text-step-0 text-muted-foreground">
          {t("review.selection.loaded", {
            shown: loadedTotal,
            total: itemsTotal,
          })}
        </span>
      )}

      <div className="ml-auto flex flex-wrap items-center gap-2">
        {canSelectAll && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={onSelectAll}
            disabled={selectingAll}
          >
            {selectingAll && <Loader2 className="animate-spin" />}
            {t("review.selection.selectAll", { count: selectableTotal })}
          </Button>
        )}
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={onClear}
          disabled={selected === 0}
        >
          {t("review.selection.clear")}
        </Button>
      </div>

      {(validationWarning > 0 || alreadyInLibraryWarning > 0) && (
        <p className="basis-full text-step-0 text-amber-600 dark:text-amber-400">
          {validationWarning > 0 &&
            t("review.selection.warningValidation", {
              count: validationWarning,
            })}{" "}
          {alreadyInLibraryWarning > 0 &&
            t("review.selection.warningAlready", {
              count: alreadyInLibraryWarning,
            })}
        </p>
      )}
    </div>
  );
}
