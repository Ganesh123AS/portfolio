import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { DatesDemo } from "./dates-demo";

test("a day chosen in the calendar changes both dates", async () => {
  renderOnSite(<DatesDemo />);
  expect(screen.getByText("25 Dec 2026")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "11 Poush 2083, 26 Dec 2026" }));
  expect(screen.getByText("26 Dec 2026")).toBeVisible();
  expect(screen.getByLabelText("Convert a Gregorian date")).toHaveValue("2026-12-26");
});
