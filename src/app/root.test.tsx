import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createRoutesStub } from "react-router";
import { expect, test } from "vitest";

import { useTheme } from "@/shared/theme";

import App, { Layout } from "./root";

test.each([
  ["/", "en"],
  ["/ne", "ne"],
])("the document at %s is marked as %s and carries the colours", (path, language) => {
  const Site = createRoutesStub([
    {
      path,
      Component: () => (
        <Layout>
          <p>Hello</p>
        </Layout>
      ),
    },
  ]);
  const html = renderToString(<Site initialEntries={[path]} />);
  expect(html).toContain(`<html lang="${language}"`);
  expect(html).toContain("--paper:");
  expect(html).toContain("<p>Hello</p>");
});

test("every page can read the theme", () => {
  const Site = createRoutesStub([
    {
      path: "/",
      Component: App,
      children: [{ index: true, Component: () => <p>Theme: {useTheme().theme}</p> }],
    },
  ]);
  render(<Site />);
  expect(screen.getByText("Theme: dark")).toBeVisible();
});
