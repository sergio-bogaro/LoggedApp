import { Loader2, Sparkles } from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import LanguageSwitcher from "@/components/LanguageSwitcher";
import RatingSwitcher from "@/components/RatingSwitcher";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { EntryCard } from "@/components/tw/generic/EntryCard";
import { OnboardingProgress } from "@/components/tw/onboarding/OnboardingProgress";
import { OnboardingSyncStep } from "@/components/tw/onboarding/OnboardingSyncStep";
import IntegrationKeysForm from "@/components/tw/settings/IntegrationKeysForm";
import MediaTrackToggles from "@/components/tw/settings/MediaTrackToggles";
import { trackableMediaTypes } from "@/components/tw/settings/trackableMedia";
import { SyncRunProvider } from "@/components/tw/sync/SyncRunProvider";
import { Button } from "@/components/ui/button";
import { authApi } from "@/querries/auth/auth";
import { startSyncRun } from "@/querries/librarySync";
import { useAppDispatch, useAppSelector } from "@/store/auth/hooks";
import { setUser } from "@/store/auth/slice";
import type { User } from "@/types/auth";
import { MediaTypeEnum } from "@/types/media";
import {
  getTrackFlags,
  trackFlagByType,
  type MediaTrackValues,
} from "@/utils/mediaTrack";

const TOTAL_STEPS = 5;

type StepHeaderProps = {
  title: string;
  description?: string;
  optional?: string;
  headingRef?: RefObject<HTMLHeadingElement | null>;
};

