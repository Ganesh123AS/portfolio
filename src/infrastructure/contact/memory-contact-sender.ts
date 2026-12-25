import { checkContactMessage, type ContactMessage } from "@/core/contact/contact-message";
import type { ContactResult, ContactSender } from "@/core/contact/contact-sender";

export class MemoryContactSender implements ContactSender {
  readonly #messages: ContactMessage[] = [];

  get messages(): readonly ContactMessage[] {
    return this.#messages;
  }

  send(message: ContactMessage): Promise<ContactResult> {
    const check = checkContactMessage(message);
    if (!check.ok) return Promise.resolve({ ok: false, reason: "invalid" });
    this.#messages.push(check.message);
    return Promise.resolve({ ok: true });
  }
}
