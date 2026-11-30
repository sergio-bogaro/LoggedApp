import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  ChevronRight,
  ExternalLink,
  Loader2,
  RefreshCw,
  Settings2,
  Unplug,
  Upload,
} from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

import { TypeMark } from "@/components/tw/generic/badges";
import { ConfirmDialog } from "@/components/tw/generic/confirmDialog";
import { SkeletonGroup } from "@/components/tw/generic/SkeletonGroup";
import { ProviderFieldHelp } from "@/components/tw/settings/ProviderFieldHelp";
import SuwayomiIntegration from "@/components/tw/settings/SuwayomiIntegration";
import { useSyncRun } from "@/components/tw/sync/SyncRunProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseInput, Input } from "@/components/ui/input";
import {
  SelectBase,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  deleteIntegration,
  getGlobalSyncSettings,
  listIntegrationStatuses,
  listIntegrations,
  pollIntegrationOAuth,
  saveGlobalSyncSettings,
  saveIntegrationConfig,
  saveIntegrationStatuses,
  startIntegrationOAuth,
  testIntegration,
} from "@/querries/librarySync";
import { suwayomiApi } from "@/querries/suwayomi";
import { useAppSelector } from "@/store/auth/hooks";
import type {
  OAuthStartResponse,
  SyncAction,
  SyncProviderInfo,
  SyncStatusOption,
} from "@/types/librarySync";
import { MediaTypeEnum } from "@/types/media";

const ACTIONS: SyncAction[] = [
  "ignore",
  "backlog",
  "in_progress",
  "following",
  "on_hold",
  "finished",
  "dropped",
];

