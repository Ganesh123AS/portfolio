import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { NavLink } from "./nav-link";

test.each([
  ["/work", "/work", true],
  ["/work/legal-remit", "/work", true],
  ["/workshop", "/work", false],
  ["/work", "/", false],
  ["/", "/", true],
] as const)("at %s, the link to %s is current: %s", (path, href, isCurrent) => {
  renderOnSite(<NavLink href={href}>Open</NavLink>, { path });
  const link = screen.getByRole("link", { name: "Open" });
  expect(link.getAttribute("aria-current")).toBe(isCurrent ? "page" : null);
});
