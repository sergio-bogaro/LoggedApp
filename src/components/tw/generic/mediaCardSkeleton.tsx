import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import {
  GridItemSkeleton,
  POSTER_GRID_WIDE,
} from "@/components/tw/media/gridSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

const CAROUSEL_SECTION_COUNT = 2;
const CARD_COUNT = 6;
const ALL_MEDIA_COUNT = 12;

const CarouselSectionSkeleton = ({
  withDescription = false,
}: {
  withDescription?: boolean;
}) => {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
        <Skeleton className="h-8 w-44" />

        <div className="flex flex-col items-center gap-1">
          <Skeleton className="h-8 w-24 rounded-control" />
          <div className="hidden gap-2 md:flex">
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="size-8 rounded-full" />
          </div>
        </div>
      </div>

      {withDescription && <Skeleton className="mt-2 h-5 w-64 max-w-full" />}

      <div className="flex min-h-72 -ml-4 overflow-hidden">
        {Array.from({ length: CARD_COUNT }).map((_, index) => (
          <div
            key={index}
            className="shrink-0 basis-1/2 pl-4 lg:basis-1/4 xl:basis-1/6 2xl:basis-1/8"
          >
            <GridItemSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
};

const AllMediaSectionSkeleton = () => {
  return (
    <section>
      <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-10" />
      </div>

      <div className={POSTER_GRID_WIDE}>
        {Array.from({ length: ALL_MEDIA_COUNT }).map((_, index) => (
          <GridItemSkeleton key={index} />
        ))}
      </div>
    </section>
  );
};

/*
 * Mirrors the three blocks of MediaLibrary: the two carousels and the full
 * poster grid. Keeping all three here stops the page from jumping when the
 * library data lands.
 */
export const MediaCardSkeleton = () => {
  return (
    <SkeletonGroup className="space-y-8">
      {Array.from({ length: CAROUSEL_SECTION_COUNT }).map((_, index) => (
        <CarouselSectionSkeleton key={index} withDescription={index === 1} />
      ))}

      <AllMediaSectionSkeleton />
    </SkeletonGroup>
  );
};
