import { type ComponentType, createElement, type ReactElement } from "react";

import type { SectionKind, SectionProps } from "@/core/content/types";

export type SectionRegistry = {
  readonly [K in SectionKind]: ComponentType<SectionProps<K>>;
};

export type CreateSection = <K extends SectionKind>(
  config: { readonly kind: K } & SectionProps<K>,
) => ReactElement;

export function createSectionFactory(registry: SectionRegistry): CreateSection {
  return function createSection<K extends SectionKind>(
    config: { readonly kind: K } & SectionProps<K>,
  ): ReactElement {
    const Section: ComponentType<SectionProps<K>> = registry[config.kind];
    return createElement(Section, { key: config.id, id: config.id, content: config.content });
  };
}
