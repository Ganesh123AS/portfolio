import { expect, test } from "vitest";

import { buildCareerScale } from "@/features/experience/career-scale";
import { currentJob } from "@tests/support/fixtures";

test("draws every job to scale, up to this month", () => {
  const { bars, years } = buildCareerScale(
    [
      { ...currentJob, start: "2025-01" },
      { ...currentJob, start: "2024-01", end: "2025-01" },
    ],
    new Date(2025, 11, 25),
  );
  expect(bars).toEqual([
    { left: 50, width: 50 },
    { left: 0, width: 50 },
  ]);
  expect(years).toEqual([
    { year: 2024, left: 0 },
    { year: 2025, left: 50 },
  ]);
});
