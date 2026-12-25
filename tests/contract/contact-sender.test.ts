import { describe, expect, test, vi } from "vitest";

import type { ContactMessage } from "@/core/contact/contact-message";
import type { ContactSender } from "@/core/contact/contact-sender";
import { createContactSenderFactory } from "@/factories/contact-sender-factory";
import {
  EmailJsContactSender,
  type EmailJsSend,
  type EmailJsSettings,
} from "@/infrastructure/contact/emailjs-contact-sender";
import { MemoryContactSender } from "@/infrastructure/contact/memory-contact-sender";

const settings: EmailJsSettings = {
  serviceId: "service",
  templateId: "template",
  publicKey: "key",
  toName: "Ganesh",
  toEmail: "owner@example.com",
};

const message: ContactMessage = {
  name: "Sita Sample",
  email: "sita@example.com",
  message: "I would like to talk about a project.",
};

const senders: Readonly<Record<string, () => ContactSender>> = {
  EmailJsContactSender: () => new EmailJsContactSender(settings, () => Promise.resolve(200)),
  MemoryContactSender: () => new MemoryContactSender(),
};

describe.each(Object.entries(senders))("%s keeps the ContactSender contract", (_name, create) => {
  test("accepts a complete message", async () => {
    await expect(create().send(message)).resolves.toEqual({ ok: true });
  });

  test.each<[string, Partial<ContactMessage>]>([
    ["no name", { name: "  " }],
    ["a bad email address", { email: "sita" }],
    ["a very short message", { message: "Hi" }],
    ["a very long message", { message: "a".repeat(4001) }],
  ])("refuses %s", async (_case, change) => {
    await expect(create().send({ ...message, ...change })).resolves.toEqual({
      ok: false,
      reason: "invalid",
    });
  });
});

describe("EmailJsContactSender", () => {
  test("addresses the message to the owner of the site", async () => {
    const send = vi.fn<EmailJsSend>(() => Promise.resolve(200));
    await new EmailJsContactSender(settings, send).send(message);
    expect(send).toHaveBeenCalledWith(settings, {
      from_name: "Sita Sample",
      from_email: "sita@example.com",
      to_name: "Ganesh",
      to_email: "owner@example.com",
      message: "I would like to talk about a project.",
    });
  });

  test.each([
    ["a refusal", () => Promise.resolve(400), "unavailable"],
    ["a lost connection", () => Promise.reject(new Error("offline")), "unavailable"],
    [
      "too many messages",
      () => Promise.reject(Object.assign(new Error(), { status: 429 })),
      "rate-limited",
    ],
  ] as const)("never reports success after %s", async (_case, send, reason) => {
    await expect(new EmailJsContactSender(settings, send).send(message)).resolves.toEqual({
      ok: false,
      reason,
    });
  });
});

test("the factory builds only the sender that was asked for", () => {
  const email = vi.fn(() => new EmailJsContactSender(settings));
  const memory = vi.fn(() => new MemoryContactSender());
  expect(createContactSenderFactory({ email, memory })("memory")).toBeInstanceOf(
    MemoryContactSender,
  );
  expect(email).not.toHaveBeenCalled();
});
