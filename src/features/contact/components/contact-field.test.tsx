import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { ContactField } from "./contact-field";

test("passes on what the visitor types", async () => {
  const onChange = vi.fn<(value: string) => void>();
  render(
    <ContactField
      name="email"
      kind="email"
      label="Your email"
      value=""
      problem={undefined}
      onChange={onChange}
    />,
  );
  const input = screen.getByRole("textbox", { name: "Your email" });
  await userEvent.type(input, "a");
  expect(onChange).toHaveBeenCalledWith("a");
  expect(input).toHaveAttribute("aria-invalid", "false");
  expect(input).toHaveAttribute("type", "email");
});

test("ties the problem to a long text field", () => {
  render(
    <ContactField
      name="message"
      kind="long-text"
      label="Your message"
      value="Hi"
      problem="Write more."
      onChange={vi.fn<(value: string) => void>()}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Your message" });
  expect(field.tagName).toBe("TEXTAREA");
  expect(field).toBeInvalid();
  expect(field).toHaveAccessibleDescription("Write more.");
  expect(screen.getByRole("alert")).toHaveTextContent("Write more.");
});
