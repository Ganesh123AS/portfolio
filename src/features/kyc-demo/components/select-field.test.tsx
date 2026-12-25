import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Controlled } from "@tests/support/controlled";
import { sampleField } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { SelectField } from "./select-field";

test("offers its options and starts with none chosen", async () => {
  renderOnSite(
    <Controlled start="">
      {(value, change) => (
        <SelectField
          path="work"
          field={sampleField("select")}
          value={value}
          problems={{ work: "required" }}
          mark={undefined}
          onChange={change}
        />
      )}
    </Controlled>,
  );
  const select = screen.getByRole("combobox", { name: /Work/ });
  expect(select).toHaveDisplayValue("Choose");
  expect(select).toHaveAccessibleDescription("Choose one of the options.");
  await userEvent.selectOptions(select, "Student");
  expect(select).toHaveValue("Student");
});
