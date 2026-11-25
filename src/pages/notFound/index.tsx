import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { EntryCard } from "@/components/tw/generic/EntryCard";
import { Button } from "@/components/ui/button";

function NotFoundPage() {
  const { t } = useTranslation("common");

  return (
    <EntryCard
      title={t("notFound.title")}
      subtitle={t("notFound.description")}
      footer={
        <Button asChild className="w-full">
          <Link to="/">{t("notFound.backHome")}</Link>
        </Button>
      }
    >
      <p className="font-serif text-step-7 text-muted-foreground">404</p>
    </EntryCard>
  );
}

export default NotFoundPage;
