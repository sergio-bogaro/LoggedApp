import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/tw/generic/confirmDialog";
import { ImportRowsSkeleton } from "@/components/tw/import/ImportSkeletons";
import { ReviewActionBar } from "@/components/tw/import/review/ReviewActionBar";
import { ReviewCommitSummary } from "@/components/tw/import/review/ReviewCommitSummary";
import { ReviewFilters } from "@/components/tw/import/review/ReviewFilters";
import { ReviewMatchDialog } from "@/components/tw/import/review/ReviewMatchDialog";
import { ReviewRow } from "@/components/tw/import/review/ReviewRow";
import { ReviewSelectionBar } from "@/components/tw/import/review/ReviewSelectionBar";
import type {
  ReviewFilter,
  ReviewSourceFilter,
} from "@/components/tw/import/review/types";
import { Button } from "@/components/ui/button";
import { useReviewItems } from "@/hooks/useReviewItems";
import { useReviewSelection } from "@/hooks/useReviewSelection";
import {
  commitReviewItems,
  listReviewKeys,
  patchReviewItem,
  setReviewState,
} from "@/querries/review";
import { useAppSelector } from "@/store/auth/hooks";
import type { ImportCandidate } from "@/types/import";
import type {
  ReviewCommitResponse,
  ReviewCounts,
  ReviewItem,
  ReviewItemsParams,
} from "@/types/review";

