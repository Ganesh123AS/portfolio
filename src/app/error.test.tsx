import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import RouteError from "./error";

test("a broken page explains itself", () => {
  renderOnSite(<RouteError />);
  expect(screen.getByRole("alert")).toHaveTextContent("This page stopped working");
});