function StepHeader({
  title,
  description,
  optional,
  headingRef,
}: StepHeaderProps) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-baseline gap-2">
        <h2
          id="onboarding-step-title"
          ref={headingRef}
          tabIndex={-1}
          className="text-step-2 font-medium outline-none"
        >
          {title}
        </h2>
        {optional && (
          <span className="rounded-full border border-border px-2 py-0.5 text-step-0 text-muted-foreground">
            {optional}
          </span>
        )}
      </div>
      {description && (
        <p className="text-step-1 text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

function OnboardingPage() {
  const { t } = useTranslation(["common", "onboarding"]);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [step, setStep] = useState(1);
  const [values, setValues] = useState<MediaTrackValues>(() =>
    getTrackFlags(user)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [syncableCount, setSyncableCount] = useState(0);
  const [syncOnFinish, setSyncOnFinish] = useState(true);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const features = t("features", {
    ns: "onboarding",
    returnObjects: true,
  }) as string[];
  const featureList = Array.isArray(features) ? features : [];
  const stepLabels = [
    t("step1Label", { ns: "onboarding" }),
    t("step2Label", { ns: "onboarding" }),
    t("step3Label", { ns: "onboarding" }),
    t("step4Label", { ns: "onboarding" }),
    t("step5Label", { ns: "onboarding" }),
  ];
  const trackedCount = trackableMediaTypes.filter(
    ({ type }) => values[type]
  ).length;

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const handleNext = () => {
    if (step === 4 && trackedCount === 0) {
      setValidationError(t("validationAtLeastOne", { ns: "onboarding" }));
      return;
    }

    setValidationError(null);
    setSaveError(null);
    setStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
  };

  const handleBack = () => {
    setValidationError(null);
    setSaveError(null);
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSkipKeys = () => {
    setValidationError(null);
    setSaveError(null);
    setStep(4);
  };

  const handleFinish = async () => {
    if (!user) return;

    if (trackedCount === 0) {
      setValidationError(t("validationAtLeastOne", { ns: "onboarding" }));
      setStep(4);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const payload = {} as Partial<User>;
      for (const type of Object.values(MediaTypeEnum)) {
        payload[trackFlagByType[type]] = values[type];
      }

      const updated = await authApi.updateUser(user.id, payload);
      dispatch(setUser(updated));

      let syncStarted = false;
      let syncFailed = false;
      if (syncOnFinish && syncableCount > 0) {
        try {
          await startSyncRun(user.id, "all");
          syncStarted = true;
        } catch {
          syncFailed = true;
          toast.error(t("syncStartError", { ns: "onboarding" }));
        }
      }

      if (!syncFailed) {
        toast.success(
          t(syncStarted ? "syncStarted" : "saved", { ns: "onboarding" })
        );
      }
      navigate("/media/home");
    } catch (error) {
      setSaveError(t("saveError", { ns: "onboarding" }));
      toast.error(
        error instanceof Error
          ? error.message
          : t("saveError", { ns: "onboarding" })
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SyncRunProvider>
      <EntryCard
        title={t("title", {
          ns: "onboarding",
          appName: t("branding.sidebarName", { ns: "common" }),
        })}
        subtitle={t("subtitle", { ns: "onboarding" })}
        icon={
          <div className="flex size-10 items-center justify-center rounded-control bg-primary text-primary-foreground">
            <Sparkles className="size-5" aria-hidden="true" />
          </div>
        }
        align="start"
        className="max-w-2xl"
      >
        <OnboardingProgress
          step={step}
          total={TOTAL_STEPS}
          labels={stepLabels}
        />

        <section aria-labelledby="onboarding-step-title" className="space-y-4">
          {step === 1 ? (
            <>
              <StepHeader
                title={t("step1Title", { ns: "onboarding" })}
                description={t("step1Description", { ns: "onboarding" })}
                headingRef={headingRef}
              />
              <ul className="space-y-2">
                {featureList.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-step-1 text-muted-foreground"
                  >
                    <Sparkles
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : step === 2 ? (
            <>
              <StepHeader
                title={t("step2Title", { ns: "onboarding" })}
                description={t("step2Description", { ns: "onboarding" })}
                headingRef={headingRef}
              />
              <div className="space-y-4 rounded-control border border-border p-4">
                <LanguageSwitcher />
                <ThemeSwitcher />
                <RatingSwitcher />
              </div>
            </>
          ) : step === 3 ? (
            <>
              <StepHeader
                title={t("step3Title", { ns: "onboarding" })}
                description={t("step3Description", { ns: "onboarding" })}
                optional={t("optional", { ns: "onboarding" })}
                headingRef={headingRef}
              />
              <IntegrationKeysForm variant="register" />
              <p className="text-step-0 text-muted-foreground">
                {t("keysHint", { ns: "onboarding" })}
              </p>
            </>
          ) : step === 4 ? (
            <>
              <StepHeader
                title={t("step4Title", { ns: "onboarding" })}
                description={t("step4Description", { ns: "onboarding" })}
                headingRef={headingRef}
              />

              <p className="text-step-1 text-muted-foreground">
                {t("trackedCount", {
                  ns: "onboarding",
                  tracked: trackedCount,
                  total: trackableMediaTypes.length,
                })}
              </p>

              <MediaTrackToggles
                values={values}
                onChange={(type, value) => {
                  setValidationError(null);
                  setValues((prev) => ({ ...prev, [type]: value }));
                }}
              />

              {validationError && (
                <p role="alert" className="text-step-1 text-destructive">
                  {validationError}
                </p>
              )}
            </>
          ) : (
            <>
              <StepHeader
                title={t("step5Title", { ns: "onboarding" })}
                description={t("step5Description", { ns: "onboarding" })}
                optional={t("optional", { ns: "onboarding" })}
                headingRef={headingRef}
              />
              <OnboardingSyncStep
                visibleTypes={values}
                syncableCount={syncableCount}
                onSyncableCountChange={setSyncableCount}
                syncOnFinish={syncOnFinish}
                onSyncOnFinishChange={setSyncOnFinish}
              />
            </>
          )}
        </section>

        {saveError && (
          <p role="alert" className="text-step-1 text-destructive">
            {saveError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {step > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={isSaving}
            >
              {t("back", { ns: "onboarding" })}
            </Button>
          )}

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {step === 3 && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleSkipKeys}
                disabled={isSaving}
              >
                {t("skipStep", { ns: "onboarding" })}
              </Button>
            )}

            {step < TOTAL_STEPS ? (
              <Button type="button" onClick={handleNext}>
                {t("next", { ns: "onboarding" })}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => void handleFinish()}
                disabled={isSaving}
                aria-busy={isSaving}
              >
                {isSaving && <Loader2 className="animate-spin" />}
                {t("finish", { ns: "onboarding" })}
              </Button>
            )}
          </div>
        </div>
      </EntryCard>
    </SyncRunProvider>
  );
}

export default OnboardingPage;
