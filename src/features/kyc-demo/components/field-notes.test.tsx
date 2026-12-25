import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { FieldNotes } from "./field-notes";

test("says where the value came from and what is wrong", () => {
  renderOnSite(<FieldNotes id="notes" mark="kept" hint="A hint." problem="A problem." />);
  expect(screen.getByText("Your entry, kept")).toBeVisible();
  expect(screen.getByText("A hint.")).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent("A problem.");
});

test("is empty when there is nothing to say", () => {
  const { container } = renderOnSite(
    <FieldNotes id="notes" mark={undefined} problem={undefined} />,
  );
  expect(container.querySelector("#notes")).toBeEmptyDOMElement();
});
