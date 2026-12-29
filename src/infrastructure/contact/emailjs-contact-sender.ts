import type { ContactMessage } from "@/core/contact/contact-message";
import type { ContactResult, ContactSender } from "@/core/contact/contact-sender";
import { loadContactCheck } from "@/core/contact/load-contact-check";

export interface EmailJsSettings {
  readonly serviceId: string;
  readonly templateId: string;

  readonly publicKey: string;
}

export type EmailJsParams = Readonly<
  Record<"from_name" | "user_name" | "user_email" | "reply_to" | "user_msg", string>
>;

export type EmailJsSend = (settings: EmailJsSettings, params: EmailJsParams) => Promise<number>;

const sendWithLibrary: EmailJsSend = async (settings, params) => {
  const { default: emailjs } = await import("@emailjs/browser");
  const response = await emailjs.send(settings.serviceId, settings.templateId, params, {
    publicKey: settings.publicKey,
    blockHeadless: true,
    limitRate: { id: "contact", throttle: 30_000 },
  });
  return response.status;
};

function statusOf(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) return undefined;
  return typeof error.status === "number" ? error.status : undefined;
}

export class EmailJsContactSender implements ContactSender {
  readonly #settings: EmailJsSettings;
  readonly #send: EmailJsSend;

  constructor(settings: EmailJsSettings, send: EmailJsSend = sendWithLibrary) {
    this.#settings = settings;
    this.#send = send;
  }

  async send(message: ContactMessage): Promise<ContactResult> {
    try {
      const checkContactMessage = await loadContactCheck();
      const check = checkContactMessage(message);
      if (!check.ok) return { ok: false, reason: "invalid" };

      const status = await this.#send(this.#settings, {
        from_name: check.message.name,
        user_name: check.message.name,
        user_email: check.message.email,
        reply_to: check.message.email,
        user_msg: check.message.message,
      });
      return status === 200 ? { ok: true } : { ok: false, reason: "unavailable" };
    } catch (error) {
      return { ok: false, reason: statusOf(error) === 429 ? "rate-limited" : "unavailable" };
    }
  }
}
