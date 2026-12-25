import { copyFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { Config } from "@react-router/dev/config";

import { pagePaths } from "./src/content/page-paths";

const siteUrl = "https://bhattganesh.com.np";

function buildSitemap(): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pagePaths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");
}

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: [...pagePaths, "/404"],
  async buildEnd({ reactRouterConfig }) {
    const client = join(reactRouterConfig.buildDirectory, "client");
    await copyFile(join(client, "404", "index.html"), join(client, "404.html"));
    await writeFile(join(client, "sitemap.xml"), buildSitemap());
  },
} satisfies Config;
