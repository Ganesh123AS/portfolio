import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { CrashingModule } from "./crashing-module";
import { ErrorBoundary } from "./error-boundary";

test("keeps an error inside and reports it once", () => {
  vi.spyOn(console, "error").mockReturnValue();
  const onError = vi.fn<() => void>();
  render(
    <>
      <p>Neighbour</p>
      <ErrorBoundary onError={onError}>
        <CrashingModule />
      </ErrorBoundary>
    </>,
  );
  expect(screen.getByText("Neighbour")).toBeVisible();
  expect(onError).toHaveBeenCalledOnce();
});
