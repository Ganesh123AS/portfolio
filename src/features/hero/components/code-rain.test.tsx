import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { CodeColumnsContext } from "../code-columns-context";
import { CodeRain } from "./code-rain";

test("shows the code as decoration and can be stopped", async () => {
  const { container } = renderOnSite(
    <CodeColumnsContext value={["function binarySearch", "class LruCache"]}>
      <CodeRain />
    </CodeColumnsContext>,
  );
  const rain = container.querySelector("[aria-hidden=true]");
  expect(rain).toHaveTextContent("function binarySearch");
  expect(rain).toHaveTextContent("class LruCache");

  await userEvent.click(screen.getByRole("button", { name: "Stop the moving code" }));
  expect(rain).toHaveClass("code-rain-paused");
  await userEvent.click(screen.getByRole("button", { name: "Start the moving code" }));
  expect(rain).not.toHaveClass("code-rain-paused");
});
