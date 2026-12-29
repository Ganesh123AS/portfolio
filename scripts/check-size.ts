import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { gzipSync } from "node:zlib";

const site = "out";
const limit = 202_000;

const sizes = new Map<string, number>();

function sizeOf(script: string): number {
  const known = sizes.get(script);
  if (known !== undefined) return known;
  const size = gzipSync(readFileSync(join(site, script))).length;
  sizes.set(script, size);
  return size;
}

function listScripts(html: string): ReadonlySet<string> {
  const scripts = new Set<string>();
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/g)) {
    const isPreload = tag.startsWith("<link") && tag.includes('as="script"');
    const isScript = tag.startsWith("<script") && !/nomodule/i.test(tag);
    const address = /(?:src|href)="(\/_next\/[^"]+\.js)"/.exec(tag)?.[1];
    if ((isPreload || isScript) && address !== undefined) scripts.add(address);
  }
  return scripts;
}

const pages = readdirSync(site, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
  .map((entry) => join(entry.parentPath, entry.name));

const weights = pages
  .map((page) => {
    const scripts = [...listScripts(readFileSync(page, "utf8"))];
    return {
      page: relative(site, page).split(sep).join("/"),
      size: scripts.reduce((total, script) => total + sizeOf(script), 0),
    };
  })
  .sort((first, second) => second.size - first.size);

for (const { page, size } of weights) {
  const mark = size > limit ? "over" : "ok  ";
  console.log(`${mark} ${(size / 1000).toFixed(1).padStart(6)} kB  ${page}`);
}

if (weights.length === 0 || weights.some(({ size }) => size > limit || size === 0)) {
  console.error(`Each page must send between 1 and ${limit / 1000} kB of compressed script.`);
  process.exitCode = 1;
}
