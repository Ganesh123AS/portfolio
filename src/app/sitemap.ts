import type { MetadataRoute } from "next";

import { pagePaths } from "@/composition/content";

import { absoluteUrl } from "./_site/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return pagePaths.map((path) => ({ url: absoluteUrl(path) }));
}
