import { copyFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { Config } from "@react-router/dev/config";

import { type PagePath, pagePaths } from "./src/content/page-paths";

const siteUrl = "https://bhattganesh.com.np";

function describeUrl(page: PagePath, language: keyof PagePath): string {
  const alternates = [
    ["en", page.en],
    ["ne", page.ne],
    ["x-default", page.en],
  ]
    .map(
      ([code, path]) =>
        `    <xhtml:link rel="alternate" hreflang="${code}" href="${siteUrl}${path}" />`,
    )
    .join("\n");
  return `  <url>\n    <loc>${siteUrl}${page[language]}</loc>\n${alternates}\n  </url>`;
}

function buildSitemap(): string {
  const urls = pagePaths.flatMap((page) => [describeUrl(page, "en"), describeUrl(page, "ne")]);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: [...pagePaths.flatMap((page) => [page.en, page.ne]), "/404"],
  async buildEnd({ reactRouterConfig }) {
    const client = join(reactRouterConfig.buildDirectory, "client");
    await copyFile(join(client, "404", "index.html"), join(client, "404.html"));
    await writeFile(join(client, "sitemap.xml"), buildSitemap());
  },
} satisfies Config;
