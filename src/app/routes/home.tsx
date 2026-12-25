import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

export default function Home(): ReactElement {
  const { t } = useTranslation();
  return (
    <div className="page py-24">
      <h1 className="text-5xl font-bold">{t("siteName")}</h1>
    </div>
  );
}
