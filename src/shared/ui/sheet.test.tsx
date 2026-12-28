import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

test("opens from its button, names itself and closes in three ways", async () => {
  render(
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent side="left" closeLabel="Close it">
        <SheetHeader>
          <SheetTitle>Panel</SheetTitle>
          <SheetDescription>More pages</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>,
  );
  const open = async (): Promise<void> => {
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog", { name: "Panel" })).toHaveAccessibleDescription("More pages");
  };
  await open();
  await userEvent.click(screen.getByRole("button", { name: "Close it" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await open();
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await open();
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
