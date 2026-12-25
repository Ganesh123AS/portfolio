import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { DefinitionText } from "../use-definition";
import { DefinitionEditor } from "./definition-editor";

const definition: DefinitionText = {
  text: "{}",
  problem: undefined,
  canAddField: true,
  change: vi.fn<(text: string) => void>(),
  addField: vi.fn<() => void>(),
  restore: vi.fn<() => void>(),
};

test("passes on the JSON and the two shortcuts", async () => {
  renderOnSite(<DefinitionEditor definition={definition} />);
  const editor = screen.getByRole("textbox", { name: "Form definition in JSON" });
  await userEvent.type(editor, "x");
  expect(definition.change).toHaveBeenCalledWith("{}x");
  await userEvent.click(screen.getByRole("button", { name: "Add a PAN number field" }));
  expect(definition.addField).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "Restore the sample" }));
  expect(definition.restore).toHaveBeenCalledOnce();
});

test("shows what is wrong with broken JSON", () => {
  renderOnSite(
    <DefinitionEditor
      definition={{ ...definition, problem: "Unexpected end", canAddField: false }}
    />,
  );
  const editor = screen.getByRole("textbox", { name: "Form definition in JSON" });
  expect(editor).toHaveAttribute("aria-invalid", "true");
  expect(editor).toHaveAccessibleDescription(/last version that did.*Unexpected end/);
  expect(screen.getByRole("button", { name: "Add a PAN number field" })).toBeDisabled();
});
