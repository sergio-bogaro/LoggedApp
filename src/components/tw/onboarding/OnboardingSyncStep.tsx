import { useTranslation } from "react-i18next";

import { LibrarySyncIntegrations } from "@/components/tw/settings/LibrarySyncIntegrations";
import { Checkbox } from "@/components/ui/checkbox";
import { useMediaSourceAvailability } from "@/hooks/useMediaSourceAvailability";
import { MediaTypeEnum } from "@/types/media";
import type { MediaTrackValues } from "@/utils/mediaTrack";

type OnboardingSyncStepProps = {
  visibleTypes: MediaTrackValues;
  syncableCount: number;
  onSyncableCountChange: (count: number) => void;
  syncOnFinish: boolean;
  onSyncOnFinishChange: (value: boolean) => void;
};

export function OnboardingSyncStep({
  visibleTypes,
  syncableCount,
  onSyncableCountChange,
  syncOnFinish,
  onSyncOnFinishChange,
}: OnboardingSyncStepProps) {
  const { t } = useTranslation("onboarding");
  const { availability, isLoading } = useMediaSourceAvailability();

  const needsTmdb =
    (visibleTypes[MediaTypeEnum.MOVIES] ||
      visibleTypes[MediaTypeEnum.SERIES]) &&
    !availability[MediaTypeEnum.MOVIES];
  const needsIgdb =
    visibleTypes[MediaTypeEnum.GAME] && !availability[MediaTypeEnum.GAME];
  const missingKeys = !isLoading && (needsTmdb || needsIgdb);

  return (
    <div className="space-y-5">
      {missingKeys && (
        <p className="rounded-control border border-amber-500/30 bg-amber-500/5 p-3 text-step-1 text-muted-foreground">
          {t("missingKeys")}
        </p>
      )}

      {syncableCount > 0 && (
        <div className="space-y-2 rounded-control border border-primary/30 bg-primary/5 p-3">
          <label
            htmlFor="onboarding-sync-now"
            className="flex cursor-pointer items-start gap-2"
          >
            <Checkbox
              id="onboarding-sync-now"
              checked={syncOnFinish}
              onCheckedChange={(value) => onSyncOnFinishChange(value === true)}
              className="mt-0.5"
            />
            <span className="text-step-1 font-medium">{t("syncNow")}</span>
          </label>
          <p className="pl-6 text-step-0 text-muted-foreground">
            {t("syncNowHint")}
          </p>
        </div>
      )}

      <LibrarySyncIntegrations
        variant="onboarding"
        visibleTypes={visibleTypes}
        onSyncableCountChange={onSyncableCountChange}
      />

      <p className="text-step-0 text-muted-foreground">{t("step5Note")}</p>
    </div>
  );
}
