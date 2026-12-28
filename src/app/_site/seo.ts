import type { Metadata } from "next";

import { sitePageReader } from "@/composition/content";
import type { ExperienceContent } from "@/core/content/types";
import { pageNameFromPathname } from "@/core/content/pages";
import { defaultLocale, locales } from "@/core/locale";
import { github, linkedin } from "@/core/profile";

export const siteUrl = "https://bhattganesh.com.np";
const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

export interface PageLink {
  readonly name: string;
  readonly path: string;
}

export interface PageSeo extends PageLink {
  readonly title: string;
  readonly description: string;
  readonly kind: "profile" | "page" | "collection" | "contact" | "article" | "demo" | "game";
  readonly items?: readonly PageLink[];
}

export type JsonLd = Readonly<Record<string, unknown>>;

const socialImage = {
  url: `${siteUrl}/social.jpg`,
  width: 1200,
  height: 630,
  alt: "Ganesh Bhatt, frontend developer in Kathmandu",
};

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).href;
}

function readExperience(): ExperienceContent | undefined {
  return sitePageReader
    .getPage(defaultLocale, "experience")
    .sections.flatMap((section) => (section.kind === "experience" ? [section.content] : []))[0];
}

function describePerson(): JsonLd {
  const experience = readExperience();
  const employer = experience?.jobs.find((job) => job.end === undefined)?.company;
  const university = experience?.education.find(({ place }) => place.includes("University"))?.place;
  return {
    "@type": "Person",
    "@id": personId,
    name: "Ganesh Bhatt",
    url: absoluteUrl("/"),
    givenName: "Ganesh",
    familyName: "Bhatt",
    jobTitle: "Frontend Developer",
    description: "Frontend software developer working with React, Next.js and TypeScript.",
    ...(employer !== undefined && { worksFor: { "@type": "Organization", name: employer } }),
    ...(university !== undefined && {
      alumniOf: { "@type": "CollegeOrUniversity", name: university },
    }),
    address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
    sameAs: [github, linkedin],
    knowsLanguage: [...locales],
    knowsAbout: [
      "Frontend development",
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

function listBreadcrumbs({ path, name }: PageSeo): readonly PageLink[] {
  const parent = pageNameFromPathname(`/${path.split("/")[1] ?? ""}`);
  const home: PageLink = { name: "Ganesh Bhatt", path: "/" };
  if (parent === undefined) return [home];
  const { heading } = sitePageReader.getPage(defaultLocale, parent);
  const section: PageLink = { name: heading, path: `/${parent}` };
  return section.path === path ? [home, section] : [home, section, { name, path }];
}

function listLinks(type: "BreadcrumbList" | "ItemList", links: readonly PageLink[]): JsonLd {
  return {
    "@type": type,
    itemListElement: links.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      ...(type === "ItemList" ? { url: absoluteUrl(path) } : { item: absoluteUrl(path) }),
    })),
  };
}

function describeApplication(
  { name, path }: PageSeo,
  type: string | readonly string[],
  category: string,
): JsonLd {
  return {
    "@type": "WebPage",
    mainEntity: {
      "@type": type,
      name,
      url: absoluteUrl(path),
      applicationCategory: category,
      operatingSystem: "Any",
      author: { "@id": personId },
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    },
  };
}

export function describePage(page: PageSeo): JsonLd {
  const url = absoluteUrl(page.path);
  const website: JsonLd = {
    "@type": "WebSite",
    "@id": websiteId,
    url: absoluteUrl("/"),
    name: "Ganesh Bhatt",
    alternateName: "Ganesh Bhatt, Frontend Developer",
    inLanguage: [...locales],
    publisher: { "@id": personId },
  };
  const person = { "@id": personId };
  const contents: Readonly<Record<PageSeo["kind"], JsonLd>> = {
    profile: { "@type": "ProfilePage", mainEntity: person },
    page: { "@type": "WebPage", about: person },
    collection: {
      "@type": "CollectionPage",
      about: person,
      mainEntity: listLinks("ItemList", page.items ?? []),
    },
    contact: { "@type": "ContactPage", about: person },
    article: {
      "@type": "Article",
      headline: page.title,
      image: socialImage.url,
      author: person,
      publisher: person,
      mainEntityOfPage: url,
    },
    demo: describeApplication(page, "WebApplication", "DeveloperApplication"),
    game: describeApplication(page, ["VideoGame", "WebApplication"], "GameApplication"),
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
        description: page.description,
        inLanguage: defaultLocale,
        isPartOf: { "@id": websiteId },
        ...(page.path !== "/" && {
          breadcrumb: listLinks("BreadcrumbList", listBreadcrumbs(page)),
        }),
      },
    ],
  };
}

export function buildMetadata(page: PageSeo): Metadata {
  const url = absoluteUrl(page.path);
  return {
    title: page.title,
    description: page.description,
    authors: [{ name: "Ganesh Bhatt", url: siteUrl }],
    creator: "Ganesh Bhatt",
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: { canonical: url },
    openGraph: {
      type: page.kind === "article" ? "article" : "website",
      siteName: "Ganesh Bhatt",
      title: page.title,
      description: page.description,
      url,
      locale: "en_US",
      images: [socialImage],
    },
    twitter: { card: "summary_large_image" },
  };
}
