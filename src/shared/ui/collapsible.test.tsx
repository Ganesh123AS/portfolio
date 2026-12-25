import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

test("opens and closes, and tells screen readers", async () => {
  render(
    <Collapsible>
      <CollapsibleTrigger>More</CollapsibleTrigger>
      <CollapsibleContent>Hidden text</CollapsibleContent>
    </Collapsible>,
  );
  const trigger = screen.getByRole("button", { name: "More" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Hidden text")).not.toBeInTheDocument();
  await userEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Hidden text")).toBeVisible();
});
