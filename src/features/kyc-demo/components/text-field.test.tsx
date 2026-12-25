import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Controlled } from "@tests/support/controlled";
import { sampleField } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { TextField } from "./text-field";

test("takes text, names itself and explains its problem", async () => {
  renderOnSite(
    <Controlled start="">
      {(value, change) => (
        <TextField
          path="fullName"
          field={sampleField("text")}
          value={value}
          problems={{ fullName: "required" }}
          mark={undefined}
          onChange={change}
        />
      )}
    </Controlled>,
  );
  const input = screen.getByRole("textbox", { name: "Full name" });
  await userEvent.type(input, "Sita");
  expect(input).toHaveValue("Sita");
  expect(input).toBeRequired();
  expect(input).toHaveAccessibleDescription("Fill in this field.");
});
