import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Kbd, KbdGroup } from "./kbd";

test("marks keys as keyboard input", () => {
  render(
    <KbdGroup data-testid="keys">
      <Kbd>Ctrl</Kbd>
      <Kbd>S</Kbd>
    </KbdGroup>,
  );
  expect(screen.getByText("S").tagName).toBe("KBD");
  expect(screen.getByTestId("keys")).toHaveTextContent("CtrlS");
});
