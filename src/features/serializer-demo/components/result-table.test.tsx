import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { makeRoundTrip } from "@/core/serializer/round-trip";

import { serializers } from "../serializers";
import { ResultTable } from "./result-table";

test("compares both serializers for each value", () => {
  const fields = { average: Number.NaN };
  renderOnSite(
    <ResultTable
      fields={fields}
      trips={{
        json: makeRoundTrip(serializers.json, fields),
        delite: makeRoundTrip(serializers.delite, fields),
      }}
    />,
  );
  const cells = screen.getAllByRole("cell").map((cell) => cell.textContent);
  expect(cells).toEqual(["Changednull", "Same"]);
});
