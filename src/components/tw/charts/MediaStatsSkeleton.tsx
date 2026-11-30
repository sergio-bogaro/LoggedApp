import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const INDEX_COUNT = 4;
const SECTION_COUNT = 3;

export const StatsHeadlineSkeleton = ({
  indexCount = INDEX_COUNT,
  indexPlacement = "below",
  showCaption = false,
}: {
  indexCount?: number;
  indexPlacement?: "below" | "inline";
  showCaption?: boolean;
}) => {
  const inline = indexPlacement === "inline";

  return (
    <div className="border-t border-border pt-5">
      <Skeleton className="h-4 w-20" />

      <div className={cn(inline && "flex flex-wrap items-end gap-x-8 gap-y-4")}>
        <Skeleton className="mt-3 h-10 w-24" />

        {inline && indexCount > 0 && (
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            {Array.from({ length: indexCount }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-12" />
              </div>
            ))}
          </div>
        )}
      </div>

      {showCaption && <Skeleton className="mt-3 h-4 w-40" />}

      {!inline && indexCount > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: indexCount }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-12" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const MediaStatsSkeleton = () => {
  return (
    <SkeletonGroup className="space-y-8">
      <StatsHeadlineSkeleton showCaption />

      {Array.from({ length: SECTION_COUNT }).map((_, section) => (
        <div key={section} className="space-y-4">
          <div className="border-b border-border pb-2">
            <Skeleton className="h-8 w-48" />
          </div>

          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {Array.from({ length: section === 0 ? 1 : 2 }).map((_, chart) => (
              <div key={chart} className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-56 w-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
};
