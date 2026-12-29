import { CircleCheck, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ContactField as FieldName } from "@/core/contact/contact-message";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";

import { useContactForm } from "../use-contact-form";
import { ContactField } from "./contact-field";

export interface ContactFormProps {
  readonly fallbackEmail: string;
}

export const ContactForm = ({ fallbackEmail }: ContactFormProps): ReactElement => {
  const { t } = useTranslation("home");
  const form = useContactForm();
  const { status } = form;
  const isSending = status.kind === "sending";

  const problemText = (field: FieldName): string | undefined => {
    const problem = form.problems[field];
    return problem === undefined ? undefined : t(`contact.problems.${problem}`);
  };

  if (status.kind === "sent") {
    return (
      <div role="status" className="rounded-lg border bg-card p-6">
        <p className="flex items-center gap-2.5 font-display text-2xl font-bold text-engrave">
          <CircleCheck aria-hidden="true" className="size-6" />
          {t("contact.sent")}
        </p>
        <p className="mt-2 mb-5">{t("contact.sentBody", { email: status.email })}</p>
        <Button variant="outline" onClick={form.startAgain}>
          {t("contact.another")}
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={form.submit}>
      <FieldGroup className="gap-5" onFocus={form.prepare}>
        <ContactField
          name="name"
          kind="text"
          autoComplete="name"
          label={t("contact.name")}
          value={form.values.name}
          problem={problemText("name")}
          onChange={(value) => {
            form.change("name", value);
          }}
        />
        <ContactField
          name="email"
          kind="email"
          autoComplete="email"
          label={t("contact.email")}
          value={form.values.email}
          problem={problemText("email")}
          onChange={(value) => {
            form.change("email", value);
          }}
        />
        <ContactField
          name="message"
          kind="long-text"
          label={t("contact.message")}
          value={form.values.message}
          problem={problemText("message")}
          onChange={(value) => {
            form.change("message", value);
          }}
        />
        <div aria-hidden="true" className="absolute left-[-999rem]">
          <label htmlFor="contact-website">{t("contact.trap")}</label>
          <input
            id="contact-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.trap}
            onChange={(event) => {
              form.setTrap(event.target.value);
            }}
          />
        </div>
        <div aria-live="assertive">
          {status.kind === "failed" && (
            <div className="rounded-md border border-stamp bg-card p-4">
              <p className="flex gap-2.5 font-semibold text-stamp">
                <TriangleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                {t(`contact.failed.${status.reason}`)}
              </p>
              <p className="mt-1 pl-7.5">
                {t("contact.fallback")}{" "}
                <a href={`mailto:${fallbackEmail}`} className="text-engrave underline">
                  {fallbackEmail}
                </a>
              </p>
            </div>
          )}
        </div>
        <Button type="submit" variant="main" size="lg" aria-disabled={isSending} className="w-fit">
          {isSending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {isSending ? t("contact.sending") : t("contact.send")}
        </Button>
      </FieldGroup>
    </form>
  );
};
