import { type ComponentType, createElement, type ReactElement } from "react";

import type { SectionKind, SectionProps } from "@/core/content/types";
import { ErrorBoundary } from "@/shared/ui/error-boundary";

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
    return createElement(
      ErrorBoundary,
      { key: config.id },
      createElement(Section, { id: config.id, content: config.content }),
    );
  };
}
