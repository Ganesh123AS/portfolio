import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { CodeRain } from "./code-rain";

test("shows real code as decoration and can be stopped", async () => {
  const { container } = renderOnSite(<CodeRain />);
  const rain = container.querySelector("[aria-hidden=true]");
  expect(rain).toHaveTextContent("function binarySearch");
  expect(rain).toHaveTextContent("class LruCache");

  await userEvent.click(screen.getByRole("button", { name: "Stop the moving code" }));
  expect(rain).toHaveClass("code-rain-paused");
  await userEvent.click(screen.getByRole("button", { name: "Start the moving code" }));
  expect(rain).not.toHaveClass("code-rain-paused");
});
