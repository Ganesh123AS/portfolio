import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { Controlled } from "@tests/support/controlled";
import { sampleField } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { FileField } from "./file-field";

test("shows the chosen file, removes it again and never loses keyboard focus", async () => {
  renderOnSite(
    <Controlled start="">
      {(value, change) => (
        <FileField
          path="photo"
          field={sampleField("file")}
          value={value}
          problems={{}}
          mark={undefined}
          onChange={change}
        />
      )}
    </Controlled>,
  );
  const file = new File(["x"], "me.png", { type: "image/png" });
  await userEvent.upload(screen.getByLabelText(/Photo/), file);
  expect(screen.getByText("me.png")).toBeVisible();
  const remove = screen.getByRole("button", { name: "Remove me.png" });
  expect(remove).toHaveFocus();

  await userEvent.click(remove);
  expect(screen.queryByText("me.png")).not.toBeInTheDocument();
  expect(screen.getByLabelText(/Photo/)).toHaveFocus();
});
