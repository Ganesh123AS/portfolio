import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { sampleField } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { FieldFrame } from "./field-frame";

test("ties the label, the notes and the control together", () => {
  renderOnSite(
    <FieldFrame
      path="nominees.0.name"
      field={{ ...sampleField("text"), required: false }}
      problems={{ "nominees.0.name": "email", fullName: "required" }}
      mark="filled"
    >
      {(control) => <input {...control} />}
    </FieldFrame>,
  );
  const input = screen.getByRole("textbox", { name: /Full name\s*\(optional\)/ });
  expect(input).toHaveAttribute("id", "kyc-nominees-0-name");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription(
    /From the client record.*Enter an email address like name@example\.com\./,
  );
});
