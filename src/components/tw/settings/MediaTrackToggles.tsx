import { useTranslation } from "react-i18next";

import { requiredKeyKeys, trackableMediaTypes } from "./trackableMedia";

import { Switch } from "@/components/ui/switch";
import { useMediaSourceAvailability } from "@/hooks/useMediaSourceAvailability";
import { cn } from "@/lib/utils";
import { MediaTypeEnum } from "@/types/media";
import type { MediaTrackValues } from "@/utils/mediaTrack";

type MediaTrackTogglesProps = {
  values: MediaTrackValues;
  onChange: (type: MediaTypeEnum, value: boolean) => void;
};

function MediaTrackToggles({ values, onChange }: MediaTrackTogglesProps) {
  const { t } = useTranslation(["common", "media"]);
  const { availability } = useMediaSourceAvailability();

  return (
    <div className="space-y-2">
      {trackableMediaTypes.map(({ type, icon: Icon }) => {
        const available = availability[type];
        const requiredKeyKey = requiredKeyKeys[type];

        return (
          <div
            key={type}
            onClick={() => available && onChange(type, !values[type])}
            className={cn(
              "flex items-center justify-between gap-3 rounded-control border px-3 py-2",
              available ? "cursor-pointer" : "cursor-not-allowed opacity-45"
            )}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="font-medium text-step-1">
                  {t(`typePlural.${type}`, { ns: "media" })}
                </p>

                {!available && requiredKeyKey && (
                  <p className="text-step-0 text-muted-foreground">
                    {t(requiredKeyKey, { ns: "common" })}
                  </p>
                )}
              </div>
            </div>

            <span onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={values[type]}
                onCheckedChange={(checked) => onChange(type, checked)}
                disabled={!available}
                aria-label={t(`typePlural.${type}`, { ns: "media" })}
              />
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default MediaTrackToggles;
