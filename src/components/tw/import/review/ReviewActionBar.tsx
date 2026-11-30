import { Loader2, Plus, SkipForward } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface ReviewActionBarProps {
  selected: number;
  addBacklog: boolean;
  committing: boolean;
  ignoring: boolean;
  onAddBacklogChange: (value: boolean) => void;
  onIgnore: () => void;
  onCommit: () => void;
}

export function ReviewActionBar({
  selected,
  addBacklog,
  committing,
  ignoring,
  onAddBacklogChange,
  onIgnore,
  onCommit,
}: ReviewActionBarProps) {
  const { t } = useTranslation("import");
  const busy = committing || ignoring;
  const empty = selected === 0;

  return (
    <div className="sticky bottom-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-control border border-border bg-background/95 p-3 shadow-lg backdrop-blur">
      <label className="flex items-center gap-2">
        <Switch
          checked={addBacklog}
          onCheckedChange={onAddBacklogChange}
          aria-label={t("review.actions.backlog")}
        />
        <span className="text-step-1">{t("review.actions.backlog")}</span>
      </label>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onIgnore}
          disabled={empty || busy}
        >
          {ignoring ? <Loader2 className="animate-spin" /> : <SkipForward />}
          {t("review.actions.ignore", { count: selected })}
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onCommit}
          disabled={empty || busy}
        >
          {committing ? <Loader2 className="animate-spin" /> : <Plus />}
          {committing
            ? t("automatic.approving")
            : t("review.actions.add", { count: selected })}
        </Button>
      </div>
    </div>
  );
}
