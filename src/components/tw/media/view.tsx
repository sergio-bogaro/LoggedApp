
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { GridItem } from "./grid";
import ListItem from "./list";

import { EmptyState } from "@/components/tw/generic/EmptyState";
import { Loading } from "@/components/tw/generic/loading";
import { MediaGridSkeleton, POSTER_GRID_WIDE } from "@/components/tw/media/gridSkeleton";
import { MediaSearchListSkeleton } from "@/components/tw/media/searchSkeleton";
import { cn } from "@/lib/utils";
import { getExistingMedia } from "@/querries/media/existingMedias";
import { useAppSelector } from "@/store/settings/hooks";
import { MediaResponse } from "@/types/logged";
import { MediaItem } from "@/types/media";

interface MediaViewProps {
  isLoading: boolean;
  isFetching?: boolean;
  error: Error | null;
  mediaData?: MediaItem[];
  existingMedia?: Record<string, MediaResponse>;
  emptyTitle?: string;
  emptyDescription?: string;
}

const MediaView = ({ isLoading, isFetching = false, error, mediaData, existingMedia, emptyTitle, emptyDescription }: MediaViewProps) => {
  const { t } = useTranslation(["common", "media"]);
  const { viewMode } = useAppSelector(state => state.ui)
  const [switching, setSwitching] = useState(false)
  const hasMounted = useRef(false)

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true
      return
    }

    setSwitching(true)
    const timeoutEnd = setTimeout(() => setSwitching(false), 320)

    return () => {
      clearTimeout(timeoutEnd)
    }
  }, [viewMode])

  if (isLoading) {
    return viewMode === "list" ? (
      <MediaSearchListSkeleton />
    ) : (
      <MediaGridSkeleton className={POSTER_GRID_WIDE} />
    )
  }

  if (error) {
    return (
      <div>
        <p className="font-medium">{t("searchView.errorTitle", { ns: "media" })}</p>
        <p className="mt-1 text-step-1 text-muted-foreground">{error.message}</p>
      </div>
    )
  }

  if (mediaData === undefined) {
    return (
      <div>
        <p className="text-step-3 font-medium">{t("searchView.startTitle", { ns: "media" })}</p>
        <p className="mt-1 text-step-1 text-muted-foreground">{t("searchView.startDescription", { ns: "media" })}</p>
      </div>
    )
  }

  if (mediaData.length === 0) {
    return (
      <EmptyState
        title={emptyTitle ?? t("searchView.noResultsTitle", { ns: "media" })}
        description={emptyDescription ?? t("searchView.noResultsDescription", { ns: "media" })}
      />
    )
  }

  return (
    <div className="relative">
      <div className={cn(
        "gap-4 transition-all duration-300 ease-in-out",
        switching ? "opacity-80 translate-y-0.5" : "opacity-100 translate-0",
        viewMode === "list" ? "flex flex-col gap-4" : POSTER_GRID_WIDE
      )} >
        {mediaData.map((mediaItem) => {
          const existingItem = getExistingMedia(existingMedia, mediaItem.id, mediaItem.type);

          return viewMode === "list" ? (
            <div key={mediaItem.id}>
              <ListItem item={mediaItem} existingItem={existingItem} />
            </div>
          ) : (
            <div key={mediaItem.id}>
              <GridItem item={mediaItem} existingItem={existingItem} />
            </div>
          )
        })}
      </div>

      <Loading isLoading={isFetching && !isLoading} />
    </div>
  )
}

export default MediaView;
