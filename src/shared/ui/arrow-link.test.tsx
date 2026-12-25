import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ArrowLink } from "./arrow-link";

test("is one link with its own text", () => {
  renderOnSite(<ArrowLink href="/work">काम</ArrowLink>);
  expect(screen.getByRole("link", { name: "काम" })).toHaveAttribute("href", "/work");
});
