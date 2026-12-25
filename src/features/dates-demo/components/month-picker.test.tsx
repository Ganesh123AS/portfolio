import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { CalendarDate } from "@/core/calendar/nepali-calendar";

import { MonthPicker } from "./month-picker";

const onChoose = vi.fn<(date: CalendarDate) => void>();

test("moves by a month or straight to a year", async () => {
  renderOnSite(<MonthPicker date={{ year: 2083, month: 12, day: 10 }} onChoose={onChoose} />);
  await userEvent.click(screen.getByRole("button", { name: "Next month" }));
  expect(onChoose).toHaveBeenLastCalledWith({ year: 2084, month: 1, day: 10 });
  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Year" }), "2000");
  expect(onChoose).toHaveBeenLastCalledWith({ year: 2000, month: 12, day: 10 });
});

test("stops at the last month", async () => {
  onChoose.mockClear();
  renderOnSite(<MonthPicker date={{ year: 2090, month: 12, day: 1 }} onChoose={onChoose} />);
  const next = screen.getByRole("button", { name: "Next month" });
  expect(next).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(next);
  expect(onChoose).not.toHaveBeenCalled();
});
