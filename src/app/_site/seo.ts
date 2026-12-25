import type { Metadata } from "next";

import { defaultLocale, locales } from "@/core/locale";

export const siteUrl = "https://bhattganesh.com.np";
const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

export interface PageSeo {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly kind: "profile" | "page" | "article";
}

export type JsonLd = Readonly<Record<string, unknown>>;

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

export function describePage(page: PageSeo): JsonLd {
  const url = absoluteUrl(page.path);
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
        inLanguage: defaultLocale,
        isPartOf: { "@id": websiteId },
      },
    ],
  };
}

export function buildMetadata(page: PageSeo): Metadata {
  const url = absoluteUrl(page.path);
  return {
    title: page.title,
    description: page.description,
    authors: [{ name: "Ganesh Bhatt" }],
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: { canonical: url },
    openGraph: {
      type: page.kind === "article" ? "article" : "website",
      siteName: "Ganesh Bhatt",
      title: page.title,
      description: page.description,
      url,
      locale: "en_US",
      images: [{ url: absoluteUrl("/social.jpg"), width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}
