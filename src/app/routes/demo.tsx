import type { ReactElement } from "react";
import { data, type ShouldRevalidateFunctionArgs } from "react-router";

import { demoReader } from "@/composition/content";
import type { Demo as DemoContent } from "@/core/content/types";
import { defaultLocale, type InEveryLocale, inEveryLocale } from "@/core/locale";
import { DemoPage } from "@/features/lab";
import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";
import { useLocale } from "@/i18n/use-locale";

import { createDemo } from "../demos";
import { buildMeta, hiddenPageMeta } from "../seo";
import { toPageTitle, usePageTitle } from "../use-page-title";
import type { Route } from "./+types/demo";

interface LocalDemo {
  readonly demo: DemoContent;
  readonly messages: ReturnType<typeof loadMessages>;
}

interface DemoData {
  readonly content: InEveryLocale<LocalDemo>;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ params }: Route.LoaderArgs): DemoData {
  return {
    content: inEveryLocale((locale) => {
      const demo = demoReader.getDemo(locale, params.slug);
      if (demo === undefined) throw data(null, { status: 404 });
      return { demo, messages: loadMessages(locale, ["common", "lab"]) };
    }),
  };
}

export function shouldRevalidate({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs): boolean {
  return currentUrl.pathname !== nextUrl.pathname;
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const { demo } = loaderData.content[defaultLocale];
  return buildMeta({
    path: `/lab/${demo.slug}`,
    title: toPageTitle(demo.name),
    description: demo.proves,
    kind: "page",
  });
}

export default function Demo({ loaderData }: Route.ComponentProps): ReactElement {
  const locale = useLocale();
  const { demo, messages } = loaderData.content[locale];
  usePageTitle(toPageTitle(demo.name));
  return (
    <I18nProvider locale={locale} messages={messages}>
      <DemoPage key={`${locale}-${demo.slug}`} demo={demo}>
        {createDemo(demo.slug)}
      </DemoPage>
    </I18nProvider>
  );
}