function formatDateTime(value?: string | null): string | null {
  if (!value) return null;
  const normalized = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function dismissedPartialKey(userId: number) {
  return `dismissedSyncPartial:${userId}`;
}

function readDismissedPartial(userId?: number): string[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(dismissedPartialKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function statusTone(status?: string | null): string {
  if (status === "ok") return "text-emerald-600 dark:text-emerald-400";
  if (status === "partial") return "text-amber-600 dark:text-amber-400";
  if (status === "failed") return "text-destructive";
  return "text-muted-foreground";
}

function GroupHeading({ title, count }: { title: string; count: number }) {
  return (
    <h3 className="flex items-baseline gap-2 text-step-1 font-medium">
      {title}
      <span className="text-step-0 font-normal tabular-nums text-muted-foreground">
        {count}
      </span>
    </h3>
  );
}

type ProviderView = {
  key: string;
  label: string;
  mediaTypes: MediaTypeEnum[];
  subtitle?: string;
  statusLabel: string;
  connected: boolean;
  onClick: () => void;
  meta?: ReactNode;
  notes?: ReactNode;
};

function ProviderRow({
  label,
  mediaTypes,
  subtitle,
  statusLabel,
  connected,
  onClick,
  meta,
  notes,
}: {
  label: string;
  mediaTypes: MediaTypeEnum[];
  subtitle?: string;
  statusLabel: string;
  connected: boolean;
  onClick: () => void;
  meta?: ReactNode;
  notes?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={cn(
        "group flex w-full flex-col gap-3 py-4 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "hover:bg-accent/30 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-step-1 font-medium">{label}</span>
          {mediaTypes.map((type) => (
            <TypeMark key={type} type={type} />
          ))}
        </div>

        {subtitle && (
          <p className="mt-0.5 break-words text-step-0 text-muted-foreground">
            {subtitle}
          </p>
        )}

        {meta && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-step-0 text-muted-foreground">
            {meta}
          </div>
        )}

        {notes && (
          <div className="mt-1 space-y-0.5 text-step-0">{notes}</div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 self-start sm:pt-0.5">
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-control border px-2.5 py-1 text-step-1",
            "pointer-coarse:min-h-10",
            connected
              ? "border-border bg-background text-muted-foreground"
              : "border-primary/40 bg-primary/5 text-primary"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              connected ? "bg-primary" : "border border-primary/60"
            )}
          />
          {statusLabel}
          <ChevronRight
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </button>
  );
}

type LibrarySyncIntegrationsProps = {
  variant?: "settings" | "onboarding";
  visibleTypes?: Partial<Record<MediaTypeEnum, boolean>>;
  onSyncableCountChange?: (count: number) => void;
};

export function LibrarySyncIntegrations({
  variant = "settings",
  visibleTypes,
  onSyncableCountChange,
}: LibrarySyncIntegrationsProps = {}) {
  const { t } = useTranslation("librarySync");
  const { user } = useAppSelector((state) => state.auth);
  const queryClient = useQueryClient();
  const { isRunning, startSync } = useSyncRun();
  const onboarding = variant === "onboarding";
  const [showAll, setShowAll] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [dismissedPartial, setDismissedPartial] = useState<string[]>(() =>
    readDismissedPartial(user?.id)
  );

  useEffect(() => {
    setDismissedPartial(readDismissedPartial(user?.id));
  }, [user?.id]);

  const dismissPartial = (providerId: string) => {
    if (!user) return;
    setDismissedPartial((prev) => {
      if (prev.includes(providerId)) return prev;
      const next = [...prev, providerId];
      try {
        localStorage.setItem(
          dismissedPartialKey(user.id),
          JSON.stringify(next)
        );
      } catch {
        // Sem localStorage disponível: ignora só nesta sessão.
      }
      return next;
    });
  };

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["integrations", user?.id],
    queryFn: () => listIntegrations(user!.id),
    enabled: !!user,
    refetchOnWindowFocus: false,
  });

  const { data: globalSettings, isLoading: globalLoading } = useQuery({
    queryKey: ["global-sync-settings", user?.id],
    queryFn: () => getGlobalSyncSettings(user!.id),
    enabled: !!user && !onboarding,
    refetchOnWindowFocus: false,
  });

  const [selected, setSelected] = useState<string | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [suwayomiOpen, setSuwayomiOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [globalEnabled, setGlobalEnabled] = useState(false);
  const [globalUpdatesPerDay, setGlobalUpdatesPerDay] = useState("4");
  const [globalStartTime, setGlobalStartTime] = useState("00:00");
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [username, setUsername] = useState("");
  const [clientId, setClientId] = useState("");
  const [token, setToken] = useState("");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [savingStatuses, setSavingStatuses] = useState(false);
  const [device, setDevice] = useState<OAuthStartResponse | null>(null);
  const [statuses, setStatuses] = useState<SyncStatusOption[]>([]);

  const { data: suwayomiConfig, isLoading: suwayomiLoading } = useQuery({
    queryKey: ["suwayomi", "config", user?.id],
    queryFn: () => suwayomiApi.getConfig(user!.id),
    enabled: !!user,
    refetchOnWindowFocus: false,
  });

  const current = useMemo(
    () => data?.find((item) => item.id === selected) ?? null,
    [data, selected]
  );

  const statusesQuery = useQuery({
    queryKey: ["integration-statuses", user?.id, selected],
    queryFn: () => listIntegrationStatuses(selected!, user!.id),
    enabled:
      !!user &&
      !!selected &&
      !onboarding &&
      current?.statusMapping !== false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!current) return;
    setEnabled(onboarding && !current.connected ? true : current.enabled);
    setUsername(current.username ?? "");
    setClientId(current.clientId ?? "");
    setToken("");
    setDevice(null);
    setConnectionError(null);
  }, [current?.id, onboarding]);

  useEffect(() => {
    if (statusesQuery.data?.statuses) {
      setStatuses(statusesQuery.data.statuses);
    }
  }, [statusesQuery.data]);

  useEffect(() => {
    if (!device || !selected || !user) return;
    const expiresAt =
      device.expiresIn > 0 ? Date.now() + device.expiresIn * 1000 : null;
    const interval = window.setInterval(async () => {
      if (expiresAt !== null && Date.now() > expiresAt) {
        window.clearInterval(interval);
        setDevice(null);
        toast.error(t("oauth.expired"));
        return;
      }
      try {
        const result = await pollIntegrationOAuth(selected, user.id);
        if (result.status === "connected") {
          window.clearInterval(interval);
          setDevice(null);
          toast.success(t("oauth.connected"));
          await queryClient.invalidateQueries({ queryKey: ["integrations"] });
          await queryClient.invalidateQueries({ queryKey: ["integration-statuses"] });
          if (onboarding) setSelected(null);
        } else if (result.status === "denied") {
          window.clearInterval(interval);
          setDevice(null);
          toast.error(result.error || t("oauth.denied"));
        } else if (result.status === "expired" || result.status === "error") {
          window.clearInterval(interval);
          setDevice(null);
          toast.error(result.error || t("oauth.expired"));
          await queryClient.invalidateQueries({ queryKey: ["integrations"] });
          await queryClient.invalidateQueries({ queryKey: ["integration-statuses"] });
        }
        // `pending` e `slow_down` continuam; o deadline acima encerra o fluxo.
      } catch (error) {
        window.clearInterval(interval);
        setDevice(null);
        toast.error(error instanceof Error ? error.message : t("errors.oauth"));
      }
    }, Math.max(device.interval || 5, 2) * 1000);
    return () => window.clearInterval(interval);
  }, [device, selected, user, queryClient, t, onboarding]);

  const actionLabel = (action: SyncAction) =>
    t(`actions.${action}`, { defaultValue: action });

  useEffect(() => {
    if (!globalSettings) return;
    setGlobalEnabled(globalSettings.enabled);
    setGlobalUpdatesPerDay(String(globalSettings.updatesPerDay ?? 4));
    setGlobalStartTime(globalSettings.startTime ?? "00:00");
  }, [globalSettings]);

  const globalSlots = useMemo(() => {
    const [hour, minute] = globalStartTime.split(":").map(Number);
    const perDay = Number(globalUpdatesPerDay) || 4;
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return [];
    const step = (24 * 60) / perDay;
    return Array.from({ length: perDay }, (_, index) => {
      const total =
        Math.round(hour * 60 + minute + index * step) % (24 * 60);
      return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(
        total % 60
      ).padStart(2, "0")}`;
    });
  }, [globalStartTime, globalUpdatesPerDay]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["integrations"] });
    await queryClient.invalidateQueries({ queryKey: ["integration-statuses"] });
    await queryClient.invalidateQueries({ queryKey: ["global-sync-settings"] });
    await queryClient.invalidateQueries({ queryKey: ["review"] });
    await queryClient.invalidateQueries({ queryKey: ["sync-suggestions"] });
  };

  const open = (provider: SyncProviderInfo) => {
    setSelected(provider.id);
    setStatuses([]);
  };

  const handleSave = async () => {
    if (!user || !selected || !current) return;
    setSaving(true);
    setConnectionError(null);

    try {
      await saveIntegrationConfig(selected, {
        userId: user.id,
        enabled,
        username:
          current.authKind === "username" ? username.trim() || null : undefined,
        clientId: clientId.trim() || undefined,
        token: current.authKind === "token" ? token.trim() || undefined : undefined,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : t("errors.save");
      setConnectionError(message);
      toast.error(message);
      setSaving(false);
      return;
    }

    try {
      await refresh();

      if (current.authKind !== "oauth") {
        setTesting(true);
        const result = await testIntegration(selected, user.id);
        await refresh();

        if (!result.ok) {
          const message = result.error || t("errors.test");
          setConnectionError(message);
          toast.error(message);
          return;
        }

        if (onboarding) {
          toast.success(
            t("onboarding.connected", {
              account:
                result.account ||
                username.trim() ||
                current.account ||
                current.label,
            })
          );
          setSelected(null);
          return;
        }
      }

      toast.success(t("saved"));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : onboarding
            ? t("errors.test")
            : t("errors.save");
      setConnectionError(message);
      toast.error(message);
    } finally {
      setSaving(false);
      setTesting(false);
    }
  };

  const handleTest = async () => {
    if (!user || !selected) return;
    setTesting(true);
    try {
      const result = await testIntegration(selected, user.id);
      if (result.ok) {
        toast.success(t("testOk", { account: result.account || "" }));
      } else {
        toast.error(result.error || t("errors.test"));
      }
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.test"));
      await refresh();
    } finally {
      setTesting(false);
    }
  };

  const handleSync = () => {
    if (!selected) return;
    void startSync(selected);
  };

  const handleSaveGlobal = async () => {
    if (!user) return;
    setSavingGlobal(true);
    try {
      await saveGlobalSyncSettings({
        userId: user.id,
        enabled: globalEnabled,
        updatesPerDay: Number(globalUpdatesPerDay) || 4,
        startTime: globalStartTime || "00:00",
      });
      await refresh();
      toast.success(t("global.saved"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.save"));
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleSyncAll = () => {
    void startSync("all");
  };

  const handleOAuth = async () => {
    if (!user || !selected) return;
    try {
      const result = await startIntegrationOAuth(selected, user.id);
      setDevice(result);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.oauth"));
    }
  };

  const handleSaveStatuses = async () => {
    if (!user || !selected) return;
    setSavingStatuses(true);
    try {
      await saveIntegrationStatuses(
        selected,
        user.id,
        statuses.map((item) => ({
          sourceStatus: item.sourceStatus,
          sourceLabel: item.sourceLabel,
          action: item.action,
        }))
      );
      toast.success(t("saved"));
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.save"));
    } finally {
      setSavingStatuses(false);
    }
  };

  const handleDisconnect = async () => {
    if (!user || !selected) return;
    try {
      await deleteIntegration(selected, user.id);
      setSelected(null);
      setConfirmDisconnect(false);
      toast.success(t("disconnected"));
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("errors.delete"));
    }
  };

  const includedCount = useMemo(() => {
    const generic = (data ?? []).filter(
      (provider) =>
        provider.connected && !provider.needsReauth && provider.enabled
    ).length;
    const suwayomi =
      suwayomiConfig?.configured && suwayomiConfig.enabled ? 1 : 0;
    return generic + suwayomi;
  }, [data, suwayomiConfig]);

  useEffect(() => {
    onSyncableCountChange?.(includedCount);
  }, [includedCount, onSyncableCountChange]);

  const hasTypeFilter = Boolean(
    visibleTypes && Object.values(visibleTypes).some(Boolean)
  );
  const isRelevant = (types: MediaTypeEnum[]) =>
    !hasTypeFilter || types.some((type) => visibleTypes?.[type]);

  const providers = data ?? [];
  const visibleProviders =
    onboarding && !showAll
      ? providers.filter(
        (provider) =>
          provider.connected || isRelevant(provider.mediaTypes ?? [])
      )
      : providers;

  const suwayomiConfigured = Boolean(suwayomiConfig?.configured);
  const showSuwayomi =
    !onboarding ||
    showAll ||
    suwayomiConfigured ||
    isRelevant([MediaTypeEnum.MANGA]);
  const hiddenCount =
    providers.length -
    visibleProviders.length +
    (showSuwayomi ? 0 : 1);

  const summary = current?.lastSyncSummary as Record<string, unknown> | null | undefined;
  const summaryNumber = (key: string) => Number(summary?.[key] ?? 0);
  const canSave = !current
    ? false
    : current.authKind === "oauth"
      ? true
      : current.authKind === "username"
        ? username.trim().length > 0
        : current.connected || token.trim().length > 0;

  const configured: ProviderView[] = [];
  const pending: ProviderView[] = [];
  const suwayomiLastSync = formatDateTime(suwayomiConfig?.lastSyncAt);

  const suwayomiMeta = suwayomiConfigured ? (
    <>
      <span>
        {suwayomiLoading
          ? t("neverSynced")
          : suwayomiLastSync
            ? t("lastSync", { date: suwayomiLastSync })
            : t("neverSynced")}
      </span>
      <span
        className={cn(
          suwayomiConfig?.enabled
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-muted-foreground"
        )}
      >
        {t(suwayomiConfig?.enabled ? "included" : "excluded")}
      </span>
    </>
  ) : undefined;

  if (showSuwayomi) {
    (suwayomiConfigured ? configured : pending).push({
      key: "suwayomi",
      label: t("title", { ns: "suwayomi" }),
      mediaTypes: [MediaTypeEnum.MANGA],
      subtitle: suwayomiConfigured ? suwayomiConfig?.baseUrl ?? "" : undefined,
      connected: suwayomiConfigured,
      statusLabel: suwayomiConfigured ? t("connected") : t("connect"),
      onClick: () => setSuwayomiOpen(true),
      meta: suwayomiMeta,
    });
  }

  visibleProviders.forEach((provider) => {
    const last = formatDateTime(provider.lastSyncAt);
    const notes: ReactNode[] = [];
    const connected = provider.connected && !provider.needsReauth;

    if (provider.needsReauth) {
      notes.push(
        <p key="reauth" className="text-destructive">
          {t("needsReauth")}
        </p>
      );
    }

    if (connected && !provider.baselineCompletedAt) {
      notes.push(
        <p key="baseline" className="text-primary">
          {t("initialSync.badge")}
        </p>
      );
    }

    if (
      !onboarding &&
      provider.syncPartial &&
      !dismissedPartial.includes(provider.id)
    ) {
      notes.push(
        <p key="partial" className="text-muted-foreground">
          {t("partialSync.badge")}
        </p>
      );
    }

    if (!onboarding && provider.pendingReview > 0) {
      notes.push(
        <p key="review" className="text-amber-600 dark:text-amber-400">
          {t("summary.pendingReview", { count: provider.pendingReview })}
        </p>
      );
    }

    const meta = connected ? (
      <>
        <span>{last ? t("lastSync", { date: last }) : t("neverSynced")}</span>
        <span
          className={cn(
            provider.enabled
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground"
          )}
        >
          {t(provider.enabled ? "included" : "excluded")}
        </span>
      </>
    ) : undefined;

    (connected ? configured : pending).push({
      key: provider.id,
      label: t(`providers.${provider.id}.label`, {
        defaultValue: provider.label,
      }),
      mediaTypes: provider.mediaTypes ?? [],
      subtitle: provider.connected
        ? provider.account ||
          t(`providers.${provider.id}.connected`, {
            defaultValue: t("connected"),
          })
        : undefined,
      connected,
      statusLabel: connected ? t("connected") : t("connect"),
      onClick: () => open(provider),
      meta,
      notes: notes.length > 0 ? notes : undefined,
    });
  });

  return (
    <div className="space-y-4">
      {!onboarding && (globalLoading ? (
        <SkeletonGroup className="border-y border-border py-4">
          <div className="space-y-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full max-w-[62ch]" />
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-3">
            <Skeleton className="h-8 w-32 rounded-control" />
            <Skeleton className="h-8 w-40 rounded-control" />
            <Skeleton className="h-8 w-24 rounded-control" />
          </div>

          <div className="mt-3 flex flex-wrap gap-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-36" />
          </div>
        </SkeletonGroup>
      ) : (
        <div className="border-y border-border py-4">
          <div>
            <p className="text-step-1 font-medium">{t("global.title")}</p>
            <p className="mt-0.5 max-w-[62ch] text-step-1 text-muted-foreground">
              {t("global.description")}
            </p>
            {!globalEnabled && (
              <p className="mt-1 text-step-1 text-muted-foreground">
                {t("global.offHint")}
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-3">
            <label
              htmlFor="global-sync-enabled"
              className="flex min-h-8 cursor-pointer items-center gap-2"
            >
              <Switch
                id="global-sync-enabled"
                checked={globalEnabled}
                onCheckedChange={setGlobalEnabled}
              />
              <span className="text-step-1">{t("global.enabled")}</span>
            </label>

            {globalEnabled && (
              <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
                <div className="space-y-1">
                  <label
                    className="text-step-1"
                    htmlFor="global-sync-start"
                  >
                    {t("global.startTime")}
                  </label>
                  <BaseInput
                    id="global-sync-start"
                    name="global-sync-start"
                    type="time"
                    step={60}
                    value={globalStartTime}
                    onChange={(event) => setGlobalStartTime(event.target.value)}
                    className="h-8 w-32 appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    className="text-step-1"
                    htmlFor="global-sync-frequency"
                  >
                    {t("global.frequency")}
                  </label>
                  <SelectBase
                    value={globalUpdatesPerDay}
                    onValueChange={setGlobalUpdatesPerDay}
                  >
                    <SelectTrigger
                      id="global-sync-frequency"
                      size="sm"
                      className="w-44"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 6, 8, 12, 24].map((value) => (
                        <SelectItem key={value} value={String(value)}>
                          {t("frequencyValue", { count: value })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </SelectBase>
                </div>
              </div>
            )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleSaveGlobal}
              disabled={savingGlobal}
            >
              {savingGlobal ? <Loader2 className="animate-spin" /> : <Check />}
              {t("global.save")}
            </Button>

            {includedCount > 0 && (
              <Button type="button" size="sm" onClick={handleSyncAll}>
                {isRunning ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <RefreshCw />
                )}
                {isRunning
                  ? t("syncRun.viewProgress")
                  : t("global.syncAll", { count: includedCount })}
              </Button>
            )}
          </div>

          {includedCount === 0 && (
            <p className="mt-2 text-step-1 text-muted-foreground">
              {t("global.syncAllDisabled")}
            </p>
          )}

          <div className="mt-3 space-y-0.5 text-step-0 text-muted-foreground">
            {globalEnabled && (
              <>
                <p className="text-step-1">{t("global.startTimeHint")}</p>
                {globalSlots.length > 0 && (
                  <p className="text-step-1">
                    {t("global.schedulePreview", {
                      slots: globalSlots.join(" · "),
                    })}
                  </p>
                )}
              </>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                {t("global.lastSync")}:{" "}
                {formatDateTime(globalSettings?.lastSyncAt) ?? t("neverSynced")}
              </span>
              {globalSettings?.enabled && (
                <span>
                  {t("global.nextSync")}:{" "}
                  {formatDateTime(globalSettings?.nextSyncAt) ?? t("neverSynced")}
                </span>
              )}
              {globalSettings?.lastSyncStatus && (
                <span>
                  {t(`status.${globalSettings.lastSyncStatus}`, {
                    defaultValue: globalSettings.lastSyncStatus,
                  })}
                </span>
              )}
              <span>{t("global.included", { count: includedCount })}</span>
            </div>
          </div>
        </div>
      ))}

      {isLoading ? (
        <SkeletonGroup className="space-y-6">
          {[0, 1].map((group) => (
            <div key={group} className="space-y-1">
              <Skeleton className="h-4 w-36" />

              <div className="divide-y divide-border">
                {[0, 1].map((row) => (
                  <div
                    key={row}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Skeleton className="h-4 w-32 max-w-full" />
                        <Skeleton className="h-5 w-12 rounded-full" />
                      </div>
                      <Skeleton className="h-3 w-56 max-w-full" />
                      <Skeleton className="h-3 w-40 max-w-full" />
                    </div>

                    <Skeleton className="h-8 w-24 rounded-control" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </SkeletonGroup>
      ) : isError ? (
        <div className="space-y-3 rounded-control border border-dashed border-border p-4">
          <p className="text-step-1 font-medium">
            {t("errorLoading", { ns: "common" })}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void refetch()}
          >
            {t("retry", { ns: "common" })}
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {(configured.length > 0 || !onboarding) && (
            <section className="space-y-1">
              <GroupHeading
                title={t(
                  onboarding ? "onboarding.groups.connected" : "groups.configured"
                )}
                count={configured.length}
              />

              {configured.length > 0 ? (
                <div className="divide-y divide-border">
                  {configured.map(({ key, ...provider }) => (
                    <ProviderRow key={key} {...provider} />
                  ))}
                </div>
              ) : (
                <p className="pt-1 text-step-0 text-muted-foreground">
                  {t("groups.noneConfigured")}
                </p>
              )}
            </section>
          )}

          {(configured.length > 0 || pending.length > 0) && (
            <section className="space-y-1">
              <GroupHeading
                title={t(
                  onboarding ? "onboarding.groups.available" : "groups.pending"
                )}
                count={pending.length}
              />

              {pending.length > 0 ? (
                <div className="divide-y divide-border">
                  {pending.map(({ key, ...provider }) => (
                    <ProviderRow key={key} {...provider} />
                  ))}
                </div>
              ) : (
                <p className="pt-1 text-step-0 text-muted-foreground">
                  {t("groups.allConfigured")}
                </p>
              )}
            </section>
          )}

          {onboarding &&
            configured.length === 0 &&
            pending.length === 0 && (
            <p className="text-step-1 text-muted-foreground">
              {t("onboarding.empty")}
            </p>
          )}

          {onboarding && hasTypeFilter && hiddenCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <p className="text-step-0 text-muted-foreground">
                {t("onboarding.filteredHint", { count: hiddenCount })}
              </p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowAll(true)}
              >
                {t("onboarding.showAll")}
              </Button>
            </div>
          )}

          {onboarding && hasTypeFilter && showAll && (
            <div className="flex justify-end border-t border-border pt-3">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowAll(false)}
              >
                {t("onboarding.showRecommended")}
              </Button>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={selected !== null}
        onOpenChange={(next) => {
          if (!next) {
            setSelected(null);
            setDevice(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] w-[95%] max-w-2xl overflow-y-auto">
          {current && (
            <>
              <DialogHeader>
                <DialogTitle className="text-step-4">
                  {t(current.connected ? "manageTitle" : "connectTitle", {
                    provider: t(`providers.${current.id}.label`, {
                      defaultValue: current.label,
                    }),
                  })}
                </DialogTitle>
                <DialogDescription>
                  {t(`providers.${current.id}.description`, {
                    defaultValue: t("description"),
                  })}
                </DialogDescription>
                {(current.mediaTypes ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {current.mediaTypes.map((type) => (
                      <TypeMark key={type} type={type} />
                    ))}
                  </div>
                )}
              </DialogHeader>

              <div className="space-y-4">
                <h3 className="text-step-1 font-medium">{t("connection")}</h3>

                {onboarding && (
                  <p className="text-step-1 text-muted-foreground">
                    {t("onboarding.connectionHint")}
                  </p>
                )}

                {connectionError && (
                  <p role="alert" className="text-step-1 text-destructive">
                    {connectionError}
                  </p>
                )}

                {current.authKind === "username" && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <label className="text-step-1" htmlFor="sync-username">
                        {t("username")}
                      </label>
                      <ProviderFieldHelp
                        provider={current.id}
                        field="username"
                      />
                    </div>
                    <Input
                      id="sync-username"
                      name="sync-username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      autoComplete="off"
                      aria-describedby={
                        !username.trim() ? "sync-username-hint" : undefined
                      }
                    />
                    {!username.trim() && (
                      <p
                        id="sync-username-hint"
                        className="text-step-1 text-muted-foreground"
                      >
                        {t("usernameRequired")}
                      </p>
                    )}
                  </div>
                )}

                {current.id === "mal" && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <label className="text-step-1" htmlFor="sync-client-id">
                        {t("clientId")}
                      </label>
                      <ProviderFieldHelp
                        provider={current.id}
                        field="clientId"
                      />
                    </div>
                    <Input
                      id="sync-client-id"
                      name="sync-client-id"
                      value={clientId}
                      onChange={(event) => setClientId(event.target.value)}
                      placeholder={t("clientIdPlaceholder")}
                      autoComplete="off"
                    />
                    <p className="text-step-0 text-muted-foreground">
                      {t("clientIdHint")}
                    </p>
                  </div>
                )}

                {current.authKind === "token" && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <label className="text-step-1" htmlFor="sync-token">
                        {t("token")}
                      </label>
                      <ProviderFieldHelp provider={current.id} field="token" />
                    </div>
                    <Input
                      id="sync-token"
                      name="sync-token"
                      type="password"
                      value={token}
                      onChange={(event) => setToken(event.target.value)}
                      placeholder={
                        current.hasToken ? t("tokenKeep") : t("tokenPlaceholder")
                      }
                      autoComplete="off"
                      aria-describedby={
                        !current.connected && !token.trim()
                          ? "sync-token-hint"
                          : undefined
                      }
                    />
                    {!current.connected && !token.trim() && (
                      <p
                        id="sync-token-hint"
                        className="text-step-1 text-muted-foreground"
                      >
                        {t("tokenRequired")}
                      </p>
                    )}
                  </div>
                )}

                {current.authKind === "oauth" && (
                  <div className="space-y-2 rounded-control border border-border p-3">
                    <p className="text-step-1">
                      {current.connected
                        ? t("oauth.connectedAs", {
                          account: current.account || current.label,
                        })
                        : t("oauth.notConnected")}
                    </p>
                    {current.needsReauth && (
                      <p className="text-step-0 text-destructive">
                        {t("needsReauth")}
                      </p>
                    )}
                    <Button type="button" size="sm" onClick={handleOAuth}>
                      <RefreshCw />
                      {current.connected ? t("oauth.reconnect") : t("oauth.connect")}
                    </Button>
                    {device && (
                      <div className="space-y-1 rounded-control bg-muted/50 p-2">
                        <p className="text-step-0 text-muted-foreground">
                          {t("oauth.instructions")}
                        </p>
                        <p className="font-mono text-step-2 font-medium">
                          {device.userCode}
                        </p>
                        {device.verificationUrl && (
                          <a
                            href={device.verificationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-step-1 text-primary underline-offset-4 hover:underline"
                          >
                            {device.verificationUrl}
                            <ExternalLink className="size-3" />
                          </a>
                        )}
                        <p className="text-step-0 text-muted-foreground">
                          {t("oauth.waiting")}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {!onboarding && (
                  <div className="space-y-1">
                    <label className="flex items-center gap-2">
                      <Switch checked={enabled} onCheckedChange={setEnabled} />
                      <span className="text-step-1">{t("includeInGlobal")}</span>
                    </label>
                    <p className="text-step-1 text-muted-foreground">
                      {t("includeInGlobalHint")}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {!(onboarding && current.authKind === "oauth") && (
                    <Button
                      type="button"
                      variant={canSave ? "default" : "outline"}
                      onClick={handleSave}
                      disabled={saving || testing || !canSave}
                    >
                      {saving || testing ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Check />
                      )}
                      {onboarding
                        ? t("onboarding.connect")
                        : t("saveConnection")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTest}
                    disabled={testing || saving || !current.connected}
                  >
                    {testing ? <Loader2 className="animate-spin" /> : <Settings2 />}
                    {t("test")}
                  </Button>
                  {current.connected && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setConfirmDisconnect(true)}
                    >
                      <Unplug />
                      {t("disconnect")}
                    </Button>
                  )}
                </div>

                {!onboarding && (
                  <div className="space-y-2 border-t border-border pt-3">
                    <h3 className="text-step-1 font-medium">{t("libraryActions")}</h3>
                    <p className="text-step-1 text-muted-foreground">
                      {t(current.syncPartial ? "syncVsImportHint" : "syncOnlyHint")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {current.connected && (
                        <Button type="button" variant="outline" onClick={handleSync}>
                          {isRunning ? (
                            <Loader2 className="animate-spin" />
                          ) : (
                            <RefreshCw />
                          )}
                          {isRunning ? t("syncRun.viewProgress") : t("syncNow")}
                        </Button>
                      )}
                      {current.syncPartial && (
                        <Button type="button" variant="outline" asChild>
                          <Link
                            to={`/import?provider=${current.id}${
                              current.username
                                ? `&username=${encodeURIComponent(current.username)}`
                                : ""
                            }`}
                          >
                            <Upload />
                            {t("importLibrary")}
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {!onboarding && current.connected && !current.baselineCompletedAt && (
                  <div className="space-y-1 rounded-control border border-primary/30 bg-primary/5 p-3">
                    <p className="text-step-1 font-medium">
                      {t("initialSync.title")}
                    </p>
                    <p className="text-step-1 text-muted-foreground">
                      {t("initialSync.description")}
                    </p>
                  </div>
                )}

                {!onboarding &&
                  current.syncPartial &&
                  !dismissedPartial.includes(current.id) && (
                  <div className="space-y-2 rounded-control border border-amber-500/30 bg-amber-500/5 p-3">
                    <p className="text-step-1 font-medium">
                      {t("partialSync.title")}
                    </p>
                    <p className="text-step-1 text-muted-foreground">
                      {t(`providers.${current.id}.syncPartial`, {
                        defaultValue: t("partialSync.description"),
                      })}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button type="button" size="sm" variant="outline" asChild>
                        <Link to={`/import?provider=${current.id}`}>
                          <Upload />
                          {t("partialSync.action")}
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => dismissPartial(current.id)}
                      >
                        {t("partialSync.dismiss")}
                      </Button>
                    </div>
                  </div>
                )}

                {!onboarding && current.statusMapping !== false && (
                  <details className="group border-t border-border pt-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-control py-1 text-step-1 font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                      <span>{t("mappings.title")}</span>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-4 text-muted-foreground transition-transform group-open:rotate-90"
                      />
                    </summary>

                    <div className="mt-2 space-y-2">
                      <p className="text-step-1 text-muted-foreground">
                        {t("mappings.description")}
                      </p>

                      {statusesQuery.isLoading ? (
                        <SkeletonGroup className="space-y-1.5">
                          {Array.from({ length: 3 }).map((_, index) => (
                            <div
                              key={index}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border px-2 py-1.5"
                            >
                              <Skeleton className="h-4 w-28 max-w-full" />
                              <Skeleton className="h-8 w-44 rounded-control" />
                            </div>
                          ))}
                        </SkeletonGroup>
                      ) : (
                        <>
                          <div className="space-y-1.5">
                            {statuses.map((status, index) => (
                              <div
                                key={status.sourceStatus}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border px-2 py-1.5"
                              >
                                <span
                                  id={`sync-status-label-${current.id}-${index}`}
                                  className="text-step-1"
                                >
                                  {t(
                                    `providers.${current.id}.statuses.${status.sourceStatus}`,
                                    { defaultValue: status.sourceLabel }
                                  )}
                                </span>
                                <SelectBase
                                  value={status.action}
                                  onValueChange={(value) =>
                                    setStatuses((rows) =>
                                      rows.map((row, rowIndex) =>
                                        rowIndex === index
                                          ? { ...row, action: value as SyncAction }
                                          : row
                                      )
                                    )
                                  }
                                >
                                  <SelectTrigger
                                    size="sm"
                                    className="w-44"
                                    aria-labelledby={`sync-status-label-${current.id}-${index}`}
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {ACTIONS.map((action) => (
                                      <SelectItem key={action} value={action}>
                                        {actionLabel(action)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </SelectBase>
                              </div>
                            ))}
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={handleSaveStatuses}
                            disabled={savingStatuses || statuses.length === 0}
                          >
                            {savingStatuses ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <Check />
                            )}
                            {t("mappings.save")}
                          </Button>
                        </>
                      )}
                    </div>
                  </details>
                )}

                {!onboarding && summary && (
                  <div className="space-y-2 border-t border-border pt-3">
                    <p className="text-step-1 font-medium">{t("summary.title")}</p>
                    <p className={cn("text-step-0", statusTone(current.lastSyncStatus))}>
                      {current.lastSyncStatus
                        ? t(`status.${current.lastSyncStatus}`, {
                          defaultValue: current.lastSyncStatus,
                        })
                        : t("neverSynced")}
                      {current.lastSyncAt
                        ? ` · ${formatDateTime(current.lastSyncAt)}`
                        : ""}
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        ["reviewStaged", "summary.reviewStaged"],
                        ["statusUpdated", "summary.statusUpdated"],
                        ["backlogAdded", "summary.backlogAdded"],
                        ["logsCreated", "summary.logsCreated"],
                        ["pending", "summary.pending"],
                        ["missing", "summary.missing"],
                        ["unmatched", "summary.unmatched"],
                        ["removed", "summary.removed"],
                      ].map(([key, label]) => (
                        <div
                          key={key}
                          className="rounded-control border border-border px-2 py-1.5"
                        >
                          <p className="font-serif text-step-2 tabular-nums">
                            {summaryNumber(key)}
                          </p>
                          <p className="text-step-0 text-muted-foreground">
                            {t(label)}
                          </p>
                        </div>
                      ))}
                    </div>
                    {summaryNumber("missing") > 0 && (
                      <p className="text-step-0 text-muted-foreground">
                        {current.pendingReview > 0
                          ? t("summary.reviewHint")
                          : t("summary.missingHint")}
                      </p>
                    )}
                    {current.pendingReview > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border p-2">
                        <p className="text-step-0">
                          {t("summary.pendingReview", {
                            count: current.pendingReview,
                          })}
                        </p>
                        <Button type="button" size="xs" variant="outline" asChild>
                          <Link to={`/import?tab=auto&provider=${current.id}`}>
                            <Check />
                            {t("summary.review")}
                          </Link>
                        </Button>
                      </div>
                    )}
                    {Array.isArray(summary.errors) && summary.errors.length > 0 && (
                      <p className="text-step-0 text-destructive">
                        {t("summary.errors", { count: summary.errors.length })}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={suwayomiOpen} onOpenChange={setSuwayomiOpen}>
        <DialogContent className="max-h-[90vh] w-[95%] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("title", { ns: "suwayomi" })}</DialogTitle>
            <DialogDescription>
              {onboarding
                ? t("connection.onboardingDescription", { ns: "suwayomi" })
                : t("description", { ns: "suwayomi" })}
            </DialogDescription>
          </DialogHeader>
          <SuwayomiIntegration variant={onboarding ? "onboarding" : "settings"} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDisconnect}
        onOpenChange={setConfirmDisconnect}
        title={t("disconnectConfirmTitle")}
        description={t("disconnectConfirmDescription")}
        confirmLabel={t("disconnect")}
        onConfirm={() => void handleDisconnect()}
      />
    </div>
  );
}
