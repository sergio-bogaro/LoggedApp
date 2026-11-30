import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { MediaStats } from "@/components/tw/charts/MediaStats";
import { MediaStatsSkeleton } from "@/components/tw/charts/MediaStatsSkeleton";
import { DataExhibition } from "@/components/tw/generic/dataExhibition";
import { MediaCardSkeleton } from "@/components/tw/generic/mediaCardSkeleton";
import { PageShell } from "@/components/tw/generic/PageShell";
import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { MediaLibrary } from "@/components/tw/media/mediaLibrary";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaLogs } from "@/hooks/useMediaLogs";
import { getAllMedia, getMediaList, getTags } from "@/querries/media/logged";
import { useAppSelector } from "@/store/auth/hooks";
import { useAppDispatch } from "@/store/settings/hooks";
import { setBreadcrumbs } from "@/store/settings/slice";
import { MediaResponse } from "@/types/logged";
import { DEFAULT_STALE_TIME } from "@/utils/conts";
import { pathToMediaType } from "@/utils/mediaText";

const MediaListPage = () => {
  const { t } = useTranslation("media");
  const { type } = useParams<{ type: string }>();
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const [tagFilter, setTagFilter] = useState<string>("");

  const mediaType = pathToMediaType(type);
  const title = mediaType ? t(`typePlural.${mediaType}`) : "";

  useEffect(() => {
    const mediaCrumb = { label: t("label"), to: "/media/home" };
    dispatch(
      setBreadcrumbs(
        mediaType
          ? [mediaCrumb, { label: t(`typePlural.${mediaType}`) }]
          : [mediaCrumb]
      )
    );
  }, [dispatch, t, mediaType]);

  /* The route reuses this component across types, so a tag chosen for the
     previous type would linger and filter the new one down to nothing. */
  useEffect(() => {
    setTagFilter("");
  }, [mediaType]);

  const { data: data, isFetching, isError, error } = useQuery<MediaResponse[]>({
    queryKey: ["media", "list", user?.id, mediaType, tagFilter],
    queryFn: () =>
      getAllMedia(user!.id, {
        types: mediaType ? [mediaType] : undefined,
        tags: tagFilter ? [tagFilter] : undefined,
      }),
    staleTime: DEFAULT_STALE_TIME,
    enabled: !!user,
  });

  const { data: recentlyLoggedData, isFetching: isFetchingRecent, isError: isErrorRecent, error: errorRecent } = useQuery<MediaResponse[]>({
    queryKey: ["media", "list", user?.id, mediaType, "recentlyLogged", tagFilter],
    queryFn: () =>
      getMediaList(user!.id, {
        types: mediaType ? [mediaType] : undefined,
        hasLogs: true,
        tags: tagFilter ? [tagFilter] : undefined,
        limit: 10,
      }),
    staleTime: DEFAULT_STALE_TIME,
    enabled: !!user,
  });

  const { data: tagOptions, isFetching: tagsFetching } = useQuery<string[]>({
    queryKey: ["media", "tags", user?.id, mediaType],
    queryFn: () => getTags(user!.id, mediaType),
    staleTime: DEFAULT_STALE_TIME,
    enabled: !!user,
  });

  const ALL_TAGS = "__all__";
  const tagSelectOptions = useMemo(
    () => [
      { value: ALL_TAGS, label: t("tags.filterAll") },
      ...(tagOptions ?? []).map((tag) => ({ value: tag, label: tag })),
    ],
    [tagOptions, t]
  );
  const {
    data: allLogs,
    isFetching: logsFetching,
    isError: logsError,
    error: logsErrorObj,
  } = useMediaLogs({});

  const logs = useMemo(
    () =>
      mediaType
        ? (allLogs ?? []).filter((log) => log.media?.type === mediaType)
        : allLogs ?? [],
    [allLogs, mediaType]
  );

  const isLoading = isFetching || isFetchingRecent;
  const isInitialLoading = isLoading && (!data || !recentlyLoggedData);
  const isErrorCombined = isError || isErrorRecent;
  const errorMessageCombined = error?.message || errorRecent?.message || "";
  const isLogsInitialLoading = logsFetching && !allLogs;
  const logsErrorMessage = `${t("errorLoading", { ns: "common" })} ${logsErrorObj?.message ?? ""}`;

  return (
    <PageShell title={title || t("label")} description={t("list.description")}>
      {tagOptions === undefined && tagsFetching ? (
        <SkeletonGroup className="max-w-56 space-y-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-9 w-full rounded-control" />
        </SkeletonGroup>
      ) : tagOptions && tagOptions.length > 0 ? (
        <div className="max-w-56">
          <Select
            name="tagFilter"
            label={t("tags.label")}
            placeholder={t("tags.filterAll")}
            options={tagSelectOptions}
            value={tagFilter || ALL_TAGS}
            onValueChange={(value) => setTagFilter(value === ALL_TAGS ? "" : value)}
          />
        </div>
      ) : null}

      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">{t("home.tabs.list")}</TabsTrigger>
          <TabsTrigger value="stats">{t("home.tabs.stats")}</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <DataExhibition
            isLoading={isInitialLoading}
            isFetching={isLoading}
            skeleton={<MediaCardSkeleton />}
            isError={isErrorCombined}
            errorMessage={`${t("errorLoading", { ns: "common" })} ${errorMessageCombined}`}
          >
            <MediaLibrary data={data} recentlyLoggedData={recentlyLoggedData} mediaType={mediaType} />
          </DataExhibition>
        </TabsContent>

        <TabsContent value="stats">
          <DataExhibition
            isLoading={isLogsInitialLoading}
            isFetching={logsFetching}
            isError={logsError}
            errorMessage={logsErrorMessage}
            skeleton={<MediaStatsSkeleton />}
          >
            <MediaStats logs={logs} />
          </DataExhibition>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
};

export default MediaListPage;
