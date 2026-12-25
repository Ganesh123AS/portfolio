import type { ContactSender } from "@/core/contact/contact-sender";

export type ContactProvider = "email" | "memory";

export function createContactSenderFactory(
  creators: Readonly<Record<ContactProvider, () => ContactSender>>,
): (provider: ContactProvider) => ContactSender {
  return (provider) => creators[provider]();
}
