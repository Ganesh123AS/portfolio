import { render, type RenderResult } from "@testing-library/react";
import type { ComponentType, ReactElement } from "react";
import {
  createRoutesStub,
  type LoaderFunctionArgs,
  Meta,
  type MetaArgs,
  type MetaDescriptor,
  Outlet,
  type ShouldRevalidateFunctionArgs,
} from "react-router";

import * as caseStudy from "@/app/routes/case-study";
import * as demo from "@/app/routes/demo";
import * as home from "@/app/routes/home";
import * as notFound from "@/app/routes/not-found";
import * as layout from "@/app/routes/site-layout";
import * as sitePage from "@/app/routes/site-page";
import { pageNames } from "@/core/content/pages";
import { defaultLocale, type Locale } from "@/core/locale";
import { LanguageProvider } from "@/i18n/language-provider";
import { ThemeProvider } from "@/shared/theme";

type StubRoute = Parameters<typeof createRoutesStub>[0][number];

interface PageRenderer {
  render(props: object): ReactElement | null;
}

interface RouteModule {
  readonly default: PageRenderer["render"];
  readonly ErrorBoundary?: ComponentType;
  loader?(args: LoaderFunctionArgs): unknown;
  meta?(args: MetaArgs): MetaDescriptor[] | undefined;
  shouldRevalidate?(args: ShouldRevalidateFunctionArgs): boolean;
}

function toStub({ default: Component, ...module }: RouteModule, place: StubRoute): StubRoute {
  return { ...place, ...module, Component };
}

function Root(): ReactElement {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Meta />
        <Outlet />
      </LanguageProvider>
    </ThemeProvider>
  );
}

const Site = createRoutesStub([
  {
    id: "root",
    path: "/",
    Component: Root,
    children: [
      toStub(layout, {
        id: "layout",
        children: [
          toStub(home, { id: "home", index: true }),
          ...pageNames.map((name) => toStub(sitePage, { id: `page-${name}`, path: name })),
          toStub(caseStudy, { id: "case-study", path: "work/:slug" }),
          toStub(demo, { id: "demo", path: "lab/:slug" }),
          toStub(notFound, { id: "not-found", path: "*" }),
        ],
      }),
    ],
  },
]);

export function renderSite(path: string, locale: Locale = defaultLocale): RenderResult {
  document.documentElement.lang = locale;
  return render(<Site initialEntries={[path]} />);
}
