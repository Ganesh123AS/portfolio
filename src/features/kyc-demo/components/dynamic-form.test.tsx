import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { sampleForm } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { type FormState, startForm, updateForm } from "@/core/kyc/form-state";
import type { FieldValue } from "@/core/kyc/form-values";

import { fieldId } from "../field-id";
import { RenderFieldContext } from "../render-field-context";
import { DynamicForm } from "./dynamic-form";

const onChange = vi.fn<(name: string, value: FieldValue) => void>();
const onCheck = vi.fn<() => void>();

const renderForm = (form: FormState): void => {
  renderOnSite(
    <RenderFieldContext value={({ path }) => <input key={path} id={fieldId(path)} name={path} />}>
      <DynamicForm form={form} onChange={onChange} onCheck={onCheck} />
    </RenderFieldContext>,
  );
};

const listFields = (): (string | null)[] =>
  screen.getAllByRole("textbox").map((input) => input.getAttribute("name"));

test("shows a conditional field only when its condition is met", () => {
  const form = startForm(sampleForm);
  renderForm(form);
  expect(listFields()).toEqual(["fullName", "work", "born", "photo", "nominees"]);
});

test("shows the employer once the client is employed", () => {
  renderForm(
    updateForm(startForm(sampleForm), { kind: "change", name: "work", value: "Employed" }),
  );
  expect(listFields()).toContain("employer");
});

test("moves to the first problem", async () => {
  renderForm(startForm(sampleForm));
  await userEvent.click(screen.getByRole("button", { name: "Check the application" }));
  expect(onCheck).toHaveBeenCalledOnce();
  expect(screen.getAllByRole("textbox")[0]).toHaveFocus();
});

test("shows the collected data and says that nothing was sent", () => {
  renderForm({ ...startForm(sampleForm), values: { fullName: "Sita" }, isComplete: true });
  expect(screen.getByRole("status")).toHaveTextContent(/The application is complete/);
  expect(screen.getByRole("status")).toHaveTextContent(/Nothing was sent.*"fullName": "Sita"/);
});
