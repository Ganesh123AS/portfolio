import type { PageSectionKind } from "@/core/content/types";
import { createSectionFactory } from "@/factories/section-factory";
import { Approach } from "@/features/approach";
import { Contact } from "@/features/contact";
import { Experience } from "@/features/experience";
import { Games } from "@/features/games";
import { Lab } from "@/features/lab";
import { Skills } from "@/features/skills";
import { Work } from "@/features/work";

export const createPageSection = createSectionFactory<PageSectionKind>({
  work: Work,
  lab: Lab,
  games: Games,
  experience: Experience,
  approach: Approach,
  skills: Skills,
  contact: Contact,
});
