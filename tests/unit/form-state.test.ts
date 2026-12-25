import { describe, expect, test } from "vitest";

import { addField, readFormDefinition } from "@/core/kyc/form-definition";
import {
  type FormAction,
  type FormState,
  startForm,
  updateForm,
  visibleValues,
} from "@/core/kyc/form-state";

import { sampleForm } from "../support/fixtures";

function run(...actions: readonly FormAction[]): FormState {
  return actions.reduce(updateForm, startForm(sampleForm));
}

const type = (name: string, value: string): FormAction => ({ kind: "change", name, value });
const record = { fullName: "Name on record", work: "Employed", employer: "Sample Traders" };
const load: FormAction = { kind: "client-data", record };

describe("the state of the KYC form", () => {
  test("remembers what the client record filled and what it left alone", () => {
    const form = run(type("fullName", "My name"), load);
    expect(form.values["fullName"]).toBe("My name");
    expect(form.values["employer"]).toBe("Sample Traders");
    expect(form.marks).toEqual({ fullName: "kept", work: "filled", employer: "filled" });
    expect(form.loaded).toEqual({ filled: ["work", "employer"], kept: ["fullName"] });
  });

  test("an edit after the lookup belongs to the user", () => {
    const form = run(load, type("employer", "My employer"), load);
    expect(form.values["employer"]).toBe("My employer");
    expect(form.marks["employer"]).toBe("kept");
  });

  test("an edit clears the problem of that field only", () => {
    const form = run({ kind: "check" }, type("fullName", "A"));
    expect(form.problems).toEqual({ "nominees.0.name": "required" });
    expect(run({ kind: "check" }).isComplete).toBe(false);
  });

  test("is complete only until the next edit", () => {
    const nominees: FormAction = { kind: "change", name: "nominees", value: [{ name: "B" }] };
    const complete = run(type("fullName", "A"), nominees, { kind: "check" });
    expect(complete.isComplete).toBe(true);
    expect(updateForm(complete, type("fullName", "C")).isComplete).toBe(false);
  });

  test("a new definition keeps the answers that still fit", () => {
    const [name, ...others] = sampleForm.fields;
    if (name === undefined) throw new Error("The sample has no fields");
    const fields = [name, { kind: "text", name: "nominees", label: "Nominees" } as const];
    const check = readFormDefinition(JSON.stringify({ title: "New", fields }));
    if (!check.ok) throw new Error(check.problem);
    const form = updateForm(run(type("fullName", "A")), {
      kind: "define",
      definition: check.definition,
    });
    expect(others.length).toBeGreaterThan(0);
    expect(form.values).toEqual({ fullName: "A", nominees: "" });
  });

  test("hidden answers are not part of the result", () => {
    expect(visibleValues(run(load, type("work", "Student")))).not.toHaveProperty("employer");
    expect(visibleValues(run(load))).toHaveProperty("employer", "Sample Traders");
  });

  test("a field can be added to the JSON", () => {
    const text = addField(JSON.stringify(sampleForm), { kind: "text", name: "pan", label: "PAN" });
    const check = readFormDefinition(text);
    expect(check.ok && check.definition.fields.at(-1)?.name).toBe("pan");
  });
});
