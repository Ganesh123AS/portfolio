import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { CalendarDate } from "@/core/calendar/nepali-calendar";

import { GregorianField } from "./gregorian-field";

test("converts a date and explains one outside the calendar", () => {
  const onChoose = vi.fn<(date: CalendarDate) => void>();
  renderOnSite(
    <GregorianField
      date={{ year: 2083, month: 9, day: 10 }}
      resultId="result"
      onChoose={onChoose}
    />,
  );
  const field = screen.getByLabelText("Convert a Gregorian date");
  expect(field).toHaveValue("2026-12-25");
  fireEvent.change(field, { target: { value: "1800-01-01" } });
  expect(field).toHaveAttribute("aria-invalid", "true");
  expect(field).toHaveAccessibleDescription("Enter a date from 13 Apr 1913 to 13 Apr 2034.");
  expect(onChoose).not.toHaveBeenCalled();
  fireEvent.change(field, { target: { value: "2030-04-14" } });
  expect(onChoose).toHaveBeenCalledExactlyOnceWith({ year: 2087, month: 1, day: 1 });
});
