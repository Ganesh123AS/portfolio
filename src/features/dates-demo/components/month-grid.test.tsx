import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Controlled } from "@tests/support/controlled";
import { renderOnSite } from "@tests/support/render-on-site";

import type { CalendarDate } from "@/core/calendar/nepali-calendar";

import { MonthGrid } from "./month-grid";

const start: CalendarDate = { year: 2083, month: 9, day: 10 };

test("keeps the focus on the chosen day when the arrow keys change the month", async () => {
  renderOnSite(
    <Controlled start={start}>
      {(date, change) => <MonthGrid date={date} onChoose={change} />}
    </Controlled>,
  );
  expect(screen.getAllByRole("columnheader")).toHaveLength(7);
  screen.getByRole("button", { name: "10 Poush 2083, 25 Dec 2026" }).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "11 Poush 2083, 26 Dec 2026" })).toHaveFocus();
  await userEvent.keyboard("{PageDown}");
  const chosen = screen.getByRole("button", { name: /^11 Magh 2083/ });
  expect(chosen).toHaveFocus();
  expect(chosen.closest("td")).toHaveAttribute("aria-selected", "true");
});
