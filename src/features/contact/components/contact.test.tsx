import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { MemoryContactSender } from "@/infrastructure/contact/memory-contact-sender";

import { ContactSenderContext } from "../contact-sender-context";
import { Contact } from "./contact";

test("offers the form, the email address, GitHub and the CV", () => {
  renderOnSite(
    <ContactSenderContext value={new MemoryContactSender()}>
      <Contact
        id="message"
        content={{
          heading: "Send me a message",
          intro: "Tell me more.",
          email: "owner@example.com",
          github: "https://github.com/owner",
          cv: "/cv.pdf",
        }}
      />
    </ContactSenderContext>,
  );
  expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  expect(screen.getByRole("link", { name: "owner@example.com" })).toHaveAttribute(
    "href",
    "mailto:owner@example.com",
  );
  expect(screen.getByRole("link", { name: "github.com/owner" })).toHaveAttribute(
    "href",
    "https://github.com/owner",
  );
  const cv = screen.getByRole("link", { name: "Download CV" });
  expect(cv).toHaveAttribute("href", "/cv.pdf");
  expect(cv).toHaveAttribute("download");
});
