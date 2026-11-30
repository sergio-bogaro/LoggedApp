import { PageFallback } from "@/components/tw/generic/PageFallback";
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

      <div className="mx-auto w-full max-w-[96rem] p-4">
        <PageFallback />
      </div>
    </div>
  );
};
