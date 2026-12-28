import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { beforeEach, expect, test } from "vitest";

import { ThemeProvider, themes, useTheme } from "@/shared/theme";

const Probe = (): ReactElement => {
  const { theme, colors, setTheme } = useTheme();
  return (
    <button
      onClick={() => {
        setTheme(theme === "dark" ? "light" : "dark");
      }}
    >
      {theme} {colors.paper}
    </button>
  );
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
});

test("starts dark", () => {
  expect(screen.getByRole("button")).toHaveTextContent(`dark ${themes.dark.paper}`);
});

test("switches to light and remembers it", async () => {
  await userEvent.click(screen.getByRole("button"));
  expect(await screen.findByText(`light ${themes.light.paper}`)).toBeVisible();
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
  expect(localStorage.getItem("theme")).toBe("light");
});
