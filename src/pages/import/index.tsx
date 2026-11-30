import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { PageShell } from "@/components/tw/generic/PageShell";
import ImportManager from "@/components/tw/import/ImportManager";
import { UnifiedReviewInbox } from "@/components/tw/import/UnifiedReviewInbox";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useReviewCounts } from "@/hooks/useReviewCounts";
import { useAppSelector } from "@/store/auth/hooks";
import { useAppDispatch } from "@/store/settings/hooks";
import { setBreadcrumbs } from "@/store/settings/slice";

function ImportPage() {
  const { t } = useTranslation("import");
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const jobParam = searchParams.get("job");
  const provider = searchParams.get("provider") ?? undefined;
  const {
    manualReady,
    syncPending,
    total: reviewTotal,
    isLoading: reviewCountsLoading,
  } = useReviewCounts(user?.id);
  // A revisão é a entrada principal quando existe fila. O job mantém a aba de
  // importação para preservar o progresso e os links antigos.
  const tab =
    tabParam === "auto"
      ? "auto"
      : tabParam === "manual" || jobParam || provider
        ? "manual"
        : reviewTotal > 0
          ? "auto"
          : "manual";

  // Fixa a escolha inicial na URL para a tela não trocar de aba sozinha quando
  // a fila muda (um commit zera a revisão; um sync pode criar pendências).
  useEffect(() => {
    if (reviewCountsLoading || tabParam || jobParam) return;
    const next = new URLSearchParams(searchParams);
    next.set("tab", provider || reviewTotal === 0 ? "manual" : "auto");
    setSearchParams(next, { replace: true });
  }, [
    jobParam,
    provider,
    reviewCountsLoading,
    reviewTotal,
    searchParams,
    setSearchParams,
    tabParam,
  ]);

  const setTab = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === "auto") {
      next.set("tab", "auto");
      next.delete("provider");
    } else {
      next.set("tab", "manual");
    }
    setSearchParams(next);
  };

  useEffect(() => {
    dispatch(
      setBreadcrumbs([
        { label: t("label", { ns: "media" }), to: "/media/home" },
        { label: t("page.title") },
      ])
    );
  }, [dispatch, t]);

  return (
    <PageShell title={t("page.title")} description={t("page.description")}>

      {tab === "manual" && reviewTotal > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-primary/30 bg-primary/5 p-3">
          <div className="space-y-1">
            <p className="text-step-1 font-medium">
              {t("review.banner.title", { count: reviewTotal })}
            </p>
            <p className="text-step-0 text-muted-foreground">
              {t("review.banner.description", {
                manual: manualReady,
                sync: syncPending,
              })}
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => setTab("auto")}>
            {t("review.banner.action")}
          </Button>
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="auto">
            {t("tabs.review")}
            {reviewTotal > 0 ? ` (${reviewTotal})` : ""}
          </TabsTrigger>
          <TabsTrigger value="manual">{t("tabs.manual")}</TabsTrigger>
        </TabsList>

        <TabsContent value="auto">
          <UnifiedReviewInbox provider={provider} />
        </TabsContent>

        <TabsContent value="manual">
          <ImportManager />
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}

export default ImportPage;
