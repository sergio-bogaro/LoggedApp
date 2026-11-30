import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { Skeleton } from "@/components/ui/skeleton";

export const ImportProviderCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-2 rounded-control border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-32 max-w-full" />
        <Skeleton className="size-4 rounded-full" />
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <Skeleton className="h-5 w-12 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
    </div>
  );
};

/*
 * Review, sync suggestion and import entry rows share one shape: an optional
 * checkbox, the poster, the title block and optional trailing actions. The
 * caller supplies the surrounding border when the real list has one.
 */
export const ImportRowsSkeleton = ({
  count = 6,
  showCheckbox = true,
  showActions = true,
  posterClassName = "h-20 w-14",
}: {
  count?: number;
  showCheckbox?: boolean;
  showActions?: boolean;
  posterClassName?: string;
}) => {
  return (
    <SkeletonGroup className="rounded-control border border-border">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex gap-3 border-b border-border p-3 last:border-b-0"
        >
          {showCheckbox && (
            <Skeleton className="mt-1 size-4 shrink-0 rounded-[2px]" />
          )}

          <Skeleton className={`shrink-0 rounded-control ${posterClassName}`} />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-4 w-12 rounded-full" />
            </div>

            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>

          {showActions && (
            <div className="flex shrink-0 flex-col items-end gap-1">
              <Skeleton className="h-7 w-24 rounded-control" />
              <Skeleton className="h-7 w-16 rounded-control" />
            </div>
          )}
        </div>
      ))}
    </SkeletonGroup>
  );
};

export const ImportJobsSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <SkeletonGroup className="rounded-control border border-border">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 last:border-b-0"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-32 max-w-full" />
            <Skeleton className="h-3 w-48 max-w-full" />
          </div>

          <Skeleton className="h-7 w-16 rounded-control" />
          <Skeleton className="size-7 rounded-control" />
        </div>
      ))}
    </SkeletonGroup>
  );
};
