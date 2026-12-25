import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Badge } from "./badge";

test("is a span that can become a link", () => {
  render(
    <>
      <Badge variant="outline">Private</Badge>
      <Badge asChild>
        <a href="/work">Work</a>
      </Badge>
    </>,
  );
  expect(screen.getByText("Private").tagName).toBe("SPAN");
  expect(screen.getByText("Private")).toHaveAttribute("data-variant", "outline");
  expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("data-slot", "badge");
});
