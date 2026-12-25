import { type ComponentType, createElement, type ReactElement } from "react";

import type { SectionKind, SectionProps } from "@/core/content/types";

export type SectionRegistry<Kinds extends SectionKind> = {
  readonly [K in Kinds]: ComponentType<SectionProps<K>>;
};

export type CreateSection<Kinds extends SectionKind> = <K extends Kinds>(
  config: { readonly kind: K } & SectionProps<K>,
) => ReactElement;

export function createSectionFactory<Kinds extends SectionKind>(
  registry: SectionRegistry<Kinds>,
): CreateSection<Kinds> {
  return function createSection<K extends Kinds>(
    config: { readonly kind: K } & SectionProps<K>,
  ): ReactElement {
    const Section: ComponentType<SectionProps<K>> = registry[config.kind];
    return createElement(Section, { key: config.id, id: config.id, content: config.content });
  };
}
