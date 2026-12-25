import { describe, expect, test } from "vitest";

import { mergeClientData } from "@/core/kyc/client-data";
import { type FormDefinition, readFormDefinition } from "@/core/kyc/form-definition";
import { checkValues, emptyValues, isVisible } from "@/core/kyc/form-values";

const source = {
  title: "Test form",
  fields: [
    { kind: "text", name: "fullName", label: "Name", required: true },
    { kind: "text", name: "email", label: "Email", pattern: "email" },
    { kind: "select", name: "work", label: "Work", options: ["Employed", "Student"] },
    {
      kind: "text",
      name: "employer",
      label: "Employer",
      required: true,
      showWhen: { field: "work", equals: "Employed" },
    },
    { kind: "nepali-date", name: "born", label: "Born" },
    { kind: "file", name: "photo", label: "Photo" },
    {
      kind: "group",
      name: "nominees",
      label: "Nominees",
      fields: [{ kind: "text", name: "name", label: "Name", required: true }],
    },
  ],
};

function readTestForm(): FormDefinition {
  const result = readFormDefinition(JSON.stringify(source));
  if (!result.ok) throw new Error(result.problem);
  return result.definition;
}

const definition = readTestForm();
const record = {
  fullName: "Name on record",
  email: "record@example.com",
  photo: "record.jpg",
  nominees: [{ name: "Nominee on record" }],
};

describe("loading client data", () => {
  test("fills an empty form", () => {
    const { values, filled } = mergeClientData(
      definition,
      emptyValues(definition),
      new Set(),
      record,
    );
    expect(values["fullName"]).toBe("Name on record");
    expect(values["nominees"]).toEqual([{ name: "Nominee on record" }]);
    expect(filled).toEqual(["fullName", "email", "nominees"]);
  });

  test("keeps what the user typed", () => {
    const typed = { ...emptyValues(definition), fullName: "Corrected name" };
    const { values, kept } = mergeClientData(definition, typed, new Set(["fullName"]), record);
    expect(values["fullName"]).toBe("Corrected name");
    expect(values["email"]).toBe("record@example.com");
    expect(kept).toEqual(["fullName"]);
  });

  test("never replaces an uploaded document", () => {
    const uploaded = { ...emptyValues(definition), photo: "my-photo.jpg" };
    const { values, kept } = mergeClientData(definition, uploaded, new Set(), record);
    expect(values["photo"]).toBe("my-photo.jpg");
    expect(kept).toEqual(["photo"]);
  });

  test("fills a field again after the user empties it", () => {
    const emptied = emptyValues(definition);
    const { values } = mergeClientData(definition, emptied, new Set(["fullName"]), record);
    expect(values["fullName"]).toBe("Name on record");
  });

  test("a second lookup updates its own data but not the user's", () => {
    const edited = new Set(["email"]);
    const first = mergeClientData(definition, emptyValues(definition), new Set(), record).values;
    const typed = { ...first, email: "mine@example.com" };
    const second = mergeClientData(definition, typed, edited, {
      ...record,
      fullName: "New name on record",
    });
    expect(second.values["fullName"]).toBe("New name on record");
    expect(second.values["email"]).toBe("mine@example.com");
  });

  test("ignores data of the wrong shape", () => {
    const { values } = mergeClientData(definition, emptyValues(definition), new Set(), {
      fullName: [{ name: "x" }],
      nominees: "text",
    });
    expect(values).toEqual(emptyValues(definition));
  });
});

describe("form rules", () => {
  test("checks only the fields that are shown", () => {
    const values = { ...emptyValues(definition), fullName: "A", nominees: [{ name: "B" }] };
    expect(checkValues(definition, { ...values, work: "Student" })).toEqual({});
    expect(checkValues(definition, { ...values, work: "Employed" })).toEqual({
      employer: "required",
    });
  });

  test("points at the row with the problem", () => {
    const values = {
      ...emptyValues(definition),
      fullName: "A",
      nominees: [{ name: "B" }, { name: "" }],
    };
    expect(checkValues(definition, values)).toEqual({ "nominees.1.name": "required" });
  });

  test("checks formats and Nepali dates", () => {
    const values = {
      ...emptyValues(definition),
      fullName: "A",
      nominees: [{ name: "B" }],
      email: "nope",
      born: "2083-13-01",
    };
    expect(checkValues(definition, values)).toEqual({ email: "email", born: "date" });
    expect(checkValues(definition, { ...values, email: "", born: "2050-01-32" })).toEqual({
      born: "date",
    });
  });

  test("shows a field only when its condition is met", () => {
    const employer = definition.fields[3];
    expect(employer && isVisible(employer, { work: "Employed" })).toBe(true);
    expect(employer && isVisible(employer, { work: "Student" })).toBe(false);
  });
});

describe("reading a form definition", () => {
  test.each([
    ["broken JSON", "{"],
    ["an unknown kind", JSON.stringify({ title: "A", fields: [{ kind: "colour" }] })],
    ["no fields", JSON.stringify({ title: "A", fields: [] })],
    [
      "the same name twice",
      JSON.stringify({ title: "A", fields: [source.fields[0], source.fields[0]] }),
    ],
  ])("explains %s", (_name, json) => {
    const result = readFormDefinition(json);
    expect(result.ok).toBe(false);
    expect(!result.ok && result.problem.length).toBeGreaterThan(0);
  });
});
