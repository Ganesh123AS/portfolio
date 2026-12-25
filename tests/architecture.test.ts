import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "src");

const allowed: Readonly<Record<string, readonly string[]>> = {
  core: ["core"],
  content: ["content", "core"],
  infrastructure: ["infrastructure", "core", "content"],
  composition: ["composition", "infrastructure", "factories", "core"],
  shared: ["shared", "core"],
  i18n: ["i18n", "content", "core"],
  features: ["features", "shared", "i18n", "core"],
  factories: ["factories", "features", "shared", "core"],
  app: ["app", "composition", "factories", "features", "shared", "i18n", "core", "styles"],
};

interface SourceFile {
  readonly path: string;
  readonly text: string;
}

export interface ImportEdge {
  readonly from: string;

  readonly to: string;
  readonly isLocal: boolean;
  readonly isTypeOnly: boolean;
}

function readSources(directory: string): SourceFile[] {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = join(entry.parentPath, entry.name);
      return { path: relative(root, path).split(sep).join("/"), text: readFileSync(path, "utf8") };
    });
}

export function findImports(file: SourceFile): ImportEdge[] {
  const pattern =
    /(?:import|export)\s+(type\s+)?(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']/g;
  return [...file.text.matchAll(pattern)].map((match) => {
    const target = match[2] ?? match[3] ?? "";
    const isTypeOnly = match[1] !== undefined;
    if (target.startsWith("@/")) {
      return { from: file.path, to: target.slice(2), isLocal: true, isTypeOnly };
    }
    if (target.startsWith(".")) {
      const to = posix.join(posix.dirname(file.path), target);
      return { from: file.path, to, isLocal: true, isTypeOnly };
    }
    return { from: file.path, to: target, isLocal: false, isTypeOnly };
  });
}

function layerOf(path: string): string {
  return path.split("/")[0] ?? "";
}

function featureOf(path: string): string | undefined {
  const [layer, feature] = path.split("/");
  return layer === "features" ? feature : undefined;
}

export function findViolations(edges: readonly ImportEdge[]): string[] {
  return edges.flatMap((edge) => {
    const layer = layerOf(edge.from);
    const line = `${edge.from} -> ${edge.to}`;

    if (!edge.isLocal) {
      const isPureLayer = layer === "core" || layer === "content";
      return isPureLayer && !/^zod(\/|$)/.test(edge.to)
        ? [`${line}: ${layer} may only use zod`]
        : [];
    }
    if (edge.to.startsWith("app/+types") || edge.to.includes("/+types/")) return [];
    if (!(allowed[layer] ?? []).includes(layerOf(edge.to))) {
      return [`${line}: ${layer} may not import ${layerOf(edge.to)}`];
    }
    const [from, to] = [featureOf(edge.from), featureOf(edge.to)];
    if (from !== undefined && to !== undefined && from !== to) {
      return [`${line}: features may not import each other`];
    }
    if (layer === "app" && to !== undefined && edge.to !== `features/${to}`) {
      return [`${line}: import a feature through its index`];
    }
    return [];
  });
}

const sources = readSources(root);
const code = sources.filter((file) => /(?<!\.test)\.tsx?$/.test(file.path));
const paths = new Set(sources.map((file) => file.path));

describe("architecture", () => {
  test("the source files were found", () => {
    expect(code.length).toBeGreaterThan(15);
  });

  test("every import follows the direction of the layers", () => {
    expect(findViolations(code.flatMap(findImports))).toEqual([]);
  });

  test("every component has a test beside it", () => {
    const untested = code
      .filter((file) => file.path.endsWith(".tsx"))
      .map((file) => file.path.replace(/\.tsx$/, ".test.tsx"))
      .filter((path) => !paths.has(path));
    expect(untested).toEqual([]);
  });

  test("every component test belongs to a component", () => {
    const orphans = [...paths]
      .filter((path) => path.endsWith(".test.tsx"))
      .filter((path) => !paths.has(path.replace(/\.test\.tsx$/, ".tsx")));
    expect(orphans).toEqual([]);
  });

  test("all code is TypeScript", () => {
    expect(sources.filter((file) => /\.(js|jsx|mjs|cjs)$/.test(file.path))).toEqual([]);
  });

  test("core reads no browser, network or environment", () => {
    const offenders = code
      .filter((file) => layerOf(file.path) === "core")
      .filter((file) =>
        /\bfetch\(|\bwindow\.|\bdocument\.|import\.meta\.env|process\.env/.test(file.text),
      )
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });

  test("the environment is read only in composition", () => {
    const offenders = code
      .filter((file) => layerOf(file.path) !== "composition")
      .filter((file) => /import\.meta\.env|process\.env/.test(file.text))
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });

  test("colours are written down only in the theme file and the flags", () => {
    const offenders = sources
      .filter((file) => !["shared/theme/colors.ts", "shared/ui/flags.tsx"].includes(file.path))
      .filter((file) =>
        /["'\s:(]#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|\b(?:rgb|hsl|oklch)a?\(/i.test(file.text),
      )
      .map((file) => file.path);
    expect(offenders).toEqual([]);
  });
});

describe("the import rules catch a broken import", () => {
  const edge = (from: string, to: string, isLocal = true): ImportEdge => ({
    from,
    to,
    isLocal,
    isTypeOnly: false,
  });

  test.each<[string, ImportEdge]>([
    ["core importing React", edge("core/workflow.ts", "react", false)],
    ["core importing a feature", edge("core/workflow.ts", "features/hero")],
    [
      "a feature importing an adapter",
      edge("features/contact/form.tsx", "infrastructure/contact/email"),
    ],
    ["a feature importing another feature", edge("features/hero/index.ts", "features/work")],
    [
      "the app reaching inside a feature",
      edge("app/routes/home.tsx", "features/hero/components/hero"),
    ],
  ])("%s", (_name, broken) => {
    expect(findViolations([broken])).toHaveLength(1);
  });
});
