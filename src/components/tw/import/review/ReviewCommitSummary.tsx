import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import type { ReviewCommitResponse } from "@/types/review";

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="font-serif text-step-2 tabular-nums">{value}</span>
      <span className="text-step-0 text-muted-foreground">{label}</span>
    </span>
  );
}

export function ReviewCommitSummary({
  summary,
  onDismiss,
}: {
  summary: ReviewCommitResponse;
  onDismiss: () => void;
}) {
  const { t } = useTranslation("import");

  return (
    <div
      className="space-y-2 rounded-control border border-primary/30 bg-primary/5 p-3"
      role="status"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="flex items-center gap-2 text-step-1 font-medium">
          <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
          {t("review.summary.title")}
        </p>
        <Button type="button" size="xs" variant="ghost" onClick={onDismiss}>
          {t("review.summary.dismiss")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-1">
        <SummaryStat
          label={t("review.summary.imported")}
          value={summary.imported}
        />
        <SummaryStat label={t("review.summary.merged")} value={summary.merged} />
        {summary.skipped > 0 && (
          <SummaryStat
            label={t("review.summary.skipped")}
            value={summary.skipped}
          />
        )}
        {summary.failed > 0 && (
          <SummaryStat
            label={t("review.summary.failed")}
            value={summary.failed}
          />
        )}
        <SummaryStat label={t("review.summary.logs")} value={summary.logsCreated} />
        {summary.backlogAdded > 0 && (
          <SummaryStat
            label={t("review.summary.backlog")}
            value={summary.backlogAdded}
          />
        )}
      </div>

      {summary.failures.length > 0 && (
        <details className="rounded-control border border-border bg-background/60 p-2">
          <summary className="cursor-pointer text-step-0 text-destructive">
            {t("review.summary.failuresTitle")} ({summary.failures.length})
          </summary>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-step-0 text-muted-foreground">
            {summary.failures.map((failure) => (
              <li key={`${failure.name}-${failure.reason}`}>
                {t("review.summary.failureItem", {
                  name: failure.name,
                  reason: failure.reason,
                })}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
