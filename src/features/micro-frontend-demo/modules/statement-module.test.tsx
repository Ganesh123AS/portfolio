import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { StatementModule } from "./statement-module";

test("lists the lines of the account and their total", () => {
  renderOnSite(<StatementModule account="current" />);
  const amounts = screen.getAllByRole("definition").map((amount) => amount.textContent);
  expect(amounts).toEqual(["1,20,000", "-34,250", "85,750"]);
});
