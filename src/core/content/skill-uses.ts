import type { Job, ProjectSummary, SkillUse, SkillUses } from "./types";

const otherNames = new Map<string, string>([
  ["React.js", "React"],
  ["TanStack Query", "React Query"],
  ["JavaScript (ES6+)", "JavaScript"],
  ["Express.js", "Express"],
  ["Firebase push notifications", "Firebase"],
]);

function findUses(
  skill: string,
  jobs: readonly Job[],
  projects: readonly ProjectSummary[],
): readonly SkillUse[] {
  const name = otherNames.get(skill) ?? skill;
  return [
    ...jobs
      .filter((job) => job.stack.includes(name))
      .map((job): SkillUse => ({ kind: "job", name: job.company, to: "/experience" })),
    ...projects
      .filter((project) => project.stack.includes(name))
      .map((project): SkillUse => {
        const to: SkillUse["to"] =
          project.tier === "case-study" ? `/work/${project.slug}` : "/work";
        return { kind: "project", name: project.name, to };
      }),
  ];
}

export function mapSkillUses(
  skills: readonly string[],
  jobs: readonly Job[],
  projects: readonly ProjectSummary[],
): SkillUses {
  return Object.fromEntries(skills.map((skill) => [skill, findUses(skill, jobs, projects)]));
}
