import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { KycFormDemo } from "./kyc-form-demo";

const nameField = (): HTMLElement => screen.getByRole("textbox", { name: "Full name" });
const phoneField = (): HTMLElement => screen.getByRole("textbox", { name: "Phone number" });

const loadClient = async (): Promise<void> => {
  await userEvent.click(screen.getByRole("button", { name: "Load client data" }));
};

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 60 });
});

afterEach(() => {
  vi.useRealTimers();
});

test("client data fills the empty fields and keeps what the visitor typed", async () => {
  renderOnSite(<KycFormDemo />);
  await userEvent.type(nameField(), "Sita");
  await loadClient();
  expect(await screen.findByText(/Kept what you had entered: Full name/)).toBeVisible();
  expect(nameField()).toHaveValue("Sita");
  expect(phoneField()).toHaveValue("000-0000-1042");
});

test("text typed while the lookup is running is kept too", async () => {
  renderOnSite(<KycFormDemo />);
  await loadClient();
  await userEvent.type(phoneField(), "123-4567");
  expect(await screen.findByText(/Kept what you had entered: Phone number/)).toBeVisible();
  expect(phoneField()).toHaveValue("123-4567");
});

test("the form follows its definition and survives broken JSON", async () => {
  renderOnSite(<KycFormDemo />);
  await userEvent.click(screen.getByRole("button", { name: "Add a PAN number field" }));
  expect(screen.getByRole("textbox", { name: /PAN number/ })).toBeVisible();
  fireEvent.change(screen.getByRole("textbox", { name: "Form definition in JSON" }), {
    target: { value: "{" },
  });
  expect(screen.getByText(/last version that did/)).toBeVisible();
  expect(screen.getByRole("textbox", { name: /PAN number/ })).toBeVisible();
});
