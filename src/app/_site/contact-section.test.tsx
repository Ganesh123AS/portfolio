import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ContactSection } from "./contact-section";

test("gives the contact form something to send with", () => {
  renderOnSite(
    <ContactSection
      id="contact"
      content={{
        heading: "Write to me",
        intro: "I answer within a day.",
        email: "owner@example.com",
        github: "https://github.com/example",
        cv: "/cv.pdf",
      }}
    />,
  );
  expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
});
