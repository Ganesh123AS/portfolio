declare namespace NodeJS {
  interface ProcessEnv {
    readonly NEXT_PUBLIC_CONTACT_PROVIDER?: "email" | "memory";
    readonly NEXT_PUBLIC_EMAILJS_SERVICE_ID?: string;
    readonly NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?: string;
    readonly NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?: string;
  }
}
