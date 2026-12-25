import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { IntroCurtain } from "./intro-curtain";

test("is a moving copy of the name that screen readers skip", () => {
  const { container } = render(<IntroCurtain name="Ganesh Bhatt" />);
  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  expect(container).toHaveTextContent("Ganesh Bhatt");
});
