import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

test("is a real table with a name, headers and cells", () => {
  render(
    <Table>
      <TableCaption>Transfers</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>100</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total 100</TableCell>
        </TableRow>
      </TableFooter>
    </Table>,
  );
  expect(screen.getByRole("table", { name: "Transfers" })).toBeVisible();
  expect(screen.getByRole("columnheader", { name: "Amount" })).toBeVisible();
  expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["100", "Total 100"]);
});
