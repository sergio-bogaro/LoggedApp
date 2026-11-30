import { useQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { searchImportCandidates } from "@/querries/import";
import { useAppSelector } from "@/store/auth/hooks";
import type { ImportCandidate } from "@/types/import";
import type { ReviewItem } from "@/types/review";
import { metadataProviderKey } from "@/utils/importLinks";

interface ReviewMatchDialogProps {
  item: ReviewItem;
  saving: boolean;
  onClose: () => void;
  onSelect: (candidate: ImportCandidate) => void;
}

export function ReviewMatchDialog({
  item,
  saving,
  onClose,
  onSelect,
}: ReviewMatchDialogProps) {
  const { t } = useTranslation(["import", "librarySync"]);
  const { user } = useAppSelector((state) => state.auth);
  const [query, setQuery] = useState(item.title);
  const [search, setSearch] = useState(item.title.trim());

  useEffect(() => {
    setQuery(item.title);
    setSearch(item.title.trim());
  }, [item.key, item.title]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const { data, isFetching } = useQuery({
    queryKey: ["import", "review-search", user?.id, item.mediaType, search],
    queryFn: () => searchImportCandidates(search, item.mediaType, user!.id),
    enabled: !!user && search.length >= 2,
    refetchOnWindowFocus: false,
  });

  const candidates = data ?? [];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-8">
            {t("automatic.searchMatchTitle")}
          </DialogTitle>
          <DialogDescription>
            {t("automatic.searchMatchDescription")}
          </DialogDescription>
        </DialogHeader>

        <p className="text-step-1 font-medium">{item.title}</p>

        <Input
          name="review-match-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("automatic.searchMatchPlaceholder")}
          autoFocus
        />

        {search.length < 2 ? null : isFetching ? (
          <p className="flex items-center gap-2 text-step-1 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {t("automatic.searchingMatches")}
          </p>
        ) : candidates.length === 0 ? (
          <p className="rounded-control border border-dashed border-border p-3 text-step-1 text-muted-foreground">
            {t("automatic.noMatchCandidates")}
          </p>
        ) : (
          <ul className="space-y-2">
            {candidates.map((candidate) => {
              const selected =
                item.selected?.externalId === candidate.externalId;
              return (
                <li
                  key={candidate.externalId}
                  className={cn(
                    "flex items-center gap-3 rounded-control border border-border p-2",
                    selected && "border-primary"
                  )}
                >
                  <div className="h-16 w-11 shrink-0 overflow-hidden rounded-control bg-muted">
                    {candidate.coverUrl ? (
                      <img
                        src={candidate.coverUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-step-1">
                      {candidate.title}
                      {candidate.year ? ` (${candidate.year})` : ""}
                    </p>
                    <p className="text-step-0 text-muted-foreground">
                      {t(metadataProviderKey(candidate.provider), {
                        defaultValue: candidate.provider,
                      })}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="xs"
                    variant={selected ? "default" : "outline"}
                    disabled={saving}
                    onClick={() => onSelect(candidate)}
                  >
                    {saving ? <Loader2 className="animate-spin" /> : <Search />}
                    {t("automatic.selectMatch")}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
