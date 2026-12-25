import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { LocalLink } from "./local-link";

test.each([
  ["/", "/work", "/work"],
  ["/ne", "/work", "/ne/work"],
  ["/ne/skills", "/", "/ne"],
  ["/ne", "/work#projects", "/ne/work#projects"],
] as const)("from %s, a link to %s leads to %s", (path, to, href) => {
  renderOnSite(<LocalLink to={to}>Open</LocalLink>, path);
  expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute("href", href);
});
