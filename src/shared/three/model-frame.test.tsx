import { fireEvent, render, screen } from "@testing-library/react";
import { type ReactElement, useEffect } from "react";
import { expect, test, vi } from "vitest";

import { setInView, setReducedMotion } from "@tests/support/browser";

import { ModelFrame } from "./model-frame";
import type { SceneProps } from "./scene-props";

vi.mock("./computer-scene", () => ({
  default: function FakeScene({ onReady }: SceneProps): ReactElement {
    useEffect(onReady, [onReady]);
    return <p>Live scene</p>;
  },
}));

const getFrame = (): HTMLElement => screen.getByRole("img", { name: "A computer" });

test("starts as a still image and goes live after the first action", async () => {
  render(<ModelFrame model="computer" label="A computer" />);
  setInView(true);
  expect(getFrame().querySelector("img")).toHaveAttribute("src", "/models/computer.webp");
  expect(screen.queryByText("Live scene")).not.toBeInTheDocument();

  fireEvent.pointerMove(window);
  expect(await screen.findByText("Live scene")).toBeInTheDocument();
  await vi.waitFor(() => {
    expect(getFrame()).toHaveAttribute("data-ready", "true");
  });
});

test("does not load the scene while it is out of view", () => {
  render(<ModelFrame model="computer" label="A computer" />);
  setInView(false);
  fireEvent.pointerMove(window);
  expect(screen.queryByText("Live scene")).not.toBeInTheDocument();
  expect(getFrame()).toHaveAttribute("data-ready", "false");
});

test("stays still for people who prefer less motion", () => {
  setReducedMotion(true);
  render(<ModelFrame model="computer" label="A computer" />);
  setInView(true);
  fireEvent.pointerMove(window);
  expect(screen.queryByText("Live scene")).not.toBeInTheDocument();
});
