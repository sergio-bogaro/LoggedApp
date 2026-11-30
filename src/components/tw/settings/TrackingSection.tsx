import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { requiredKeyKeysSettings, trackableMediaTypes } from "./trackableMedia";

import { typeRuleColor } from "@/components/tw/generic/badges";
import { Switch } from "@/components/ui/switch";
import { useMediaSourceAvailability } from "@/hooks/useMediaSourceAvailability";
import { cn } from "@/lib/utils";
import { authApi } from "@/querries/auth/auth";
import { useAppDispatch, useAppSelector } from "@/store/auth/hooks";
import { updateUserSettings } from "@/store/auth/slice";
import { MediaTypeEnum } from "@/types/media";
import { getTrackFlags, type MediaTrackValues } from "@/utils/mediaTrack";

export function TrackingSection() {
  const { t } = useTranslation(["common", "media"]);
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { availability } = useMediaSourceAvailability();

  const [values, setValues] = useState<MediaTrackValues>(() => getTrackFlags(user));
  const total = trackableMediaTypes.length;
  const tracked = trackableMediaTypes.filter(({ type }) => values[type]).length;

  const handleChange = async (type: MediaTypeEnum, value: boolean) => {
    if (!user) return;

    const next = { ...values, [type]: value };
    setValues(next);

    try {
      const updated = await authApi.updateUser(user.id, {
        trackMovies: next[MediaTypeEnum.MOVIES],
        trackAnime: next[MediaTypeEnum.ANIME],
        trackManga: next[MediaTypeEnum.MANGA],
        trackGames: next[MediaTypeEnum.GAME],
        trackBooks: next[MediaTypeEnum.BOOK],
        trackMusic: next[MediaTypeEnum.MUSIC],
        trackSeries: next[MediaTypeEnum.SERIES],
      });
      dispatch(updateUserSettings(updated));
    } catch (error) {
      setValues((prev) => ({ ...prev, [type]: !value }));
      toast.error(error instanceof Error ? error.message : t("errorLoading"));
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-4">
        <p className="text-step-1 text-muted-foreground">
          {t("settings.tracking.count", { tracked, total })}
        </p>

        <div
          className="flex h-1.5 min-w-36 max-w-64 flex-1 gap-1"
          aria-hidden="true"
        >
          {trackableMediaTypes.map(({ type }) => (
            <span
              key={type}
              className={cn(
                "h-full flex-1 rounded-full transition-opacity duration-200",
                typeRuleColor[type],
                values[type] ? "opacity-100" : "opacity-15"
              )}
            />
          ))}
        </div>
      </div>

      <ul className="grid gap-x-12 border-t border-border lg:grid-cols-2">
        {trackableMediaTypes.map(({ type, icon: Icon }) => {
          const available = availability[type];
          const requiredKeyKey = requiredKeyKeysSettings[type];
          const checked = values[type];
          const label = t(`typePlural.${type}`, { ns: "media" });

          return (
            <li key={type} className="border-b border-border last:border-b-0">
              <div
                onClick={() => {
                  if (available) void handleChange(type, !checked);
                }}
                className={cn(
                  "group relative flex items-center gap-3 py-3.5 pl-4 pr-1 transition-colors",
                  available
                    ? "cursor-pointer hover:bg-accent/30"
                    : "cursor-not-allowed opacity-55"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-3 left-0 w-[3px] origin-left rounded-full transition-[transform,opacity] duration-200",
                    typeRuleColor[type],
                    checked ? "scale-y-100 opacity-100" : "scale-y-75 opacity-25"
                  )}
                />

                <Icon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-step-1 font-medium">{label}</p>

                  {!available && requiredKeyKey && (
                    <p className="text-step-0 text-muted-foreground">
                      {t(requiredKeyKey)}
                    </p>
                  )}
                </div>

                <span onClick={(event) => event.stopPropagation()}>
                  <Switch
                    checked={checked}
                    onCheckedChange={(next) => void handleChange(type, next)}
                    disabled={!available}
                    aria-label={label}
                  />
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
