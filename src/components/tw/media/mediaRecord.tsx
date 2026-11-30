import { FileText } from "lucide-react";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { StatusMark } from "../generic/badges";

import { RatingDisplay } from "./ratingDisplay";

import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaLogResponse, MediaWithLogsResponse } from "@/types/logged";
import { MediaTypeEnum } from "@/types/media";
import { formatLongDate } from "@/utils/date";
import { isOneTimeConsumption } from "@/utils/mediaTrack";

interface RecordRowProps {
  label: string;
  children: ReactNode;
}

const RecordRow = ({ label, children }: RecordRowProps) => {
  return (
    <>
      <dt className="text-step-1 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-step-2">{children}</dd>
    </>
  );
};

interface MediaRecordProps {
  media?: MediaWithLogsResponse | null;
  lastLog?: MediaLogResponse | null;
  /** Keeps the record from flashing "not tracked" while it is fetched. */
  isLoading?: boolean;
  /** When given, the last-log date becomes a button that opens its details. */
  onOpenLogDetails?: () => void;
  /** Actions that belong to the record, rendered under the definition list. */
  children?: ReactNode;
}

/*
 * The app's own data, given visual priority over the third-party metadata.
 * Numbers are set in the display face with tabular figures so they line up as
 * a column, the way a register reads.
 */
export const MediaRecord = ({ media, lastLog, isLoading = false, onOpenLogDetails, children }: MediaRecordProps) => {
  const { i18n, t } = useTranslation("media");

  const rating = media?.rating ?? lastLog?.rating ?? null;
  const hasRating = typeof rating === "number" && rating > 0;
  const logCount = media?.logCount ?? 0;
  const oneTimeConsumption = isOneTimeConsumption(media?.type);
  const consumedOn = lastLog?.endDate ?? lastLog?.startDate ?? null;
  const consumedOnLabel = media?.type === MediaTypeEnum.MUSIC ? t("track.listenedOn") : t("track.viewedOn");

  const startDate = lastLog?.startDate
    ? formatLongDate(lastLog.startDate, i18n.language)
    : null;
  const endDate = lastLog?.endDate
    ? formatLongDate(lastLog.endDate, i18n.language)
    : null;

  const dash = <span className="text-muted-foreground">—</span>;

  return (
    <section className="space-y-3">
      <h2 className="font-serif text-step-3 font-medium">{t("record.title")}</h2>

      {isLoading ? (
        <SkeletonGroup className="space-y-3">
          <div className="space-y-2 border-t border-border pt-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="h-4 w-20 shrink-0" />
                <Skeleton className="h-4 w-28" />
              </div>
            ))}
          </div>

          <Skeleton className="h-9 w-full rounded-control" />
        </SkeletonGroup>
      ) : media ? (
        <>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 border-t border-border pt-3">
            <RecordRow label={t("details.status")}>
              {media.status ? <StatusMark status={media.status} /> : dash}
            </RecordRow>

            <RecordRow label={t("track.rating")}>
              {hasRating ? <RatingDisplay rating={rating!} singleStar /> : dash}
            </RecordRow>

            <RecordRow label={t("record.logs")}>
              <span className="font-serif tabular-nums">{logCount}</span>
            </RecordRow>

            <RecordRow label={t("record.lastLog")}>
              {media.lastLogDate ? (
                <span className="tabular-nums">
                  {formatLongDate(media.lastLogDate, i18n.language)}
                </span>
              ) : (
                dash
              )}
            </RecordRow>

            {!oneTimeConsumption && startDate && <RecordRow label={t("record.start")}>{startDate}</RecordRow>}

            {oneTimeConsumption
              ? consumedOn && (
                <RecordRow label={consumedOnLabel}>
                  {formatLongDate(consumedOn, i18n.language)}
                </RecordRow>
              )
              : endDate && (
                <RecordRow label={t("record.end")}>{endDate}</RecordRow>
              )}
          </dl>

          {onOpenLogDetails && media.lastLogDate && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenLogDetails}
              className="w-full justify-start"
            >
              <FileText aria-hidden="true" />
              {t("record.viewLogDetails")}
            </Button>
          )}

          {media.review && (
            <div className="border-t border-border pt-3">
              <p className="text-step-1 text-muted-foreground">{t("record.review")}</p>
              <p className="mt-1 max-w-[70ch] whitespace-pre-wrap text-step-2">{media.review}</p>
            </div>
          )}
        </>
      ) : (
        <div className="border-t border-border pt-3">
          <p className="text-step-2">{t("record.empty")}</p>
          <p className="mt-1 text-step-1 text-muted-foreground">{t("record.emptyHint")}</p>
        </div>
      )}

      {children && <div className="flex flex-col gap-2 pt-1">{children}</div>}
    </section>
  );
};
