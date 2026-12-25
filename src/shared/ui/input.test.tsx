import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Input } from "./input";

test("takes text and keeps its type", async () => {
  render(<Input type="email" aria-label="Email" />);
  const input = screen.getByRole("textbox", { name: "Email" });
  await userEvent.type(input, "a@example.com");
  expect(input).toHaveValue("a@example.com");
  expect(input).toHaveAttribute("type", "email");
});
