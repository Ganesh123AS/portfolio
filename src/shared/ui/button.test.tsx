import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { Button } from "./button";

test("can be pressed, unless it is disabled", async () => {
  const onClick = vi.fn<() => void>();
  render(
    <>
      <Button onClick={onClick}>Send</Button>
      <Button onClick={onClick} disabled>
        Wait
      </Button>
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  await userEvent.click(screen.getByRole("button", { name: "Wait" }));
  expect(onClick).toHaveBeenCalledOnce();
});

test("can look like a button and be a link", () => {
  render(
    <Button asChild variant="main" size="lg">
      <a href="/work">See my work</a>
    </Button>,
  );
  const link = screen.getByRole("link", { name: "See my work" });
  expect(link).toHaveAttribute("data-variant", "main");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("lets a caller replace a style instead of adding a second one", () => {
  render(<Button className="px-3">Small</Button>);
  expect(screen.getByRole("button")).toHaveClass("px-3");
  expect(screen.getByRole("button")).not.toHaveClass("px-5");
});
