import { createContext, use } from "react";

import type { ContactSender } from "@/core/contact/contact-sender";

export const ContactSenderContext = createContext<ContactSender | null>(null);

export function useContactSender(): ContactSender {
  const sender = use(ContactSenderContext);
  if (sender === null) throw new Error("useContactSender needs a <ContactSenderContext> above it");
  return sender;
}
