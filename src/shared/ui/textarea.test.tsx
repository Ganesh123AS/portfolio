import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Textarea } from "./textarea";

test("takes several lines of text", async () => {
  render(<Textarea aria-label="Message" rows={6} />);
  const field = screen.getByRole("textbox", { name: "Message" });
  await userEvent.type(field, "One{Enter}Two");
  expect(field).toHaveValue("One\nTwo");
});
