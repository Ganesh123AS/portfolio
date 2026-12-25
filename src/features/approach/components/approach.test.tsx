import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { Approach } from "./approach";

test("explains how I build and links to the source files", () => {
  renderOnSite(
    <Approach
      id="approach"
      content={{
        heading: "How I build",
        body: ["First rule.", "Second rule."],
        sources: [{ label: "The factory", href: "https://code.example.com/factory" }],
      }}
    />,
  );
  expect(screen.getByRole("region", { name: "How I build" })).toBeVisible();
  expect(screen.getByText("First rule.")).toBeVisible();
  expect(screen.getByText("Second rule.")).toBeVisible();
  expect(screen.getByRole("link", { name: "The factory" })).toHaveAttribute(
    "href",
    "https://code.example.com/factory",
  );
});
