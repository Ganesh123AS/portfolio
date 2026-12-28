import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

export interface MainSiteNoticeProps {
  readonly href: string;
}

export const MainSiteNotice = ({ href }: MainSiteNoticeProps): ReactElement => {
  const { t } = useTranslation();
  return (
    <aside aria-label={t("mainSite.label")} className="border-b bg-surface">
      <div className="page flex flex-wrap items-center justify-center gap-x-5 gap-y-2 py-3">
        <p className="font-medium">{t("mainSite.text", { address: new URL(href).host })}</p>
        <Button asChild>
          <a href={href}>
            {t("mainSite.open")}
            <ArrowRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </aside>
  );
};
