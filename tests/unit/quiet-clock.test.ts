import { getConsoleFunction } from "three";
import { expect, test, vi } from "vitest";

import "@/shared/three/quiet-clock";

test("hides only the clock notice of the 3D library", () => {
  const print = vi.spyOn(console, "warn").mockReturnValue();
  const report = getConsoleFunction() as ReturnType<typeof getConsoleFunction> | null;
  report?.("warn", "THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.");
  expect(print).not.toHaveBeenCalled();
  report?.("warn", "THREE.Something else is wrong");
  expect(print).toHaveBeenCalledWith("THREE.Something else is wrong");
});
