import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import type { Locale } from "@/core/locale";
import { Controlled } from "@tests/support/controlled";
import { sampleField } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { NepaliDateField } from "./nepali-date-field";

const renderDate = (
  start: string,
  locale: Locale = "en",
): ReturnType<typeof vi.fn<(value: string) => void>> => {
  const onChange = vi.fn<(value: string) => void>();
  renderOnSite(
    <Controlled start={start}>
      {(value, change) => (
        <NepaliDateField
          path="born"
          field={sampleField("nepali-date")}
          value={value}
          problems={{}}
          mark={undefined}
          onChange={(next) => {
            onChange(next);
            change(next);
          }}
        />
      )}
    </Controlled>,
    { locale },
  );
  return onChange;
};

const choose = (name: string, option: string): Promise<void> =>
  userEvent.selectOptions(screen.getByRole("combobox", { name }), option);

test("has a value only when the date is whole, and shows it in the Gregorian calendar", async () => {
  const onChange = renderDate("");
  await choose("Year", "2083");
  await choose("Month", "Poush");
  expect(onChange).toHaveBeenLastCalledWith("");
  await choose("Day", "10");
  expect(onChange).toHaveBeenLastCalledWith("2083-09-10");
  expect(screen.getByText("25 Dec 2026 in the Gregorian calendar")).toBeVisible();
});

test("drops a day that the new month does not have", async () => {
  const onChange = renderDate("2083-02-31");
  await choose("Month", "Poush");
  expect(onChange).toHaveBeenLastCalledWith("");
  expect(screen.getByRole("combobox", { name: "Day" })).toHaveDisplayValue("Day");
  expect(screen.getByRole("combobox", { name: "Year" })).toHaveValue("2083");
});

test("writes months and digits in Nepali", () => {
  renderDate("2083-09-10", "ne");
  expect(screen.getByRole("combobox", { name: "महिना" })).toHaveDisplayValue("पुस");
  expect(screen.getByText(/२५ डिसेम्बर २०२६/)).toBeVisible();
});
