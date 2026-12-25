import { copyFile } from "node:fs/promises";
import { join } from "node:path";

import type { Config } from "@react-router/dev/config";

/**
 * Every page is built to static HTML and there is no server to run. The only
 * thing that leaves the browser is the contact message, which goes to EmailJS.
 */
export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: ["/", "/ne", "/404"],
  async buildEnd({ reactRouterConfig }) {
    // Static hosts look for this file when an address matches nothing.
    const client = join(reactRouterConfig.buildDirectory, "client");
    await copyFile(join(client, "404", "index.html"), join(client, "404.html"));
  },
} satisfies Config;
