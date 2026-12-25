import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { transfers } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { StatusChart } from "./status-chart";

test("draws each share and writes the numbers beside it", () => {
  const { container } = renderOnSite(<StatusChart transactions={transfers} />);
  expect(screen.getByText("2 of 3")).toBeVisible();
  expect(screen.getAllByText("0 of 3")).toHaveLength(2);
  const widths = [...container.querySelectorAll<HTMLElement>("[data-bar]")].map((bar) =>
    Math.round(Number.parseFloat(bar.style.width)),
  );
  expect(widths).toEqual([0, 33, 67, 0]);
});

test("stays empty without transfers", () => {
  renderOnSite(<StatusChart transactions={[]} />);
  expect(screen.getAllByText("0 of 0")).toHaveLength(4);
});
