import type { ContactMessage } from "./contact-message";

export type ContactResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: "invalid" | "rate-limited" | "unavailable" };

export interface ContactSender {
  send(message: ContactMessage): Promise<ContactResult>;
}
