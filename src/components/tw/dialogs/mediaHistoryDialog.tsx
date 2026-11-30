import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { MediaLogCard } from "../media/historyCard";

import { EditLogDialog } from "@/components/tw/dialogs/editLogDialog";
import { ConfirmDialog } from "@/components/tw/generic/confirmDialog";
import { DataExhibition } from "@/components/tw/generic/dataExhibition";
import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getMediaLogs } from "@/querries/media/logged";
import { useAppSelector } from "@/store/auth/hooks";
import { MediaLogResponse, MediaResponse } from "@/types/logged";
import { useDeleteLog } from "@/utils/mediaStore";

interface MediaHistoryDialogProps {
  media?: MediaResponse;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MediaHistoryDialog({ media, open, onOpenChange }: MediaHistoryDialogProps) {
  const { t } = useTranslation("media");
  const { user } = useAppSelector((state) => state.auth);

  const [editingLog, setEditingLog] = useState<MediaLogResponse | null>(null);
  const [deletingLog, setDeletingLog] = useState<MediaLogResponse | null>(null);

  const deleteLog = useDeleteLog();

  const { data: logs, isLoading, isError, error } = useQuery({
    queryKey: ["media-logs", user?.id, media?.id],
    queryFn: () => getMediaLogs(media!.id, user!.id),
    enabled: open && !!media && !!user,
  });

  if (!media) return null;

  const mediaType = media.type;

  const handleDelete = () => {
    if (!deletingLog) return;
    deleteLog.mutate(
      { logId: deletingLog.id },
      { onSuccess: () => setDeletingLog(null) }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90%] max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("history.dialogTitle")}</DialogTitle>
          <DialogDescription>{media.title}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto pr-2">
          <DataExhibition
            isLoading={isLoading}
            isFetching={isLoading}
            isError={isError}
            errorMessage={`${t("history.errorPrefix")} ${error?.message ?? ""}`}
            skeleton={
              <SkeletonGroup className="divide-y divide-border">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>

                    <div className="mt-3 space-y-2">
                      <Skeleton className="h-3 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  </div>
                ))}
              </SkeletonGroup>
            }
          >
            <div className="divide-y divide-border">
              {logs?.length === 0 && (
                <p className="text-step-1 text-muted-foreground">
                  {t("history.empty")}
                </p>
              )}

              {logs?.map((log) => (
                <MediaLogCard
                  key={log.id}
                  log={log}
                  mediaType={mediaType}
                  onEdit={() => setEditingLog(log)}
                  onDelete={() => setDeletingLog(log)}
                />
              ))}
            </div>
          </DataExhibition>
        </div>

        {editingLog && (
          <EditLogDialog
            key={editingLog.id}
            log={editingLog}
            mediaType={media.type}
            open
            onOpenChange={(next) => {
              if (!next) setEditingLog(null);
            }}
          />
        )}

        <ConfirmDialog
          open={!!deletingLog}
          onOpenChange={(next) => {
            if (!next) setDeletingLog(null);
          }}
          title={t("confirm.deleteLogTitle")}
          description={t("confirm.deleteLogDescription")}
          onConfirm={handleDelete}
          isPending={deleteLog.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
