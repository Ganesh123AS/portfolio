import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";
import { ZodError } from "zod";

import { cvFile } from "@/core/profile";
import { site as english } from "@/content/en/site";
import { site as nepali } from "@/content/ne/site";
import { pagePaths } from "@/content/page-paths";
import { pageNameFromPathname, pageNames } from "@/core/content/pages";
import { gameIds } from "@/core/games/games";
import { demoIds } from "@/core/lab/demos";
import { LocalContentRepository } from "@/infrastructure/content/local-content-repository";

const repository = new LocalContentRepository();

describe("content", () => {
  test.each(["en", "ne"] as const)(
    "professional work comes before personal work in %s",
    (locale) => {
      const work = repository
        .getPage(locale, "work")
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

  test("the home page highlights professional work only", () => {
    const { sections } = repository.getHomePage("en");
    expect(sections.map((section) => section.kind)).toEqual(["hero", "highlights"]);
    const highlights = sections.find((section) => section.kind === "highlights");
    const slugs = highlights?.content.projects.map((project) => project.slug);
    expect(slugs?.slice(0, 3)).toEqual([
      "core-banking-shell",
      "account-opening-video-kyc",
      "legal-remit",
    ]);
    expect(slugs).not.toContain("ordermesh");
  });

  test.each(pageNames)("the %s page has its own address and description", (name) => {
    expect(pagePaths).toContain(`/${name}`);
    expect(pageNameFromPathname(`/${name}`)).toBe(name);
    expect(pageNameFromPathname(`/${name}/`)).toBe(name);
    for (const locale of ["en", "ne"] as const) {
      expect(repository.getPage(locale, name).intro).not.toBe("");
    }
  });

  test.each(demoIds)("the %s demo has its own address and a description", (id) => {
    expect(pagePaths).toContain(`/lab/${id}`);
    for (const locale of ["en", "ne"] as const) {
      expect(repository.getDemo(locale, id)?.proves).not.toBe("");
    }
  });

  test("every page has its own search title and description with the full name", () => {
    const texts = [
      ...pageNames.map((name) => repository.getPage("en", name).search),
      ...demoIds.map((id) => repository.getDemo("en", id)?.search),
      ...gameIds.map((id) => repository.getGame("en", id)?.search),
      ...repository.listCaseStudySlugs().map((slug) => repository.getCaseStudy("en", slug)?.search),
    ];
    for (const search of texts) {
      expect(search?.title).toContain("Ganesh Bhatt");
      expect(search?.description).toContain("Ganesh Bhatt");
    }
    expect(new Set(texts.map((search) => search?.title)).size).toBe(texts.length);
    expect(new Set(texts.map((search) => search?.description)).size).toBe(texts.length);
  });

  test.each(gameIds)("the %s game has its own address and explains how to play", (id) => {
    expect(pagePaths).toContain(`/games/${id}`);
    for (const locale of ["en", "ne"] as const) {
      expect(repository.getGame(locale, id)?.how).not.toBe("");
    }
  });

  test("a demo that does not exist is undefined", () => {
    expect(repository.getDemo("en", "nothing")).toBeUndefined();
  });

  test("every link inside the content leads to a page that exists", () => {
    const known = new Set(pagePaths);
    const links = [...JSON.stringify(english).matchAll(/"to":"([^"]+)"/g)].map(([, to]) => to);
    expect(links.length).toBeGreaterThan(3);
    expect(links.filter((to) => to === undefined || !known.has(to))).toEqual([]);
  });

  test.each(["/", "/nothing", "/work/ordermesh"])("%s is not a main page", (path) => {
    expect(pageNameFromPathname(path)).toBeUndefined();
  });

  test("the home page leaves out the long case study text", () => {
    expect(JSON.stringify(repository.getHomePage("en"))).not.toContain("caseStudy");
    expect(JSON.stringify(repository.getPage("en", "work"))).not.toContain("caseStudy");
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
    ["a missing title", { ...english, home: { ...english.home, title: undefined } }],
    ["an unknown field", { ...english, extra: true }],
    ["an empty page", { ...english, home: { ...english.home, sections: [] } }],
    ["a missing page", { ...english, pages: { ...english.pages, skills: undefined } }],
    ["an insecure link", JSON.parse(JSON.stringify(english).replaceAll("https:", "http:"))],
  ])("%s stops the build", (_name, broken: unknown) => {
    expect(() => new LocalContentRepository({ en: broken, ne: nepali })).toThrow(ZodError);
  });
});
