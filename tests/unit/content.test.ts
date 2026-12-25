import { describe, expect, test } from "vitest";
import { ZodError } from "zod";

import { homePage as english } from "@/content/en/home";
import { homePage as nepali } from "@/content/ne/home";
import { LocalContentRepository } from "@/infrastructure/content/local-content-repository";

const repository = new LocalContentRepository();

describe("content", () => {
  test("OrderMesh leads the work section", () => {
    const work = repository.getHomePage("en").sections.find((section) => section.kind === "work");
    expect(work?.kind === "work" && work.content.projects[0]?.slug).toBe("ordermesh");
  });

  test("the home page leaves out the long case study text", () => {
    expect(JSON.stringify(repository.getHomePage("en"))).not.toContain("caseStudy");
  });

  test("every case study exists in both languages", () => {
    const slugs = repository.listCaseStudySlugs();
    expect(slugs).toEqual([
      "ordermesh",
      "core-banking-shell",
      "account-opening-video-kyc",
      "legal-remit",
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
