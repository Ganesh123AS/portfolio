import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

import RootLayout from "./layout";

test("the document starts in English and carries the colours, the menu and the page", () => {
  const html = renderToString(
    <RootLayout>
      <p>Hello</p>
    </RootLayout>,
  );
  expect(html).toContain('<html lang="en"');
  expect(html).toContain("--paper:");
  expect(html).toContain('aria-label="Main"');
  expect(html).toContain("<p>Hello</p>");
});
