import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, useRouteError } from "react-router";

import { Button } from "@/shared/ui/button";

import { NotFound } from "./not-found";

export function RouteError(): ReactElement {
  const { t } = useTranslation();
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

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
}
