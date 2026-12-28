import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

export const RouteError = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <div role="alert" className="page py-24">
      <h1 className="section-title">{t("error.title")}</h1>
      <p className="mt-4 mb-8 text-lg text-ink-soft">{t("error.body")}</p>
      <Button
        onClick={() => {
          window.location.reload();
        }}
      >
        {t("error.reload")}
      </Button>
    </div>
  );
};
