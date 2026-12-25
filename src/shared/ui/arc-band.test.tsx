import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { ArcBand } from "./arc-band";

test("is decoration that screen readers skip", () => {
  const { container } = render(<ArcBand words={["React", "TypeScript"]} />);
  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  expect(container).toHaveTextContent("React / TypeScript");
});
