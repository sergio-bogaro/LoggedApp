import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { DataExhibition } from "@/components/tw/generic/dataExhibition";
import { PageShell } from "@/components/tw/generic/PageShell";
import { SectionHeading } from "@/components/tw/generic/SectionHeading";
import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import CollectionCard from "@/components/tw/media/CollectionCard";
import MediaTypeFilter from "@/components/tw/media/MediaTypeFilter";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaLibrary } from "@/hooks/useMediaLibrary";
import { useMediaTypeFilter } from "@/hooks/useMediaTypeFilter";
import { useAppDispatch } from "@/store/settings/hooks";
import { setBreadcrumbs } from "@/store/settings/slice";
import { collectionSections, filterByCollection, getCollection, MediaCollection } from "@/utils/mediaCollections";

const ViewsHubSkeleton = () => (
  <SkeletonGroup className="space-y-8">
    {collectionSections.map((section) => (
      <section key={section.titleKey} className="space-y-4">
        <div className="border-b border-border pb-2">
          <Skeleton className="h-8 w-48" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {section.keys.map((key) => (
            <div
              key={key}
              className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-baseline justify-between gap-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-8" />
              </div>

              <div className="flex gap-2 overflow-hidden">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className="aspect-2/3 w-14 shrink-0 rounded-control"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    ))}
  </SkeletonGroup>
);

const ViewsHubPage = () => {
  const { t } = useTranslation(["media", "common"]);
  const dispatch = useAppDispatch();
  const { data, isFetching, isError, error } = useMediaLibrary();
  const { selectedTypes, setSelectedTypes, availableTypes } = useMediaTypeFilter();

  useEffect(() => {
    dispatch(
      setBreadcrumbs([
        { label: t("label"), to: "/media/home" },
        { label: t("views.title") },
      ])
    );
  }, [dispatch, t]);

  const filteredLibrary = useMemo(
    () => (data ?? []).filter((media) => selectedTypes.includes(media.type)),
    [data, selectedTypes]
  );

  const sections = useMemo(
    () =>
      collectionSections.map((section) => ({
        titleKey: section.titleKey,
        collections: section.keys
          .map((key) => getCollection(key))
          .filter((collection): collection is MediaCollection => collection !== undefined)
          .map((collection) => ({
            collection,
            items: filterByCollection(filteredLibrary, collection),
          })),
      })),
    [filteredLibrary]
  );

  return (
    <PageShell title={t("views.title")} description={t("views.description")}>
      <div className="space-y-2">
        <p className="text-step-1 text-muted-foreground">{t("views.filterLabel")}</p>
        <MediaTypeFilter
          value={selectedTypes}
          onChange={setSelectedTypes}
          availableTypes={availableTypes}
        />
      </div>

      <DataExhibition
        isLoading={isFetching && !data}
        isFetching={isFetching}
        isError={isError}
        errorMessage={`${t("errorLoading", { ns: "common" })} ${error?.message ?? ""}`}
        skeleton={<ViewsHubSkeleton />}
      >
        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.titleKey} className="space-y-4">
              <SectionHeading>{t(section.titleKey)}</SectionHeading>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {section.collections.map(({ collection, items }) => (
                  <CollectionCard
                    key={collection.key}
                    title={t(collection.titleKey)}
                    count={items.length}
                    previews={items}
                    to={`/media/views/${collection.key}`}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </DataExhibition>
    </PageShell>
  );
};

export default ViewsHubPage;
