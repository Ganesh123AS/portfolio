import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { Guilloche, type GuillocheProps } from "./guilloche";

const draw = (props: GuillocheProps): SVGSVGElement => {
  const picture = render(<Guilloche {...props} />).container.querySelector("svg");
  if (picture === null) throw new Error("Nothing was drawn");
  return picture;
};

const readShape = (picture: SVGSVGElement): (string | null)[] => {
  return [...picture.querySelectorAll("path")].map((path) => path.getAttribute("d"));
};

test("the same name always gives the same pattern, and another name another one", () => {
  const first = readShape(draw({ seed: "sample-bank" }));
  expect(readShape(draw({ seed: "sample-bank" }))).toEqual(first);
  expect(readShape(draw({ seed: "sample-travel" }))).not.toEqual(first);
});

test("is decoration that screen readers skip", () => {
  expect(draw({ seed: "sample-bank" })).toHaveAttribute("aria-hidden", "true");
});

test("is finer when large and draws itself only when asked", () => {
  const small = draw({ seed: "sample-bank" });
  const large = draw({ seed: "sample-bank", detail: "large", isDrawn: true });
  expect(large.querySelectorAll("use").length).toBeGreaterThan(
    small.querySelectorAll("use").length,
  );
  expect(large.querySelector(".guilloche-line")).not.toBeNull();
  expect(small.querySelector(".guilloche-line")).toBeNull();
});