export function UnifiedReviewInbox({ provider }: { provider?: string }) {
  const { t } = useTranslation(["import", "librarySync", "media"]);
  const { user } = useAppSelector((state) => state.auth);
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filter, setFilter] = useState<ReviewFilter>("pending");
  const [source, setSource] = useState<ReviewSourceFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [addBacklog, setAddBacklog] = useState(true);
  const [summary, setSummary] = useState<ReviewCommitResponse | null>(null);
  const [committing, setCommitting] = useState(false);
  const [ignoring, setIgnoring] = useState(false);
  const [selectingAll, setSelectingAll] = useState(false);
  const [rowBusy, setRowBusy] = useState<string | null>(null);
  const [matchItem, setMatchItem] = useState<ReviewItem | null>(null);
  const [savingMatch, setSavingMatch] = useState(false);
  const [confirmIgnore, setConfirmIgnore] = useState<string[] | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const params = useMemo<ReviewItemsParams>(() => {
    const base: ReviewItemsParams = {
      source,
      provider,
      search: search || undefined,
    };
    if (filter === "pending") return { ...base, state: "pending" };
    if (filter === "approved") return { ...base, state: "approved" };
    if (filter === "dismissed") return { ...base, state: "dismissed" };
    if (filter === "failed") return { ...base, state: "failed" };
    if (filter === "all") return { ...base, state: "all" };
    const match = filter === "needs_validation" ? "needs_validation" : filter;
    return { ...base, state: "pending", match };
  }, [filter, source, provider, search]);

  const query = useReviewItems(user?.id, params);
  const data = query.data?.pages[0];
  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data]
  );
  const counts: ReviewCounts | undefined = data?.counts;
  const itemsTotal = data?.total ?? items.length;
  const isLoading = query.isLoading;

  const selectableItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.state === "pending" && Boolean(item.candidate || item.selected)
      ),
    [items]
  );

  const scopeKey = `${filter}:${source}:${provider ?? ""}:${search}`;
  const selection = useReviewSelection({ items: selectableItems, scopeKey });

  const selectableTotal = useMemo(() => {
    if (!counts) return 0;
    if (filter === "ready") return counts.ready;
    if (filter === "needs_validation") return counts.needsValidation;
    if (filter === "already_in_library") return counts.alreadyInLibrary;
    if (filter === "pending" || filter === "all") {
      return counts.ready + counts.needsValidation + counts.alreadyInLibrary;
    }
    return 0;
  }, [counts, filter]);

  const filterCounts: Record<ReviewFilter, number> = {
    pending: counts?.pending ?? 0,
    ready: counts?.ready ?? 0,
    needs_validation: counts?.needsValidation ?? 0,
    no_match: counts?.noMatch ?? 0,
    already_in_library: counts?.alreadyInLibrary ?? 0,
    approved: counts?.approved ?? 0,
    dismissed: counts?.dismissed ?? 0,
    failed: counts?.failed ?? 0,
    all:
      (counts?.pending ?? 0) +
      (counts?.approved ?? 0) +
      (counts?.dismissed ?? 0) +
      (counts?.failed ?? 0),
  };

  const loadedSelected = selectableItems.filter((item) =>
    selection.isSelected(item.key)
  ).length;
  const masterChecked =
    selectableItems.length > 0 && loadedSelected === selectableItems.length;
  const masterIndeterminate =
    loadedSelected > 0 && loadedSelected < selectableItems.length;

  const allSelectableSelected =
    selectableTotal > 0 && selection.selectedCount >= selectableTotal;
  const includesValidation =
    filter === "pending" ||
    filter === "all" ||
    filter === "needs_validation";
  const includesAlreadyInLibrary =
    filter === "pending" ||
    filter === "all" ||
    filter === "already_in_library";
  const selectedValidation = selectableItems.filter(
    (item) => item.match === "needs_validation" && selection.isSelected(item.key)
  ).length;
  const selectedAlreadyInLibrary = selectableItems.filter(
    (item) =>
      item.match === "already_in_library" && selection.isSelected(item.key)
  ).length;
  const validationWarning = includesValidation
    ? allSelectableSelected
      ? counts?.needsValidation ?? 0
      : selectedValidation
    : 0;
  const alreadyInLibraryWarning = includesAlreadyInLibrary
    ? allSelectableSelected
      ? counts?.alreadyInLibrary ?? 0
      : selectedAlreadyInLibrary
    : 0;

  const providerLabel = provider
    ? t(`providers.${provider}.label`, {
      ns: "librarySync",
      defaultValue: provider,
    })
    : null;

  const clearProvider = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("provider");
    setSearchParams(next);
  };

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["review"] }),
      queryClient.invalidateQueries({ queryKey: ["integrations"] }),
      queryClient.invalidateQueries({ queryKey: ["import-jobs"] }),
      queryClient.invalidateQueries({ queryKey: ["media"] }),
      queryClient.invalidateQueries({ queryKey: ["existingMedia"] }),
      queryClient.invalidateQueries({ queryKey: ["media-logs"] }),
      queryClient.invalidateQueries({ queryKey: ["backlog"] }),
      queryClient.invalidateQueries({ queryKey: ["suwayomi", "links"] }),
      queryClient.invalidateQueries({ queryKey: ["suwayomi", "config"] }),
    ]);
  };

  const handleSelectAll = async () => {
    if (!user || selectingAll) return;
    setSelectingAll(true);
    try {
      // O lote sempre seleciona itens pendentes; o filtro "all" da UI
      // inclui histórico e não deve entrar no commit.
      const keys = await listReviewKeys(user.id, { ...params, state: "pending" });
      if (keys.length === 0) {
        toast.message(t("review.selection.none"));
        return;
      }
      selection.selectKeys(keys);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("automatic.error"));
    } finally {
      setSelectingAll(false);
    }
  };

  const handleToggleLoaded = (checked: boolean) => {
    if (!checked) {
      // Desmarcar o mestre limpa o lote inteiro para não sobrar uma seleção
      // invisível além dos itens carregados.
      selection.clear();
      return;
    }
    selection.selectMany(selectableItems.map((item) => item.key));
  };

  const handleCommit = async () => {
    if (!user || selection.selectedCount === 0) return;
    setCommitting(true);
    try {
      const result = await commitReviewItems(
        user.id,
        selection.keys,
        addBacklog
      );
      setSummary(result);
      selection.clear();
      await invalidate();
      if (result.failed > 0) {
        toast.error(
          t("automatic.approvePartial", {
            approved: result.imported + result.merged,
            failed: result.failed,
          })
        );
      } else {
        toast.success(
          t("automatic.approveSuccess", {
            count: result.imported + result.merged,
          })
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("automatic.error"));
    } finally {
      setCommitting(false);
    }
  };

  const performIgnore = async (keys: string[]) => {
    if (!user || keys.length === 0) return;
    setIgnoring(true);
    try {
      await setReviewState(user.id, keys, "dismissed");
      selection.clear();
      setConfirmIgnore(null);
      await invalidate();
      toast.success(
        t("review.actions.ignoreSuccess", { count: keys.length })
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("automatic.error"));
    } finally {
      setIgnoring(false);
    }
  };

  const handleIgnoreSelection = () => {
    const keys = selection.keys;
    if (keys.length === 0) return;
    if (keys.length > 1) {
      setConfirmIgnore(keys);
      return;
    }
    void performIgnore(keys);
  };

  const handleSaveMatch = async (
    item: ReviewItem,
    candidate: ImportCandidate
  ) => {
    if (!user) return;
    setSavingMatch(true);
    try {
      await patchReviewItem(item.key, user.id, { selected: candidate });
      selection.deselectMany([item.key]);
      await invalidate();
      setMatchItem(null);
      toast.success(t("automatic.matchSaved"));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("automatic.matchError")
      );
    } finally {
      setSavingMatch(false);
    }
  };

  const handleState = async (
    item: ReviewItem,
    next: "pending" | "dismissed"
  ) => {
    if (!user) return;
    setRowBusy(item.key);
    try {
      await setReviewState(user.id, [item.key], next);
      selection.deselectMany([item.key]);
      await invalidate();
      toast.success(
        t(next === "dismissed" ? "automatic.dismissed" : "automatic.restored")
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("automatic.error"));
    } finally {
      setRowBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="min-w-0">
        <p className="font-medium text-step-1">{t("review.inbox.title")}</p>
        <p className="text-step-0 text-muted-foreground">
          {t("review.inbox.description")}
        </p>
        {(counts?.pending ?? 0) > 0 ? (
          <p className="text-step-0 text-muted-foreground">
            {t("review.inbox.pendingItems", { count: counts?.pending })}
          </p>
        ) : null}
      </div>

      <ReviewFilters
        filter={filter}
        counts={filterCounts}
        source={source}
        search={searchInput}
        providerLabel={providerLabel}
        onFilterChange={setFilter}
        onSourceChange={setSource}
        onSearchChange={setSearchInput}
        onClearProvider={clearProvider}
      />

      {summary && (
        <ReviewCommitSummary
          summary={summary}
          onDismiss={() => setSummary(null)}
        />
      )}

      {isLoading ? (
        <ImportRowsSkeleton />
      ) : query.isError ? (
        <div className="space-y-3 rounded-control border border-dashed border-border p-6 text-center">
          <p className="text-step-1 font-medium">
            {t("errorLoading", { ns: "common" })}
          </p>
          <p className="text-step-0 text-muted-foreground">
            {query.error instanceof Error ? query.error.message : null}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void query.refetch()}
          >
            {t("retry", { ns: "common" })}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-control border border-dashed border-border p-6 text-center">
          <p className="text-step-1 font-medium">
            {t(
              filter === "approved" ||
                filter === "dismissed" ||
                filter === "failed" ||
                filter === "all"
                ? "review.empty.history"
                : "review.empty.pending"
            )}
          </p>
          <p className="mt-1 text-step-0 text-muted-foreground">
            {t("review.empty.hint")}
          </p>
        </div>
      ) : (
        <>
          {selectableTotal > 0 && (
            <ReviewSelectionBar
              selected={selection.selectedCount}
              selectableTotal={selectableTotal}
              loadedTotal={items.length}
              itemsTotal={itemsTotal}
              validationWarning={validationWarning}
              alreadyInLibraryWarning={alreadyInLibraryWarning}
              masterChecked={masterChecked}
              masterIndeterminate={masterIndeterminate}
              selectingAll={selectingAll}
              onToggleLoaded={handleToggleLoaded}
              onSelectAll={() => void handleSelectAll()}
              onClear={selection.clear}
            />
          )}

          <div className="rounded-control border border-border">
            {items.map((item) => (
              <ReviewRow
                key={item.key}
                item={item}
                selected={selection.isSelected(item.key)}
                selectable={
                  item.state === "pending" &&
                  Boolean(item.candidate || item.selected)
                }
                busy={rowBusy === item.key}
                onToggle={() => selection.toggle(item.key)}
                onSelectCandidate={(candidate) =>
                  void handleSaveMatch(item, candidate)
                }
                onFindMatch={() => setMatchItem(item)}
                onDismiss={() => void handleState(item, "dismissed")}
                onRestore={() => void handleState(item, "pending")}
              />
            ))}
          </div>

          {query.hasNextPage && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void query.fetchNextPage()}
              disabled={query.isFetchingNextPage}
            >
              {query.isFetchingNextPage ? (
                <Loader2 className="animate-spin" />
              ) : null}
              {t("automatic.loadMore")}
            </Button>
          )}

          {selectableTotal > 0 && (
            <ReviewActionBar
              selected={selection.selectedCount}
              addBacklog={addBacklog}
              committing={committing}
              ignoring={ignoring}
              onAddBacklogChange={setAddBacklog}
              onIgnore={handleIgnoreSelection}
              onCommit={() => void handleCommit()}
            />
          )}
        </>
      )}

      {matchItem && (
        <ReviewMatchDialog
          item={matchItem}
          saving={savingMatch}
          onClose={() => setMatchItem(null)}
          onSelect={(candidate) => void handleSaveMatch(matchItem, candidate)}
        />
      )}

      <ConfirmDialog
        open={confirmIgnore !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmIgnore(null);
        }}
        title={t("review.actions.ignoreTitle")}
        description={t("review.actions.ignoreDescription", {
          count: confirmIgnore?.length ?? 0,
        })}
        confirmLabel={t("review.actions.ignoreConfirm")}
        onConfirm={() => {
          if (confirmIgnore) void performIgnore(confirmIgnore);
        }}
        isPending={ignoring}
      />
    </div>
  );
}
