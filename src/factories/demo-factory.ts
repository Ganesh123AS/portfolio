import { type ComponentType, createElement, lazy, type ReactElement } from "react";

import type { DemoId } from "@/core/lab/demos";

export type DemoLoader = () => Promise<ComponentType>;
export type CreateDemo = (id: DemoId) => ReactElement;

export function createDemoFactory(loaders: Readonly<Record<DemoId, DemoLoader>>): CreateDemo {
  const opened = new Map<DemoId, ComponentType>();

  return function createDemo(id) {
    const demo = opened.get(id) ?? lazy(async () => ({ default: await loaders[id]() }));
    opened.set(id, demo);
    return createElement(demo);
  };
}
