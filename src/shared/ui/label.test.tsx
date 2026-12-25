import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Label } from "./label";

test("a click on the label moves to its input", async () => {
  render(
    <>
      <Label htmlFor="name">Name</Label>
      <input id="name" />
    </>,
  );
  await userEvent.click(screen.getByText("Name"));
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
});
