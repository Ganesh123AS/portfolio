import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { LanguageSwitch } from "./language-switch";

test("is one control that changes the language of the same page", async () => {
  renderOnSite(<LanguageSwitch />, "/work/sample-bank");
  const control = screen.getByRole("link");
  expect(control).toHaveTextContent("English");
  expect(control).toHaveAttribute("href", "/ne/work/sample-bank");

  await userEvent.click(control);
  expect(screen.getByTestId("path")).toHaveTextContent("/ne/work/sample-bank");
  expect(screen.getByRole("link")).toHaveTextContent("नेपाली");
  expect(screen.getByRole("link")).toHaveAttribute("href", "/work/sample-bank");
});
