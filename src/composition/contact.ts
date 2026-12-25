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

const env = import.meta.env;

const publicEmailJsSettings: EmailJsSettings = {
  serviceId: env.VITE_EMAILJS_SERVICE_ID ?? "service_7pg9yuo",
  templateId: env.VITE_EMAILJS_TEMPLATE_ID ?? "template_8n9bvdz",
  publicKey: env.VITE_EMAILJS_PUBLIC_KEY ?? "iwD288HB0jQUN5w7c",
};

const createContactSender = createContactSenderFactory({
  email: () => new EmailJsContactSender(publicEmailJsSettings),
  memory: () => new MemoryContactSender(),
});

export const contactProvider: ContactProvider =
  env.VITE_CONTACT_PROVIDER === "memory" ? "memory" : "email";

export const contactSender: ContactSender = createContactSender(contactProvider);
