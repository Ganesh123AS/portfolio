import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { RouteError } from "./route-error";

test("a failure offers to reload the page", () => {
  renderOnSite(<RouteError />);
  expect(screen.getByRole("alert")).toHaveTextContent("This page stopped working");
  expect(screen.getByRole("button", { name: "Reload the page" })).toBeEnabled();
});
