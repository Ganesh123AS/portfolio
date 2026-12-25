import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { CodeReader } from "@/core/code/code-reader";

const folder = join(process.cwd(), "src", "features", "hero", "algorithms");

const columns = [
  ["binary-search", "shortest-path"],
  ["merge-sort", "two-sum"],
  ["lru-cache", "valid-brackets"],
] as const;

export class AlgorithmCodeReader implements CodeReader {
  readColumns(): readonly string[] {
    return columns.map((names) =>
      names.map((name) => readFileSync(join(folder, `${name}.ts`), "utf8")).join("\n"),
    );
  }
}
