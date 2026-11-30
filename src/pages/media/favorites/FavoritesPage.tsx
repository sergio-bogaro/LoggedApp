import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { ListItemSkeleton, ListItemsGrid } from "../listItems/ListItemsGrid";

import { DataExhibition } from "@/components/tw/generic/dataExhibition";
import { EmptyState } from "@/components/tw/generic/EmptyState";
import { PageShell } from "@/components/tw/generic/PageShell";
import {
  ListItemsFilters,
  ListItemsFiltersSkeleton,
} from "@/components/tw/media/ListItemsFilters";
import { Button } from "@/components/ui/button";
import { useListItemsFilters } from "@/hooks/useListItemsFilters";
import { cn } from "@/lib/utils";
import { getFavorites, removeFromFavorites } from "@/querries/media/listItems";
import { useAppSelector } from "@/store/auth/hooks";
import { useAppDispatch } from "@/store/settings/hooks";
import { setBreadcrumbs } from "@/store/settings/slice";
import { MediaListItem } from "@/types/mediaList";
import { DEFAULT_STALE_TIME } from "@/utils/conts";

const FavoritesPage = () => {
  const { t, i18n } = useTranslation("media");
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(
      setBreadcrumbs([
        { label: t("label"), to: "/media/home" },
        { label: t("navigation.favorites", { ns: "common" }) },
      ])
    );
  }, [dispatch, t]);

  const { data, isFetching, isError, error } = useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: () => getFavorites(user!.id),
    staleTime: DEFAULT_STALE_TIME,
    enabled: !!user,
  });

  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (item: MediaListItem) => removeFromFavorites(item.id, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["media"] });
      toast.success(t("feedback.favoriteRemoved"));
    },
    onError: (removeError: Error) => {
      toast.error(removeError.message || t("feedback.favoriteFailed"));
    },
  });

  const items = useMemo(() => data ?? [], [data]);
  const filters = useListItemsFilters(items, i18n.language);
  const isInitialLoading = isFetching && !data;

  return (
    <PageShell title={t("list.favorites")} description={t("list.favoritesDescription")}>
      {isInitialLoading ? (
        <ListItemsFiltersSkeleton />
      ) : items.length > 0 ? (
        <ListItemsFilters
          availableTypes={filters.availableTypes}
          selectedTypes={filters.selectedTypes}
          typeCounts={filters.typeCounts}
          query={filters.query}
          sort={filters.sort}
          shown={filters.filteredItems.length}
          total={filters.totalCount}
          active={filters.active}
          filtering={filters.isFiltering}
          onTypesChange={filters.setSelectedTypes}
          onQueryChange={filters.setQuery}
          onSortChange={filters.setSort}
          onClear={filters.clear}
        />
      ) : null}

      <div
        aria-busy={filters.isFiltering}
        className={cn(
          "transition-opacity duration-200",
          filters.isFiltering && "opacity-70"
        )}
      >
        <DataExhibition isLoading={isInitialLoading} isFetching={isFetching} skeleton={<ListItemSkeleton />} isError={isError} errorMessage={`${t("errorLoading", { ns: "common" })} ${error?.message ?? ""}`}>
          {items.length === 0 ? (
            <ListItemsGrid items={[]} emptyMessage={t("list.addFavorites")} />
          ) : filters.filteredItems.length === 0 ? (
            <EmptyState
              title={t("list.filters.emptyTitle")}
              description={t("list.filters.emptyHint")}
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-4"
                onClick={filters.clear}
              >
                {t("list.filters.clear")}
              </Button>
            </EmptyState>
          ) : (
            <ListItemsGrid
              items={filters.filteredItems}
              onRemove={(item) => remove.mutate(item)}
              removeLabel={t("actions.removeFavorite")}
              isRemoving={remove.isPending}
            />
          )}
        </DataExhibition>
      </div>
    </PageShell>
  );
};

export default FavoritesPage;
