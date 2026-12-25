import "i18next";

import type { EnglishMessages } from "@/content/messages";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: EnglishMessages;
  }
}
