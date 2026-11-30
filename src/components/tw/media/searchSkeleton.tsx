import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { Skeleton } from "@/components/ui/skeleton";

const ROW_COUNT = 6;

/*
 * Mirrors ListItem in the search results: poster, title, year and description
 * inside the same bordered row, so switching between grid and list keeps the
 * page height predictable.
 */
export const MediaSearchListSkeleton = ({ count = ROW_COUNT }: { count?: number }) => {
  return (
    <SkeletonGroup className="flex flex-col gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex gap-3 rounded-control border border-border p-3 pr-12"
        >
          <Skeleton className="aspect-2/3 w-20 shrink-0 self-start rounded-control sm:w-24" />

          <div className="flex w-full min-w-0 flex-col gap-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
};
