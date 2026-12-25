import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { ProjectDrawing } from "./project-drawing";

test.each(["legal-remit", "a-new-project"])("%s always has a picture", (slug) => {
  const { container } = render(<ProjectDrawing slug={slug} />);
  expect(container.querySelectorAll("svg")).toHaveLength(1);
});
