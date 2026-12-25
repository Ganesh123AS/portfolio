import { Link } from "react-router";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

export function NotFound(): ReactElement {
  const { t } = useTranslation();
  return (
    <div className="page py-24">
      <h1 className="text-4xl font-bold">{t("notFound.title")}</h1>
      <p className="mt-4 mb-8 text-ink-soft">{t("notFound.body")}</p>
      <Button asChild>
        <Link to="/">{t("notFound.home")}</Link>
      </Button>
    </div>
  );
}
