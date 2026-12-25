import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "./native-select";

test("is a real select with groups", async () => {
  render(
    <NativeSelect aria-label="City" defaultValue="ktm">
      <NativeSelectOptGroup label="Bagmati">
        <NativeSelectOption value="ktm">Kathmandu</NativeSelectOption>
        <NativeSelectOption value="ltp">Lalitpur</NativeSelectOption>
      </NativeSelectOptGroup>
    </NativeSelect>,
  );
  const select = screen.getByRole("combobox", { name: "City" });
  await userEvent.selectOptions(select, "Lalitpur");
  expect(select).toHaveValue("ltp");
  expect(screen.getByRole("group", { name: "Bagmati" })).toBeInTheDocument();
});
