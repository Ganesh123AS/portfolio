import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { DateResult } from "./date-result";

const date = { year: 2083, month: 9, day: 10 };

test("shows the date in both calendars with its weekday", () => {
  renderOnSite(<DateResult id="result" date={date} />);
  expect(screen.getByText("10 Poush 2083")).toBeVisible();
  expect(screen.getByText("25 Dec 2026")).toHaveAttribute("datetime", "2026-12-25");
  expect(screen.getByText("Friday")).toBeVisible();
});

test("shows nothing for a date that does not exist", () => {
  renderOnSite(<DateResult id="result" date={{ ...date, month: 13 }} />);
  expect(screen.queryByRole("term")).not.toBeInTheDocument();
});
