import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ApprovalDemo } from "./approval-demo";

const press = async (key: string): Promise<void> => {
  await userEvent.keyboard(key);
};
const rateField = (): HTMLElement => screen.getByRole("textbox", { name: /Interest rate/ });

const proposeRate = async (rate: string): Promise<void> => {
  await userEvent.clear(rateField());
  await userEvent.type(rateField(), rate);
  await userEvent.click(screen.getByRole("button", { name: "Send for approval" }));
};

test("nobody can approve their own change, but another person can", async () => {
  renderOnSite(<ApprovalDemo />);
  await proposeRate("9.25");
  await userEvent.click(screen.getByRole("button", { name: "Approve" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/You proposed this change/);

  await userEvent.click(screen.getByRole("radio", { name: "Bikash" }));
  await userEvent.click(screen.getByRole("button", { name: "Approve" }));
  expect(screen.getByRole("status")).toHaveTextContent("Approved. The new values are now in use.");
  expect(rateField()).toHaveValue("9.25");
  expect(screen.getByText("Bikash approved")).toBeVisible();
});

test("the whole approval works from the keyboard", async () => {
  renderOnSite(<ApprovalDemo />);
  await proposeRate("7");
  await press("2");
  expect(screen.getByRole("radio", { name: "Bikash" })).toBeChecked();
  await press("r");
  expect(screen.getByRole("textbox", { name: /Why do you reject/ })).toHaveFocus();
  await press("Too low{Tab}{Enter}");
  expect(screen.getByRole("status")).toHaveTextContent(/^Rejected/);
  expect(screen.getByText("“Too low”")).toBeVisible();
  expect(rateField()).toHaveValue("8.5");
});

test("shortcuts can be switched off", async () => {
  renderOnSite(<ApprovalDemo />);
  await userEvent.click(screen.getByRole("switch", { name: "Use shortcuts" }));
  await press("2");
  expect(screen.getByRole("radio", { name: "Asha" })).toBeChecked();
});
