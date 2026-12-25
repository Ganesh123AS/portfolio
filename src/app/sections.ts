import { createSectionFactory } from "@/factories/section-factory";
import { Approach } from "@/features/approach";
import { Contact } from "@/features/contact";
import { Experience } from "@/features/experience";
import { Hero } from "@/features/hero";
import { Lab } from "@/features/lab";
import { Skills } from "@/features/skills";
import { Highlights, Work } from "@/features/work";

export const createSection = createSectionFactory({
  hero: Hero,
  highlights: Highlights,
  work: Work,
  lab: Lab,
  experience: Experience,
  approach: Approach,
  skills: Skills,
  contact: Contact,
});
