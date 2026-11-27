import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

type OnboardingProgressProps = {
  step: number;
  total: number;
  labels: string[];
};

export function OnboardingProgress({ step, total, labels }: OnboardingProgressProps) {
  const { t } = useTranslation("onboarding");
  const currentLabel = labels[step - 1] ?? "";

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-step-0 uppercase tracking-[0.14em] text-muted-foreground">
          {t("progress", { current: step, total })}
        </p>
        <p className="text-step-0 text-muted-foreground">{currentLabel}</p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={t("progressValue", {
          current: step,
          total,
          label: currentLabel,
        })}
        aria-label={t("progressLabel")}
        className="flex gap-1.5"
      >
        {Array.from({ length: total }, (_, index) => index + 1).map((item) => (
          <span
            key={item}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              item <= step ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>

      <ol
        className="hidden gap-2 text-step-0 sm:grid"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        {labels.map((label, index) => (
          <li
            key={label}
            className={cn(
              "truncate",
              index + 1 === step
                ? "font-medium text-foreground"
                : "text-muted-foreground"
            )}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
