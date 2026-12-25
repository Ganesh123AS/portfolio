import type { ShortProject } from "@/core/content/types";

export const flyLumbini: ShortProject = {
  tier: "short",
  slug: "fly-lumbini",
  name: "Fly Lumbini",
  summary: "A public tourism website for flights, hotels and holidays.",
  status: "live-site",
  role: "Frontend Developer",
  stack: [],
  links: [{ kind: "site", href: "https://flylumbini.com/" }],
};

export const brokerOffice: ShortProject = {
  tier: "short",
  slug: "broker-office-management",
  name: "Broker office management system (BOM)",
  summary:
    "Back-office and KYC screens for stockbrokers, tied to Nepal Stock Exchange operations: forms, data tables and status screens.",
  status: "private-work",
  role: "React Developer",
  organisation: "dghub.io",
  dates: "May 2023 to May 2024",
  stack: ["React", "React Query", "Styled Components", "Material React Table"],
  links: [],
};

export const portfolioManagement: ShortProject = {
  ...brokerOffice,
  slug: "portfolio-management-system",
  name: "Portfolio management system (PMS)",
  summary: "Portfolio management for the share market, part of the software used by stockbrokers.",
};

export const hrms: ShortProject = {
  ...brokerOffice,
  slug: "hrms",
  name: "HR management system (HRMS)",
  summary: "The HR tools that belong to the same software for broker offices.",
};

export const projectManagement: ShortProject = {
  tier: "short",
  slug: "project-management-system",
  name: "Project management system (PMS)",
  summary:
    "An internal tool for tasks, documents, approvals, role-based access, notifications and team messaging.",
  status: "private-work",
  role: "Frontend Developer",
  stack: ["React", "Next.js", "TypeScript"],
  links: [],
};
