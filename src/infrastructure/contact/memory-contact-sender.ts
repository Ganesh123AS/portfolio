import type { ContactMessage } from "@/core/contact/contact-message";
import type { ContactResult, ContactSender } from "@/core/contact/contact-sender";
import { loadContactCheck } from "@/core/contact/load-contact-check";

export class MemoryContactSender implements ContactSender {
  readonly #messages: ContactMessage[] = [];

  get messages(): readonly ContactMessage[] {
    return this.#messages;
  }

  async send(message: ContactMessage): Promise<ContactResult> {
    const checkContactMessage = await loadContactCheck();
    const check = checkContactMessage(message);
    if (!check.ok) return { ok: false, reason: "invalid" };
    this.#messages.push(check.message);
    return { ok: true };
  }
}
