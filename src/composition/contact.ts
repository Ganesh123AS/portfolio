import type { ContactSender } from "@/core/contact/contact-sender";
import {
  type ContactProvider,
  createContactSenderFactory,
} from "@/factories/contact-sender-factory";
import {
  EmailJsContactSender,
  type EmailJsSettings,
} from "@/infrastructure/contact/emailjs-contact-sender";
import { MemoryContactSender } from "@/infrastructure/contact/memory-contact-sender";

const publicEmailJsSettings: EmailJsSettings = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "service_7pg9yuo",
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "template_8n9bvdz",
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "iwD288HB0jQUN5w7c",
};

const createContactSender = createContactSenderFactory({
  email: () => new EmailJsContactSender(publicEmailJsSettings),
  memory: () => new MemoryContactSender(),
});

export const contactProvider: ContactProvider =
  process.env.NEXT_PUBLIC_CONTACT_PROVIDER === "memory" ? "memory" : "email";

export const contactSender: ContactSender = createContactSender(contactProvider);
