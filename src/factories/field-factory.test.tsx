import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { sampleField } from "@tests/support/fixtures";

import { createFieldFactory } from "./field-factory";

const createField = createFieldFactory({
  text: ({ value }) => <p>Text {value}</p>,
  select: ({ field }) => <p>Select {field.options.join("/")}</p>,
  "nepali-date": () => <p>Date</p>,
  file: () => <p>File</p>,
  group: ({ value }) => <p>Group of {value.length}</p>,
});

const shared = { problems: {}, mark: undefined, onChange: () => undefined };

test("chooses the component by the kind of field and gives it the right value", () => {
  render(
    <>
      {createField({ ...shared, kind: "text", path: "a", field: sampleField("text"), value: "A" })}
      {createField({
        ...shared,
        kind: "select",
        path: "b",
        field: sampleField("select"),
        value: "",
      })}
      {createField({
        ...shared,
        kind: "group",
        path: "c",
        field: sampleField("group"),
        value: [{ name: "" }, { name: "" }],
      })}
    </>,
  );
  expect(screen.getAllByRole("paragraph").map((item) => item.textContent)).toEqual([
    "Text A",
    "Select Employed/Student",
    "Group of 2",
  ]);
});
