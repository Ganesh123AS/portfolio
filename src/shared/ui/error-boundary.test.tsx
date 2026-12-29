import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { beforeEach, expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ErrorBoundary } from "./error-boundary";

const part = vi.fn<() => ReactElement>();
const Part = (): ReactElement => part();

beforeEach(() => {
  vi.spyOn(console, "error").mockReturnValue();
  part.mockReturnValue(<p>Working part</p>);
});

test("shows its content when nothing is wrong", () => {
  renderOnSite(
    <ErrorBoundary>
      <Part />
    </ErrorBoundary>,
  );
  expect(screen.getByText("Working part")).toBeVisible();
});

test("keeps the rest of the page and lets the visitor try again", async () => {
  part.mockImplementation(() => {
    throw new Error("Broken");
  });
  renderOnSite(
    <>
      <p>Rest of the page</p>
      <ErrorBoundary>
        <Part />
      </ErrorBoundary>
    </>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("This part did not load");
  expect(screen.getByText("Rest of the page")).toBeVisible();

  part.mockReturnValue(<p>Working part</p>);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("Working part")).toBeVisible();
});

test("can show something else, or nothing", () => {
  part.mockImplementation(() => {
    throw new Error("Broken");
  });
  renderOnSite(
    <>
      <ErrorBoundary fallback={<p>No 3D here</p>}>
        <Part />
      </ErrorBoundary>
      <ErrorBoundary fallback={null}>
        <Part />
      </ErrorBoundary>
    </>,
  );
  expect(screen.getByText("No 3D here")).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
