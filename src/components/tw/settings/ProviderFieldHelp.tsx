import { useTranslation } from "react-i18next";

import { FieldHelp } from "./FieldHelp";

type ProviderFieldHelpProps = {
  provider: string;
  field: "username" | "token" | "clientId";
};

export function ProviderFieldHelp({
  provider,
  field,
}: ProviderFieldHelpProps) {
  const { t } = useTranslation("librarySync");
  const prefix = `providers.${provider}.help.${field}`;
  const steps = t(`${prefix}.steps`, { returnObjects: true });
  const stepList = Array.isArray(steps) ? (steps as string[]) : [];

  if (stepList.length === 0) return null;

  const linkLabel = t(`${prefix}.linkLabel`, { defaultValue: "" });
  const linkUrl = t(`${prefix}.linkUrl`, { defaultValue: "" });

  return (
    <FieldHelp
      title={t(`${prefix}.title`)}
      steps={stepList}
      linkLabel={linkLabel || undefined}
      linkUrl={linkUrl || undefined}
    />
  );
}
