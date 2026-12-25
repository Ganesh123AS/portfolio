import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Checkbox } from "./checkbox";

test("can be checked through its label", async () => {
  render(
    <>
      <label htmlFor="rate">Rate</label>
      <Checkbox id="rate" />
    </>,
  );
  await userEvent.click(screen.getByText("Rate"));
  expect(screen.getByRole("checkbox", { name: "Rate" })).toBeChecked();
});
