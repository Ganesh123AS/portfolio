import { expect, test } from "vitest";

import { mapSkillUses } from "@/core/content/skill-uses";
import { currentJob, libraryProject, officeProject } from "@tests/support/fixtures";

test("finds the jobs and projects behind a skill, also under its other name", () => {
  const uses = mapSkillUses(
    ["React.js", "TypeScript", "MySQL"],
    [currentJob],
    [officeProject, libraryProject],
  );
  expect(uses["React.js"]?.map((use) => use.name)).toEqual(["Sample company", "Sample office"]);
  expect(uses["TypeScript"]).toEqual([{ kind: "project", name: "sample-library", to: "/work" }]);
  expect(uses["MySQL"]).toEqual([]);
});
