import type { ReactElement } from "react";

import { contactSender } from "@/composition/contact";
import type { SectionProps } from "@/core/content/types";
import { Contact, ContactSenderContext } from "@/features/contact";

export const ContactSection = (props: SectionProps<"contact">): ReactElement => {
  return (
    <ContactSenderContext value={contactSender}>
      <Contact {...props} />
    </ContactSenderContext>
  );
};
