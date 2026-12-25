import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { ArchitectureDiagram } from "./architecture-diagram";

test("draws the boxes in order and describes the picture in words", () => {
  render(
    <ArchitectureDiagram
      diagram={{
        summary: "The form asks the server.",
        rows: [
          { boxes: [{ name: "Form", note: "In the browser" }], leadsTo: "Asks" },
          { boxes: [{ name: "Server" }] },
        ],
      }}
    />,
  );
  const figure = screen.getByRole("figure");
  expect(figure).toHaveTextContent(/Form.*In the browser.*Asks.*Server/);
  expect(screen.getByText("The form asks the server.").tagName).toBe("FIGCAPTION");
});
