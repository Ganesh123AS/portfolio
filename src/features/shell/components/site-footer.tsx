import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { cvFile, email, github, linkedin } from "@/core/profile";
import { Button } from "@/shared/ui/button";

const contacts = [
  { name: "email", href: `mailto:${email}` },
  { name: "github", href: github },
  { name: "linkedin", href: linkedin },
  { name: "cv", href: cvFile },
] as const;

const source = "https://github.com/Ganesh123AS/portfolio";
const linkStyle = "underline underline-offset-4 hover:text-engrave";

export const SiteFooter = (): ReactElement => {
  const { t } = useTranslation();
  return (
    <footer className="relative isolate mt-10 overflow-hidden pt-28 [clip-path:polygon(0_5rem,100%_0,100%_100%,0_100%)] bg-surface">
      <p
        aria-hidden="true"
        className="hero-title absolute inset-x-0 bottom-2 -z-10 text-center whitespace-nowrap text-line/50"
      >
        {t("siteName")}
      </p>
      <ul className="page flex flex-wrap gap-3">
        {contacts.map(({ name, href }) => (
          <li key={name}>
            <Button asChild variant="outline" size="lg">
              <a href={href} download={name === "cv" ? "" : undefined}>
                {t(`menu.${name}`)}
              </a>
            </Button>
          </li>
        ))}
      </ul>
      <div className="page flex flex-wrap justify-between gap-x-10 gap-y-4 pt-10 pb-32 text-ink-soft md:pb-44">
        <p>
          {t("siteName")}, {t("footer.place")}
        </p>
        <p>
          <a href={source} className={linkStyle}>
            {t("footer.source")}
          </a>
        </p>
      </div>
    </footer>
  );
};
