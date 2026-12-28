import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { bankProject } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { CaseStudyPage } from "./case-study-page";

const next = { ...bankProject, slug: "next-project", name: "Next project" };

const readParts = (): (string | null)[] => {
  return screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
};

test("tells the whole story of private work without links", () => {
  renderOnSite(<CaseStudyPage project={bankProject} next={next} />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sample bank");
  expect(screen.getByText("React Developer, Sample company")).toBeVisible();
  expect(readParts()).toEqual([
    "The problem",
    "The hardest part",
    "How it works",
    "What I did",
    "What I would change now",
    "Links",
  ]);
  expect(screen.getByText(/Private client work/)).toBeVisible();
});

test("leaves out the parts that have no content and shows public links", () => {
  renderOnSite(
    <CaseStudyPage
      project={{
        ...bankProject,
        caseStudy: { problem: ["Only the problem."] },
        links: [{ kind: "source", href: "https://code.example.com/" }],
      }}
      next={next}
    />,
  );
  expect(readParts()).toEqual(["The problem", "Links"]);
  expect(screen.getByRole("link", { name: "Source code" })).toHaveAttribute(
    "href",
    "https://code.example.com/",
  );
  expect(screen.queryByText(/Private client work/)).not.toBeInTheDocument();
});

test("links to the demo that shows the same idea", () => {
  renderOnSite(<CaseStudyPage project={{ ...bankProject, demo: "kyc-form" }} next={next} />);
  expect(screen.getByRole("link", { name: "Try the demo: Sample bank" })).toHaveAttribute(
    "href",
    "/lab/kyc-form",
  );
});

test("leads back to all work and on to the next case study", () => {
  renderOnSite(<CaseStudyPage project={bankProject} next={next} />, { locale: "ne" });
  expect(screen.getByRole("link", { name: /Next project/ })).toHaveAttribute(
    "href",
    "/work/next-project",
  );
  expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", "/work");
});
