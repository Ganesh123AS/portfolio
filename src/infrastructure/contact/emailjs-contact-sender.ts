import { checkContactMessage, type ContactMessage } from "@/core/contact/contact-message";
import type { ContactResult, ContactSender } from "@/core/contact/contact-sender";

export interface EmailJsSettings {
  readonly serviceId: string;
  readonly templateId: string;

  readonly publicKey: string;
  readonly toName: string;
  readonly toEmail: string;
}

export type EmailJsParams = Readonly<
  Record<"from_name" | "from_email" | "to_name" | "to_email" | "message", string>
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
    const check = checkContactMessage(message);
    if (!check.ok) return { ok: false, reason: "invalid" };

    try {
      const status = await this.#send(this.#settings, {
        from_name: check.message.name,
        from_email: check.message.email,
        to_name: this.#settings.toName,
        to_email: this.#settings.toEmail,
        message: check.message.message,
      });
      return status === 200 ? { ok: true } : { ok: false, reason: "unavailable" };
    } catch (error) {
      return { ok: false, reason: statusOf(error) === 429 ? "rate-limited" : "unavailable" };
    }
  }
}
