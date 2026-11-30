import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { AppearanceSection } from "@/components/tw/settings/AppearanceSection";
import IntegrationKeysForm from "@/components/tw/settings/IntegrationKeysForm";
import { LibrarySyncIntegrations } from "@/components/tw/settings/LibrarySyncIntegrations";
import {
  SettingsIndex,
  type SettingsSectionLink,
} from "@/components/tw/settings/SettingsIndex";
import { SettingsSection } from "@/components/tw/settings/SettingsSection";
import { TrackingSection } from "@/components/tw/settings/TrackingSection";
import { useAppSelector } from "@/store/auth/hooks";
import { useAppDispatch } from "@/store/settings/hooks";
import { setBreadcrumbs } from "@/store/settings/slice";

function SettingsPage() {
  const { t } = useTranslation(["common", "librarySync"]);
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [activeSection, setActiveSection] = useState("appearance");

  useEffect(() => {
    dispatch(
      setBreadcrumbs([
        { label: t("branding.sidebarName"), to: "/media/home" },
        { label: t("navigation.settings") },
      ])
    );
  }, [dispatch, t]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${t("settings.title")} · ${t("branding.sidebarName")}`;

    return () => {
      document.title = previousTitle;
    };
  }, [t]);

  const sections: SettingsSectionLink[] = useMemo(
    () => [
      {
        id: "appearance",
        number: "01",
        label: t("settings.index.appearance"),
      },
      {
        id: "tracking",
        number: "02",
        label: t("settings.index.tracking"),
      },
      {
        id: "keys",
        number: "03",
        label: t("settings.index.keys"),
      },
      {
        id: "sync",
        number: "04",
        label: t("settings.index.sync"),
      },
    ],
    [t]
  );

  return (
    <div className="w-full pb-12">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-step-5 font-medium">
          {t("settings.title")}
        </h1>
        <p className="mt-2 max-w-[62ch] text-step-1 text-muted-foreground">
          {t("settings.description")}
        </p>
      </header>

      <div className="mt-6">
        <SettingsIndex
          sections={sections}
          active={activeSection}
          onActiveChange={setActiveSection}
        />

        <div className="mt-8">
          <SettingsSection
            id="appearance"
            number="01"
            total={sections.length}
            title={t("settings.appearance.title")}
            description={t("settings.appearance.description")}
            active={activeSection === "appearance"}
          >
            <AppearanceSection />
          </SettingsSection>

          <SettingsSection
            id="tracking"
            number="02"
            total={sections.length}
            title={t("settings.tracking.title")}
            active={activeSection === "tracking"}
          >
            <TrackingSection />
          </SettingsSection>

          <SettingsSection
            id="keys"
            number="03"
            total={sections.length}
            title={t("settings.keys.title")}
            description={t("settings.keys.description")}
            active={activeSection === "keys"}
          >
            <IntegrationKeysForm variant="register" />
          </SettingsSection>

          <SettingsSection
            id="sync"
            number="04"
            total={sections.length}
            title={t("title", { ns: "librarySync" })}
            description={t("description", { ns: "librarySync" })}
            active={activeSection === "sync"}
          >
            <LibrarySyncIntegrations />
          </SettingsSection>
        </div>

        <footer className="mt-2 border-t border-border pt-6">
          <div className="flex flex-col gap-2 text-step-0 text-muted-foreground sm:flex-row sm:items-baseline sm:justify-between">
            <p className="max-w-[62ch]">
              {t("settings.footer.browser")} {t("settings.footer.account")}
            </p>

            {user && (
              <p className="shrink-0">
                {t("settings.loggedInAs")}{" "}
                <span className="font-medium text-foreground">
                  {user.username}
                </span>
              </p>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

export default SettingsPage;
