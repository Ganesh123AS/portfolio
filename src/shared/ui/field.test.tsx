import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "./field";

test("labels its input and groups its parts", () => {
  render(
    <FieldSet>
      <FieldLegend>About you</FieldLegend>
      <FieldGroup>
        <Field orientation="horizontal">
          <FieldLabel htmlFor="city">City</FieldLabel>
          <FieldContent>
            <FieldTitle>Where you live</FieldTitle>
            <input id="city" />
            <FieldDescription>Your nearest city.</FieldDescription>
          </FieldContent>
        </Field>
        <FieldSeparator>or</FieldSeparator>
      </FieldGroup>
    </FieldSet>,
  );
  expect(screen.getByRole("group", { name: "About you" })).toBeVisible();
  expect(screen.getByRole("textbox", { name: "City" })).toBeVisible();
  expect(screen.getByText("Your nearest city.")).toBeVisible();
  expect(screen.getByText("or")).toBeVisible();
});

test("announces one error as text and several as a list without repeats", () => {
  const { rerender } = render(<FieldError errors={[{ message: "Too short" }]} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Too short");
  rerender(
    <FieldError
      errors={[{ message: "Too short" }, { message: "Too short" }, { message: "Not a city" }]}
    />,
  );
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
    "Too short",
    "Not a city",
  ]);
});

test("shows no alert when there is no error", () => {
  render(<FieldError errors={[]} />);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
