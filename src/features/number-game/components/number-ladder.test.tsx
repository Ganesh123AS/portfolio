import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { NumberLadder } from "./number-ladder";

test("lights one step for every number reached on the way to 2048", () => {
  const { container } = render(<NumberLadder highest={16} />);
  expect(container.querySelectorAll("li")).toHaveLength(11);
  expect(container.querySelectorAll("[data-reached=true]")).toHaveLength(4);
});
