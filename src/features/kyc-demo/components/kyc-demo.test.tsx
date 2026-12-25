import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { fieldId } from "../field-id";
import { KycDemo } from "./kyc-demo";

test("puts the lookup, the form and its definition on one page", () => {
  renderOnSite(<KycDemo createField={({ path }) => <input key={path} id={fieldId(path)} />} />);
  const headings = screen.getAllByRole("heading", { level: 2 }).map((item) => item.textContent);
  expect(headings).toEqual(["Client lookup", "Account application", "Form definition"]);
  expect(screen.getByText(/Your name stays/)).toBeVisible();
});
