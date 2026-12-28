import { type ComponentType, createElement, lazy, type ReactElement } from "react";

export type ComponentLoader = () => Promise<ComponentType>;
export type CreateLazy<Id extends string> = (id: Id) => ReactElement;

export function createLazyFactory<Id extends string>(
  loaders: Readonly<Record<Id, ComponentLoader>>,
): CreateLazy<Id> {
  const opened = new Map<Id, ComponentType>();

  return function createLazy(id) {
    const component = opened.get(id) ?? lazy(async () => ({ default: await loaders[id]() }));
    opened.set(id, component);
    return createElement(component);
  };
}
