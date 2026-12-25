import type { ReactElement } from "react";
import { data, type ShouldRevalidateFunctionArgs } from "react-router";

import { demoReader } from "@/composition/content";
import type { Demo as DemoContent } from "@/core/content/types";
import { type Locale, localeFromPathname } from "@/core/locale";
import { DemoPage } from "@/features/lab";
import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";

import { createDemo } from "../demos";
import { buildMeta, hiddenPageMeta } from "../seo";
import type { Route } from "./+types/demo";

interface DemoData {
  readonly locale: Locale;
  readonly demo: DemoContent;
  readonly messages: ReturnType<typeof loadMessages>;
}

export { RouteError as ErrorBoundary } from "@/features/shell";

export function loader({ url, params }: Route.LoaderArgs): DemoData {
  const locale = localeFromPathname(url.pathname);
  const demo = demoReader.getDemo(locale, params.slug);
  if (demo === undefined) throw data(null, { status: 404 });
  return { locale, demo, messages: loadMessages(locale, ["common", "lab"]) };
}

export function shouldRevalidate({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs): boolean {
  return currentUrl.pathname !== nextUrl.pathname;
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  if (loaderData === undefined) return hiddenPageMeta;
  const { locale, demo } = loaderData;
  return buildMeta({
    locale,
    path: `/lab/${demo.slug}`,
    title: `${demo.name} | Ganesh Bhatt`,
    description: demo.proves,
    kind: "page",
  });
}

export default function Demo({ loaderData }: Route.ComponentProps): ReactElement {
  const { locale, demo, messages } = loaderData;
  return (
    <I18nProvider locale={locale} messages={messages}>
      <DemoPage key={`${locale}-${demo.slug}`} demo={demo}>
        {createDemo(demo.slug)}
      </DemoPage>
    </I18nProvider>
  );
}
