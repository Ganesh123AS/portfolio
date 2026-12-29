import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { messages } from "@/content/en/messages";
import { checkContactMessage } from "@/core/contact/contact-message";
import type { ContactResult, ContactSender } from "@/core/contact/contact-sender";
import { ContactSenderContext } from "@/features/contact";
import { ContactForm } from "@/features/contact/components/contact-form";
import { I18nProvider } from "@/i18n/i18n-provider";
import { MemoryContactSender } from "@/infrastructure/contact/memory-contact-sender";

const { loadCheck } = vi.hoisted(() => ({
  loadCheck: vi.fn<() => Promise<typeof checkContactMessage>>(),
}));

vi.mock("@/core/contact/load-contact-check", () => ({ loadContactCheck: loadCheck }));

beforeEach(() => {
  loadCheck.mockReset();
  loadCheck.mockImplementation(() => Promise.resolve(checkContactMessage));
});

const renderForm = (sender: ContactSender): void => {
  render(
    <I18nProvider locale="en" messages={messages}>
      <ContactSenderContext value={sender}>
        <ContactForm fallbackEmail="owner@example.com" />
      </ContactSenderContext>
    </I18nProvider>,
  );
};

const fillForm = async (): Promise<void> => {
  await userEvent.type(screen.getByLabelText("Your name"), "Sita Sample");
  await userEvent.type(screen.getByLabelText("Your email"), "sita@example.com");
  await userEvent.type(screen.getByLabelText("Your message"), "Hello, I have a project.");
};

const sendButton = (): HTMLElement => screen.getByRole("button", { name: "Send message" });

describe("contact form", () => {
  test("sends the message and says so", async () => {
    const sender = new MemoryContactSender();
    renderForm(sender);
    await fillForm();
    await userEvent.click(sendButton());
    expect(await screen.findByText("Message sent")).toBeVisible();
    expect(sender.messages).toEqual([
      { name: "Sita Sample", email: "sita@example.com", message: "Hello, I have a project." },
    ]);
  });

  test("explains what is missing and moves to the first problem", async () => {
    const sender = new MemoryContactSender();
    renderForm(sender);
    await userEvent.click(sendButton());
    const name = screen.getByLabelText("Your name");
    await waitFor(() => {
      expect(name).toHaveFocus();
    });
    expect(name).toHaveAccessibleDescription("Enter your name.");
    expect(sender.messages).toHaveLength(0);
  });

  test("keeps the text and offers the email address when sending fails", async () => {
    const failure: ContactResult = { ok: false, reason: "unavailable" };
    renderForm({ send: () => Promise.resolve(failure) });
    await fillForm();
    await userEvent.click(sendButton());
    expect(await screen.findByText(/was not sent/)).toBeVisible();
    expect(screen.getByLabelText("Your message")).toHaveValue("Hello, I have a project.");
    expect(screen.getByRole("link", { name: "owner@example.com" })).toHaveAttribute(
      "href",
      "mailto:owner@example.com",
    );
    expect(screen.queryByText("Message sent")).not.toBeInTheDocument();
  });

  test("sends once, however often it is pressed while the check is loading", async () => {
    let finishLoading = (): void => undefined;
    const sender = new MemoryContactSender();
    renderForm(sender);
    await fillForm();
    loadCheck.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishLoading = () => {
            loadCheck.mockImplementation(() => Promise.resolve(checkContactMessage));
            resolve(checkContactMessage);
          };
        }),
    );
    await userEvent.click(sendButton());
    await userEvent.click(sendButton());
    act(finishLoading);
    expect(await screen.findByText("Message sent")).toBeVisible();
    expect(sender.messages).toHaveLength(1);
  });

  test("offers the email address when the check cannot be loaded", async () => {
    const sender = new MemoryContactSender();
    renderForm(sender);
    await fillForm();
    loadCheck.mockImplementation(() => Promise.reject(new Error("offline")));
    await userEvent.click(sendButton());
    expect(await screen.findByText(/was not sent/)).toBeVisible();
    expect(screen.getByLabelText("Your message")).toHaveValue("Hello, I have a project.");
    expect(sender.messages).toHaveLength(0);
  });

  test("does not send when the hidden field is filled in", async () => {
    const sender = new MemoryContactSender();
    renderForm(sender);
    await fillForm();
    await userEvent.type(screen.getByLabelText("Leave this field empty"), "spam");
    await userEvent.click(sendButton());
    expect(sender.messages).toHaveLength(0);
  });
});
