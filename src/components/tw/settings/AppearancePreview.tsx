import { useTranslation } from "react-i18next";

import { StatusMark, TypeMark } from "@/components/tw/generic/badges";
import { RatingDisplay } from "@/components/tw/media/ratingDisplay";
import { MediaStatusEnum, MediaTypeEnum } from "@/types/media";

/*
 * The live proof of the current appearance. It uses the real type faces, the
 * real rating component and the real status marks, so changing theme, language
 * or rating mode changes the specimen, not a hand-drawn mockup.
 */
export function AppearancePreview() {
  const { t } = useTranslation("common");

  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <span className="text-step-0 text-muted-foreground">
          {t("settings.appearance.preview.label")}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <p
          aria-hidden="true"
          className="font-serif text-[3.5rem] font-medium leading-[0.85] tracking-[-0.04em]"
        >
          Aa
        </p>

        <p className="mt-4 max-w-[26ch] font-serif text-step-4 leading-[1.2] tracking-[-0.01em]">
          {t("settings.appearance.preview.headline")}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <TypeMark type={MediaTypeEnum.BOOK} />
          <StatusMark status={MediaStatusEnum.FINISHED} />
        </div>

        <div className="mt-4 flex min-h-6 items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-step-0 text-muted-foreground">
            {t("settings.appearance.preview.ratingLabel")}
          </span>
          <RatingDisplay rating={8} />
        </div>
      </div>

      <figcaption className="border-t border-border px-4 py-2.5 text-step-0 text-muted-foreground">
        {t("settings.appearance.preview.caption")}
      </figcaption>
    </figure>
  );
}
