import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

test("keeps its parts in order", () => {
  render(
    <Card data-testid="card" className="gap-3">
      <CardHeader>
        <CardTitle>Title</CardTitle>
        <CardDescription>Description</CardDescription>
        <CardAction>Action</CardAction>
      </CardHeader>
      <CardContent>Content</CardContent>
      <CardFooter>Footer</CardFooter>
    </Card>,
  );
  const card = screen.getByTestId("card");
  expect(card).toHaveTextContent("TitleDescriptionActionContentFooter");
  expect(card).toHaveClass("gap-3");
});
