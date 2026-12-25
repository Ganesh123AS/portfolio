import { render } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { CrashingModule } from "./crashing-module";

test("always crashes", () => {
  vi.spyOn(console, "error").mockReturnValue();
  expect(() => render(<CrashingModule />)).toThrow("asked to crash");
});
