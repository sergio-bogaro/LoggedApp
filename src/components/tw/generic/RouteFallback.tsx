import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { Skeleton } from "@/components/ui/skeleton";

/*
 * Route chunks resolve after the first paint, so the fallback keeps the app's
 * frame instead of replacing the whole screen with a line of text.
 */
export const RouteFallback = () => {
  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-14 items-center gap-2 border-b border-border px-4">
        <Skeleton className="size-9 rounded-control" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="ml-auto size-9 rounded-full" />
      </header>

      <div className="mx-auto w-full max-w-[96rem] space-y-6 p-4">
        <SkeletonGroup className="space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>

          <Skeleton className="h-10 w-64 max-w-full rounded-control" />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
            {Array.from({ length: 12 }).map((_, index) => (
              <Skeleton key={index} className="aspect-2/3 w-full rounded-control" />
            ))}
          </div>
        </SkeletonGroup>
      </div>
    </div>
  );
};
