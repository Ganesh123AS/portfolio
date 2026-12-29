import dynamic from "next/dynamic";

import type { PageSectionKind } from "@/core/content/types";
import { createSectionFactory } from "@/factories/section-factory";

export const createPageSection = createSectionFactory<PageSectionKind>({
  work: dynamic(async () => (await import("@/features/work")).Work),
  lab: dynamic(async () => (await import("@/features/lab")).Lab),
  games: dynamic(async () => (await import("@/features/games")).Games),
  experience: dynamic(async () => (await import("@/features/experience")).Experience),
  approach: dynamic(async () => (await import("@/features/approach")).Approach),
  skills: dynamic(async () => (await import("@/features/skills")).Skills),
  contact: dynamic(async () => (await import("./contact-section")).ContactSection),
});
