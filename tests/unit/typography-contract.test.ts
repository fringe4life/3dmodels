import { describe, expect, it } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

import { endFileScope, setFileScope } from "@vanilla-extract/css/fileScope";

const ROOT = join(import.meta.dir, "../..");
const SRC = join(ROOT, "src");
/** Types are defined here and nowhere else. */
const OWNER = "src/styles";

/**
 * The closed vocabulary (#443). Adding, renaming or retiring a role is a
 * decision, and this list is what makes it one: edit the vocabulary and this
 * test together, and nothing else.
 */
const roles = [
  "action",
  "body",
  "bodySmall",
  "cardTitle",
  "date",
  "eyebrow",
  "fieldLabel",
  "figure",
  "figureCaption",
  "figureCurrent",
  "figureSmall",
  "hero",
  "heroSplit",
  "lede",
  "meta",
  "navItem",
  "navItemCurrent",
  "note",
  "overline",
  "pageTitle",
  "pillarTitle",
  "sectionHeading",
];

/**
 * Face, weight, case and tracking are role decisions; only a text style may pick
 * one, whether it names a token or a literal. A role that steps through sizes (a
 * button) re-sizes the role from `fontSizes` instead — that is what keeps 400 and
 * 700, and the five trackings, answering to one place.
 */
const roleOnly = new Set([
  "fontWeight",
  "letterSpacing",
  "textTransform",
  "fontStyle",
  "fontVariantCaps",
  "fontVariantNumeric",
  "textWrap",
]);

const scaleSizes = [
  "2xs",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "3.5xl",
  "4xl",
  "5xl",
  "6xl",
  "7xl",
  "8xl",
  "9xl",
];

const scaleLeadings = [
  "none",
  "hero",
  "display",
  "heading",
  "tight",
  "snug",
  "ui",
  "normal",
  "prose",
  "relaxed",
  "reading",
  "loose",
];

const scaleFaces = ["display", "mono", "sans", "serif"];

const inheritPattern = /^inherit$/u;

const stripComments = (source: string) =>
  source.replaceAll(/\/\*[\s\S]*?\*\//gu, "").replaceAll(/\/\/[^\n]*/gu, "");

const files = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((path) => path.endsWith(".ts") || path.endsWith(".tsx"));

const declarations = (path: string) => {
  const source = stripComments(readFileSync(path, "utf-8"));
  const found: { line: number; name: string; value: string }[] = [];
  const pattern =
    /\b(?<name>letterSpacing|textTransform|fontStyle|fontVariantCaps|fontVariantNumeric|textWrap|fontFamily|fontWeight|fontSize|lineHeight)\s*:\s*(?<value>[^,;]+)/gu;

  for (const [index, text] of source.split("\n").entries()) {
    for (const match of text.matchAll(pattern)) {
      found.push({
        line: index + 1,
        name: match.groups?.name ?? "",
        value: (match.groups?.value ?? "").trim(),
      });
    }
  }

  return found;
};

/** The declaration's value, minus quotes and trailing brackets from the object. */
const head = (value: string) =>
  value
    .replace(/^["'`]/u, "")
    .split(/["'`\s,)}]/u)
    .at(0) ?? "";

const isTypeAnnotation = (value: string) =>
  ["string", "number", "never", "unknown", "undefined"].includes(head(value));

const namesScale = (value: string, owners: string[]) => {
  const token = head(value);

  return owners.some(
    (owner) =>
      token === owner ||
      token.startsWith(`${owner}.`) ||
      token.startsWith(`${owner}[`)
  );
};

const isFluid = (value: string) =>
  /^["'`]?(?:clamp|calc)\(/u.test(value) || head(value) === "fontSize";

/**
 * A size a component's own container query needs at the same value as a role
 * imports it from `src/styles` instead of repeating the expression.
 */
const sharedFluid = new Set(["HERO_SIZE", "DETAIL_META_SIZE"]);

describe("typography", () => {
  it("exposes exactly the closed set of text roles", async () => {
    // Bun runs without the Next loader that normally scopes .css.ts files.
    setFileScope("src/styles/text-styles.css.ts");
    try {
      const {
        CAPTION_LINE_HEIGHT_PX,
        DETAIL_META_SIZE,
        HERO_SIZE,
        textStyles,
      } = await import("@/styles/text-styles.css");

      expect(Object.keys(textStyles).sort()).toEqual(roles);

      for (const [name, className] of Object.entries(textStyles)) {
        expect(className, `${name} must be a class`).toBeString();
        expect(className.length, `${name} must be a class`).toBeGreaterThan(0);
      }

      // The constants a component is allowed to name in a container query.
      expect(HERO_SIZE).toMatch(/^clamp\(/u);
      expect(DETAIL_META_SIZE).toMatch(/^clamp\(/u);
      expect(CAPTION_LINE_HEIGHT_PX).toBeGreaterThan(0);
    } finally {
      endFileScope();
    }
  });

  it("keeps every typographic declaration inside src/styles", () => {
    const offenders: string[] = [];

    for (const path of files(SRC)) {
      const owned = relative(ROOT, path).startsWith(OWNER);

      if (owned) {
        continue;
      }

      for (const { line, name, value } of declarations(path)) {
        const at = `${relative(ROOT, path)}:${line} ${name}: ${value}`;

        if (isTypeAnnotation(value)) {
          continue;
        }

        if (roleOnly.has(name)) {
          offenders.push(at);
          continue;
        }

        const allowed = (() => {
          switch (name) {
            case "fontFamily": {
              return (
                namesScale(value, ["vars.fonts", "fonts"]) ||
                namesScale(value, scaleFaces) ||
                head(value) === "inherit"
              );
            }
            case "fontSize": {
              return (
                namesScale(value, ["vars.fontSizes", "fontSizes"]) ||
                namesScale(value, scaleSizes) ||
                isFluid(value) ||
                sharedFluid.has(head(value))
              );
            }
            case "lineHeight": {
              return (
                namesScale(value, ["vars.lineHeights", "lineHeights"]) ||
                namesScale(value, scaleLeadings) ||
                inheritPattern.test(head(value))
              );
            }
            default: {
              return true;
            }
          }
        })();

        if (!allowed) {
          offenders.push(at);
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
