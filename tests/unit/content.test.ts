import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";
import { ZodError } from "zod";

import { cvFile } from "@/content/cv";
import { homePage as english } from "@/content/en/home";
import { homePage as nepali } from "@/content/ne/home";
import { LocalContentRepository } from "@/infrastructure/content/local-content-repository";

const repository = new LocalContentRepository();

describe("content", () => {
  test.each(["en", "ne"] as const)(
    "professional work comes before personal work in %s",
    (locale) => {
      const work = repository
        .getHomePage(locale)
        .sections.find((section) => section.kind === "work");
      const projects = work?.kind === "work" ? work.content.projects : [];
      const isPersonal = projects.map(({ status }) =>
        ["public-code", "in-development"].includes(status),
      );
      expect(projects[0]?.slug).toBe("core-banking-shell");
      expect(isPersonal).toEqual([...isPersonal].sort((a, b) => Number(a) - Number(b)));
    },
  );

  test("the CV behind the download buttons is a real PDF without a phone link", () => {
    const file = readFileSync(`public${cvFile}`);
    expect(file.subarray(0, 5).toString()).toBe("%PDF-");
    expect(file.toString("latin1")).not.toMatch(/tel:/);
  });

  test("the home page leaves out the long case study text", () => {
    expect(JSON.stringify(repository.getHomePage("en"))).not.toContain("caseStudy");
  });

  test("every case study exists in both languages", () => {
    const slugs = repository.listCaseStudySlugs();
    expect(slugs).toEqual([
      "core-banking-shell",
      "account-opening-video-kyc",
      "legal-remit",
      "ordermesh",
    ]);
    for (const slug of slugs) {
      expect(repository.getCaseStudy("en", slug)?.slug).toBe(slug);
      expect(repository.getCaseStudy("ne", slug)?.slug).toBe(slug);
    }
  });

  test("an unknown case study is undefined", () => {
    expect(repository.getCaseStudy("en", "nothing")).toBeUndefined();
  });

  test.each([
    ["a missing title", { ...english, title: undefined }],
    ["an unknown field", { ...english, extra: true }],
    ["an empty page", { ...english, sections: [] }],
    ["an insecure link", JSON.parse(JSON.stringify(english).replaceAll("https:", "http:"))],
  ])("%s stops the build", (_name, broken: unknown) => {
    expect(() => new LocalContentRepository({ en: broken, ne: nepali })).toThrow(ZodError);
  });
});
