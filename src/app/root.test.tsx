import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createRoutesStub } from "react-router";
import { expect, test } from "vitest";

import { useLocale } from "@/i18n/use-locale";
import { useTheme } from "@/shared/theme";

import App, { Layout } from "./root";

test("the document starts in English and carries the colours", () => {
  const Site = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <Layout>
          <p>Hello</p>
        </Layout>
      ),
    },
  ]);
  const html = renderToString(<Site />);
  expect(html).toContain('<html lang="en"');
  expect(html).toContain("--paper:");
  expect(html).toContain("<p>Hello</p>");
});

test("every page can read the theme and the language", () => {
  const Site = createRoutesStub([
    {
      path: "/",
      Component: App,
      children: [
        {
          index: true,
          Component: () => (
            <p>
              {useTheme().theme} {useLocale()}
            </p>
          ),
        },
      ],
    },
  ]);
  render(<Site />);
  expect(screen.getByText("dark en")).toBeVisible();
});
