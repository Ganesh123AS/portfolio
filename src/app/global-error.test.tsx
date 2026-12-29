import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

import GlobalError from "./global-error";

test("explains itself without help from the rest of the site", () => {
  const page = new DOMParser().parseFromString(renderToString(<GlobalError />), "text/html");
  expect(page.querySelector("[role=alert]")?.textContent).toContain("This page stopped working");
  expect(page.querySelector("button")?.textContent).toContain("Reload the page");
});
