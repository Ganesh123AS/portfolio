import type { MetaDescriptor } from "react-router";

import { type Locale, locales, localizePath } from "@/core/locale";
import { defaultTheme, themes } from "@/shared/theme";

export const siteUrl = "https://bhattganesh.com.np";
const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

export const hiddenPageMeta: MetaDescriptor[] = [
  { title: "Ganesh Bhatt" },
  { name: "robots", content: "noindex" },
];

export interface PageSeo {
  readonly locale: Locale;
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly kind: "profile" | "page" | "article";
}

type JsonLd = Readonly<Record<string, unknown>>;

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).href;
}

function describePerson(): JsonLd {
  return {
    "@type": "Person",
    "@id": personId,
    name: "Ganesh Bhatt",
    url: absoluteUrl("/"),
    jobTitle: "Frontend Developer",
    address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
    sameAs: ["https://github.com/Ganesh123AS"],
    knowsLanguage: [...locales],
    knowsAbout: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Micro-frontends",
      "KYC",
      "Core banking",
      "Remittance",
      "Tailwind CSS",
      "Three.js",
    ],
  };
}

function describePage(page: PageSeo): JsonLd {
  const url = absoluteUrl(localizePath(page.path, page.locale));
  const website: JsonLd = {
    "@type": "WebSite",
    "@id": websiteId,
    url: absoluteUrl("/"),
    name: "Ganesh Bhatt",
    inLanguage: [...locales],
    publisher: { "@id": personId },
  };
  const person = { "@id": personId };
  const contents: Readonly<Record<PageSeo["kind"], JsonLd>> = {
    profile: { "@type": "ProfilePage", mainEntity: person },
    page: { "@type": "WebPage", about: person },
    article: { "@type": "Article", author: person },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      describePerson(),
      {
        ...contents[page.kind],
        "@id": url,
        url,
        name: page.title,
        headline: page.title,
        description: page.description,
        inLanguage: page.locale,
        isPartOf: { "@id": websiteId },
      },
    ],
  };
}

export function buildMeta(page: PageSeo): MetaDescriptor[] {
  const url = absoluteUrl(localizePath(page.path, page.locale));
  const image = absoluteUrl(`/social-${page.locale}.jpg`);
  return [
    { title: page.title },
    { name: "description", content: page.description },
    { name: "author", content: "Ganesh Bhatt" },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { name: "theme-color", content: themes[defaultTheme].paper },
    { tagName: "link", rel: "canonical", href: url },
    ...locales.map((locale) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: locale,
      href: absoluteUrl(localizePath(page.path, locale)),
    })),
    {
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: absoluteUrl(page.path),
    },
    { property: "og:type", content: page.kind === "article" ? "article" : "website" },
    { property: "og:site_name", content: "Ganesh Bhatt" },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:url", content: url },
    { property: "og:locale", content: page.locale === "ne" ? "ne_NP" : "en_US" },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { "script:ld+json": describePage(page) },
  ];
}
