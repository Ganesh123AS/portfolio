import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { NumberTile } from "./number-tile";

test("stands in its own column, with the lowest row at the bottom", () => {
  render(<NumberTile value={128} column={2} row={0} isChosen />);
  const face = screen.getByText("128");
  expect(face.parentElement).toHaveStyle({ transform: "translate(200%, 600%)" });
  expect(face).toHaveClass("outline-ink");
});
