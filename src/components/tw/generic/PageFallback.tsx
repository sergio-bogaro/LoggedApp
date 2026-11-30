import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import {
  GridItemSkeleton,
  POSTER_GRID_WIDE,
} from "@/components/tw/media/gridSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

/*
 * Page-shaped fallback for lazy routes inside the app shell. The title and
 * toolbar keep the same rhythm as a data page, so the content does not jump
 * when the route chunk resolves.
 */
export const PageFallback = () => {
  return (
    <div className="w-full" data-testid="page-fallback">
      <SkeletonGroup className="space-y-6">
        <Skeleton className="h-8 w-48 max-w-full" />

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-9 w-20 rounded-control"
              />
            ))}
          </div>

          <Skeleton className="h-9 w-56 max-w-full rounded-control" />
        </div>

        <div className={POSTER_GRID_WIDE}>
          {Array.from({ length: 12 }).map((_, index) => (
            <GridItemSkeleton key={index} />
          ))}
        </div>
      </SkeletonGroup>
    </div>
  );
};
