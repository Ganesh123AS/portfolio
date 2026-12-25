import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { LanguageSwitch } from "./language-switch";

test("is one control that changes the language and leaves the address alone", async () => {
  renderOnSite(<LanguageSwitch />, { path: "/work/sample-bank" });
  await userEvent.click(screen.getByRole("button", { name: /English/ }));
  await userEvent.click(await screen.findByRole("button", { name: /नेपाली/ }));
  expect(await screen.findByRole("button", { name: /English/ })).toBeVisible();
  expect(screen.getByTestId("path")).toHaveTextContent("/work/sample-bank");
});
