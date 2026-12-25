import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { Switch } from "./switch";

test("switches with the mouse and the keyboard", async () => {
  const onCheckedChange = vi.fn<(isOn: boolean) => void>();
  render(<Switch aria-label="Shortcuts" onCheckedChange={onCheckedChange} />);
  const control = screen.getByRole("switch", { name: "Shortcuts" });
  await userEvent.click(control);
  expect(control).toBeChecked();
  await userEvent.keyboard(" ");
  expect(control).not.toBeChecked();
  expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
});
