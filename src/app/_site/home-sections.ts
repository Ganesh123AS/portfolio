import type { HomeSectionKind } from "@/core/content/types";
import { createSectionFactory } from "@/factories/section-factory";
import { Hero } from "@/features/hero";
import { Highlights } from "@/features/work";

export const createHomeSection = createSectionFactory<HomeSectionKind>({
  hero: Hero,
  highlights: Highlights,
});
