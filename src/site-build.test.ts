import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "astro";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));

/** Visible text of an HTML document, with runs of whitespace collapsed. */
function visibleText(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ");
}

describe("built index.html", () => {
  let outDir: string;
  let text: string;

  beforeAll(async () => {
    outDir = mkdtempSync(join(tmpdir(), "giordonstark-build-"));
    await build({ root, outDir, logLevel: "error" });
    text = visibleText(readFileSync(join(outDir, "index.html"), "utf8"));
  }, 120_000);

  afterAll(() => {
    rmSync(outDir, { recursive: true, force: true });
  });

  // Source markup wraps inline elements onto their own lines (via Prettier),
  // so the line break is the only separator between words. Astro 7's default
  // `compressHTML: "jsx"` drops those line breaks and glues the words together.
  it.each([
    "in the Enrico Fermi Institute",
    "core developer of pyhf",
    "co-administrator of the Scikit-HEP organization",
    "His work spans IRIS-HEP Analysis Systems and USATLAS Operations",
    "a member of the MANIAC Lab",
  ])("keeps whitespace around inline elements: %s", (phrase) => {
    expect(text).toContain(phrase);
  });
});
