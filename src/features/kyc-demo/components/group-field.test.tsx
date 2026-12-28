import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Controlled } from "@tests/support/controlled";
import { sampleField } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import type { GroupValues } from "@/core/kyc/form-values";
import { createFieldFactory } from "@/factories/field-factory";

import { RenderFieldContext } from "../render-field-context";
import { GroupField } from "./group-field";

const createField = createFieldFactory({
  text: ({ path, value, onChange }) => (
    <input
      aria-label={path}
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
      }}
    />
  ),
  select: () => null,
  "nepali-date": () => null,
  file: () => null,
  group: () => null,
});

const renderGroup = (start: GroupValues): void => {
  renderOnSite(
    <RenderFieldContext value={createField}>
      <Controlled start={start}>
        {(value, change) => (
          <GroupField
            path="nominees"
            field={sampleField("group")}
            value={value}
            problems={{}}
            mark={undefined}
            onChange={change}
          />
        )}
      </Controlled>
    </RenderFieldContext>,
  );
};

test("adds rows up to the limit", async () => {
  renderGroup([{ name: "First" }]);
  const add = screen.getByRole("button", { name: "Add another" });
  await userEvent.click(add);
  await userEvent.click(add);
  expect(screen.getAllByRole("group", { name: /Nominees, / })).toHaveLength(2);
  expect(add).toHaveAttribute("aria-disabled", "true");
  expect(add).toHaveAccessibleDescription("You can add up to 2.");
});

test("changes one row without touching the other", async () => {
  renderGroup([{ name: "First" }, { name: "Second" }]);
  await userEvent.type(screen.getByLabelText("nominees.1.name"), "!");
  expect(screen.getByLabelText("nominees.0.name")).toHaveValue("First");
  expect(screen.getByLabelText("nominees.1.name")).toHaveValue("Second!");
});

test("removes the right row and keeps keyboard focus", async () => {
  renderGroup([{ name: "First" }, { name: "Second" }]);
  await userEvent.click(screen.getByRole("button", { name: "Remove: Nominees, 1" }));
  expect(screen.getByLabelText("nominees.0.name")).toHaveValue("Second");
  expect(screen.getByRole("button", { name: "Add another" })).toHaveFocus();
  expect(screen.queryByRole("button", { name: /Remove/ })).not.toBeInTheDocument();
});
