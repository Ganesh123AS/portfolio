import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { CommandButton } from "./command-button";

test("opens with a click and with Ctrl K", async () => {
  renderOnSite(<CommandButton />);
  await userEvent.click(screen.getByRole("button", { name: "Quick menu" }));
  await userEvent.type(await screen.findByRole("combobox"), "Work{Enter}");
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

  await userEvent.keyboard("{Control>}k{/Control}");
  expect(await screen.findByRole("combobox")).toBeVisible();
});
