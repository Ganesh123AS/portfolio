import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { emptyFeed, type FeedState } from "@/core/transactions/transactions";

import { ConnectionBar } from "./connection-bar";

const [onDrop, onReconnect, onTogglePause] = [
  vi.fn<() => void>(),
  vi.fn<() => void>(),
  vi.fn<() => void>(),
];

const renderBar = (feed: Partial<FeedState>, isPaused = false): void => {
  renderOnSite(
    <ConnectionBar
      feed={{ ...emptyFeed, ...feed }}
      isPaused={isPaused}
      onDrop={onDrop}
      onReconnect={onReconnect}
      onTogglePause={onTogglePause}
    />,
  );
};

test("a live connection can be dropped or paused", async () => {
  renderBar({ connection: "live" });
  expect(screen.getByRole("status")).toHaveTextContent("Live");
  await userEvent.click(screen.getByRole("button", { name: "Drop the connection" }));
  expect(onDrop).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "Pause updates" }));
  expect(onTogglePause).toHaveBeenCalledOnce();
});

test("an offline table says that its figures may be old", async () => {
  renderBar({ connection: "offline" });
  expect(screen.getByRole("status")).toHaveTextContent(/may be out of date/);
  await userEvent.click(screen.getByRole("button", { name: "Reconnect now" }));
  expect(onReconnect).toHaveBeenCalledOnce();
});

test("nothing can be dropped while it reconnects", async () => {
  onDrop.mockClear();
  renderBar({ connection: "reconnecting" });
  const button = screen.getByRole("button", { name: "Drop the connection" });
  expect(button).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(button);
  expect(onDrop).not.toHaveBeenCalled();
});

test("tells how much was missed, and shows when it is paused", () => {
  renderBar({ connection: "live", caughtUp: 7 });
  expect(screen.getByRole("status")).toHaveTextContent(/Live again\. 7 changes/);
});

test("shows that the updates are paused", () => {
  renderBar({ connection: "live" }, true);
  expect(screen.getByRole("status")).toHaveTextContent("Paused");
  expect(screen.getByRole("button", { name: "Resume updates" })).toBeVisible();
});
