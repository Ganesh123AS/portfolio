import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { SiteFooter } from "./site-footer";

test("offers the ways to reach me and the source code", () => {
  renderOnSite(<SiteFooter />);
  expect(screen.getByRole("link", { name: "Write me an email" })).toHaveAttribute(
    "href",
    expect.stringMatching(/^mailto:/),
  );
  expect(screen.getByRole("link", { name: "Open my LinkedIn" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/ganesh123as",
  );
  expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("download");
  expect(screen.getByRole("link", { name: "Source code of this site" })).toBeVisible();
});
