import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { LocalNavLink } from "./local-nav-link";

test("stays in the language and marks itself when its page is open", async () => {
  renderOnSite(<LocalNavLink to="/skills">Skills</LocalNavLink>, "/ne");
  const link = screen.getByRole("link", { name: "Skills" });
  expect(link).toHaveAttribute("href", "/ne/skills");
  expect(link).not.toHaveAttribute("aria-current");
  await userEvent.click(link);
  expect(link).toHaveAttribute("aria-current", "page");
});
