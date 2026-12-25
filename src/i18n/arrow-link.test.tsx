import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ArrowLink } from "./arrow-link";

test("is one link in the reader's language", () => {
  renderOnSite(<ArrowLink to="/work">काम</ArrowLink>, "/ne");
  expect(screen.getByRole("link", { name: "काम" })).toHaveAttribute("href", "/ne/work");
});
