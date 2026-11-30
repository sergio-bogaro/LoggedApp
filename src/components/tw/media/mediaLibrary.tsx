import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { EmptyState } from "@/components/tw/generic/EmptyState";
import { SectionHeading } from "@/components/tw/generic/SectionHeading";
import { GridItem } from "@/components/tw/media/grid";
import { POSTER_GRID_WIDE } from "@/components/tw/media/gridSkeleton";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { MediaResponse } from "@/types/logged";
import { MediaItem, MediaTypeEnum } from "@/types/media";
import { mediaTypeToPath } from "@/utils/mediaText";

interface MediaLibraryProps {
  data?: MediaResponse[];
  recentlyLoggedData?: MediaResponse[];
  mediaType?: MediaTypeEnum;
}

/**
 * "Recently logged" + "Favorites" carousels for the per-type library page.
 */
export const MediaLibrary = ({ data, recentlyLoggedData, mediaType }: MediaLibraryProps) => {
  const { t } = useTranslation("media");

  const recentlyLogged = useMemo(() => {
    if (!recentlyLoggedData) return [];
    return [...recentlyLoggedData]
      .sort((a, b) => new Date(b.lastLogDate!).getTime() - new Date(a.lastLogDate!).getTime())
      .slice(0, 10);
  }, [recentlyLoggedData]);

  const favorites = useMemo(() => {
    if (!data) return [];
    return [...data]
      .filter((item) => item.rating && item.rating >= 8)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 10);
  }, [data]);

  const sections: {
    key: string;
    titleKey: string;
    description?: string;
    items: MediaResponse[];
    viewAllLink: string;
  }[] = [
    {
      key: "recent",
      titleKey: "sections.recentlyAdded",
      items: recentlyLogged,
      viewAllLink: mediaType ? `/media/logs/${mediaTypeToPath(mediaType)}` : "/media/logs",
    },
    {
      key: "top_rated",
      titleKey: "sections.topRated",
      description: "sections.topRatedDesc",
      items: favorites,
      viewAllLink: "/media/list",
    },
  ];

  return (
    <div className="space-y-8">
      {sections.map((section) => (
        <div key={section.key}>
          <Carousel>
            <SectionHeading
              actions={
                section.viewAllLink && section.items.length > 0 ? (
                  <>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={section.viewAllLink}>
                        {t("sections.viewAll")}
                      </Link>
                    </Button>
                    <div className="hidden md:flex gap-2">
                      <CarouselPrevious />
                      <CarouselNext />
                    </div>
                  </>
                ) : undefined
              }
            >
              {t(section.titleKey)}
            </SectionHeading>

            {section.description && (
              <p className="mt-2 text-step-1 text-muted-foreground">
                {t(section.description)}
              </p>
            )}

            {section.items.length > 0 ? (
              <CarouselContent>
                {section.items.map((item) => {
                  const normalizedItem: MediaItem = {
                    id: item.externalId,
                    title: item.title,
                    type: item.type,
                    coverUrl: item.coverUrl ?? "",
                    year: item.releaseDate?.slice(0, 4),
                    description: item.description,
                  };
                  return (
                    <CarouselItem
                      key={item.id}
                      className="basis-1/2 lg:basis-1/4 xl:basis-1/6 2xl:basis-1/8"
                    >
                      <GridItem
                        item={normalizedItem}
                        existingItem={item}
                        showMediaType
                      />
                    </CarouselItem>
                  );
                })}
              </CarouselContent>
            ) : (
              <EmptyState title={t("sections.noData")} className="mt-4 min-h-40 py-6" />
            )}
          </Carousel>
        </div>
      ))}

      <section>
        <SectionHeading
          actions={
            <span className="text-step-1 text-muted-foreground tabular-nums">
              {data?.length ?? 0}
            </span>
          }
        >
          {t("sections.allMedia")}
        </SectionHeading>

        {(data?.length ?? 0) > 0 ? (
          <div className={POSTER_GRID_WIDE}>
            {data!.map((item) => {
              const normalizedItem: MediaItem = {
                id: item.externalId,
                title: item.title,
                type: item.type,
                coverUrl: item.coverUrl ?? "",
                year: item.releaseDate?.slice(0, 4),
                description: item.description,
              };
              return (
                <GridItem
                  key={item.id}
                  item={normalizedItem}
                  existingItem={item}
                  showMediaType
                />
              );
            })}
          </div>
        ) : (
          <EmptyState title={t("sections.noData")} className="mt-4 min-h-72" />
        )}
      </section>
    </div>
  )
};
