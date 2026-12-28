import { Download } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { ModelFrame } from "@/shared/three";
import { Button } from "@/shared/ui/button";
import { Section } from "@/shared/ui/section";

import { ContactForm } from "./contact-form";

export const Contact = ({ id, content }: SectionProps<"contact">): ReactElement => {
  const { t } = useTranslation("home");
  const links = [
    { label: t("contact.direct"), text: content.email, href: `mailto:${content.email}` },
    {
      label: t("contact.github"),
      text: content.github.replace("https://", ""),
      href: content.github,
    },
  ] as const;

  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <div className="mt-10 grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <ContactForm fallbackEmail={content.email} />
        <div>
          <ModelFrame
            model="earth"
            label={t("contact.earth")}
            className="mx-auto w-full max-w-sm lg:max-w-md"
          />
          <dl className="mx-auto mt-4 grid w-fit grid-cols-[auto_1fr] items-center gap-x-5">
            {links.map((link) => (
              <div key={link.href} className="contents">
                <dt className="text-ink-soft">{link.label}</dt>
                <dd>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center font-semibold break-all text-engrave underline underline-offset-4"
                  >
                    {link.text}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex justify-center">
            <Button asChild variant="outline" size="lg">
              <a href={content.cv} download>
                <Download aria-hidden="true" />
                {t("hero.downloadCv")}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
};
