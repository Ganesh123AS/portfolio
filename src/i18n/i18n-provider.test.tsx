import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { expect, test } from "vitest";

import { I18nProvider } from "./i18n-provider";
import { loadMessages } from "./load-messages";

const Greeting = (): ReactElement => {
  const { t } = useTranslation();
  return <p>{t("nav.work")}</p>;
};

test("gives its children the messages of the language", () => {
  const { rerender } = render(
    <I18nProvider locale="en" messages={loadMessages("en", ["common"])}>
      <Greeting />
    </I18nProvider>,
  );
  expect(screen.getByText("Work")).toBeVisible();
  rerender(
    <I18nProvider locale="ne" messages={loadMessages("ne", ["common"])}>
      <Greeting />
    </I18nProvider>,
  );
  expect(screen.getByText("काम")).toBeVisible();
});
