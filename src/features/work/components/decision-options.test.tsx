import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { DecisionOptions } from "./decision-options";

test("marks the chosen option in words, not only by colour", () => {
  renderOnSite(
    <DecisionOptions
      options={[
        { name: "Copy the form", result: "Quick.", isChosen: false },
        { name: "Share the form", result: "One place to change.", isChosen: true },
      ]}
    />,
  );
  const [first, second] = screen.getAllByRole("listitem");
  expect(first).toHaveTextContent("Copy the form");
  expect(first).not.toHaveTextContent("What I chose");
  expect(second && within(second).getByText("What I chose")).toBeVisible();
});
