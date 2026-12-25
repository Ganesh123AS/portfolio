import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

interface ModelCredit {
  readonly title: string;
  readonly author: string;
  readonly href: string;
}

const credits: readonly ModelCredit[] = [
  {
    title: "Gaming Desktop PC",
    author: "Yolala1232",
    href: "https://sketchfab.com/3d-models/gaming-desktop-pc-d1d8282c9916438091f11aeb28787b66",
  },
  {
    title: "Stylized planet",
    author: "cmzw",
    href: "https://sketchfab.com/3d-models/stylized-planet-789725db86f547fc9163b00f302c3e70",
  },
];

const licence = "https://creativecommons.org/licenses/by/4.0/";
const source = "https://github.com/Ganesh123AS/portfolio";
const linkStyle = "underline underline-offset-4 hover:text-engrave";

export function SiteFooter(): ReactElement {
  const { t } = useTranslation();
  return (
    <footer className="border-t">
      <div className="page flex flex-wrap justify-between gap-x-10 gap-y-4 py-8 text-ink-soft">
        <p>
          {t("siteName")}, {t("footer.place")}
        </p>
        <p>
          {t("footer.models")}:{" "}
          {credits.map((credit) => (
            <span key={credit.href}>
              <a href={credit.href} className={linkStyle}>
                {t("footer.modelCredit", { title: credit.title, author: credit.author })}
              </a>
              ,{" "}
            </span>
          ))}
          <a href={licence} className={linkStyle}>
            CC BY 4.0
          </a>
        </p>
        <p>
          <a href={source} className={linkStyle}>
            {t("footer.source")}
          </a>
        </p>
      </div>
    </footer>
  );
}
