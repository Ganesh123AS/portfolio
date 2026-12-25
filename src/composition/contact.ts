import type { ContactSender } from "@/core/contact/contact-sender";
import {
  type ContactProvider,
  createContactSenderFactory,
} from "@/factories/contact-sender-factory";
import { EmailJsContactSender } from "@/infrastructure/contact/emailjs-contact-sender";
import { MemoryContactSender } from "@/infrastructure/contact/memory-contact-sender";

const env = import.meta.env;

const createContactSender = createContactSenderFactory({
  email: () =>
    new EmailJsContactSender({
      serviceId: env.VITE_EMAILJS_SERVICE_ID ?? "",
      templateId: env.VITE_EMAILJS_TEMPLATE_ID ?? "",
      publicKey: env.VITE_EMAILJS_PUBLIC_KEY ?? "",
      toName: "Ganesh",
      toEmail: env.VITE_CONTACT_TO_EMAIL ?? "",
    }),
  memory: () => new MemoryContactSender(),
});

export const contactProvider: ContactProvider =
  env.VITE_CONTACT_PROVIDER === "memory" ? "memory" : "email";

export const contactSender: ContactSender = createContactSender(contactProvider);
