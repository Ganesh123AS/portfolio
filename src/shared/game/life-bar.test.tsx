import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { LifeBar } from "./life-bar";

test.each([
  [100, "bg-panel"],
  [45, "bg-caution"],
  [29, "bg-stamp"],
])("shows %i%% of life in its own colour", (life, fill) => {
  renderOnSite(<LifeBar life={life} hits={0} damage={0} />);
  const meter = screen.getByRole("meter", { name: "Life" });
  expect(meter).toHaveAttribute("aria-valuenow", String(life));
  expect(meter.firstElementChild).toHaveClass(fill);
  expect(screen.getByText(`${life}%`)).toBeVisible();
  expect(screen.queryByText(/−/)).not.toBeInTheDocument();
});

test("says how much the last hit took", () => {
  renderOnSite(<LifeBar life={72} hits={1} damage={28} />);
  expect(screen.getByText("−28%")).toBeInTheDocument();
});
