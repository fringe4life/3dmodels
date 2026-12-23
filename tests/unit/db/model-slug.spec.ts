import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";

import slugify from "slugify";
import { safeParse } from "valibot";

import { modelSlugSchema } from "../../../src/db/brand-schemas/model-slug";
import { modelsData } from "../../../src/db/seed-data/models";
import {
  isModelSlug,
  parseModelSlugOrThrow,
} from "../../../src/db/utils/model-slug";
import { MODEL_SLUGIFY_OPTIONS } from "../../../src/lib/slugify";

describe("isModelSlug", () => {
  it("accepts slugify-stable outputs used by seed data", () => {
    expect(isModelSlug("articulated-dragon")).toBe(true);
    expect(isModelSlug("3d-printer")).toBe(true);
    expect(
      isModelSlug(slugify("Articulated Dragon", MODEL_SLUGIFY_OPTIONS))
    ).toBe(true);
  });

  it("rejects empty, encoded, unicode, and unstable segments", () => {
    expect(isModelSlug("")).toBe(false);
    expect(isModelSlug("foo%2Fbar")).toBe(false);
    expect(isModelSlug("a/b")).toBe(false);
    expect(isModelSlug("../evil")).toBe(false);
    expect(isModelSlug("Cool-Model")).toBe(false);
    expect(isModelSlug("a--b")).toBe(false);
    expect(isModelSlug("café")).toBe(false);
  });

  it("fails the schema where slugify would have to rewrite the value", () => {
    expect(safeParse(modelSlugSchema, "").success).toBe(false);
    expect(safeParse(modelSlugSchema, "Cool-Model").success).toBe(false);
    expect(safeParse(modelSlugSchema, "a--b").success).toBe(false);
    expect(safeParse(modelSlugSchema, "a/b").success).toBe(false);
  });

  it("accepts every seed draft without a mint", () => {
    for (const model of modelsData) {
      expect(isModelSlug(model.slug)).toBe(true);
    }
  });
});

/** The seed lane: a draft the schema rejects is a bug, so it stops the seed. */
describe("parseModelSlugOrThrow", () => {
  it("brands every seed draft", () => {
    for (const model of modelsData) {
      expect(parseModelSlugOrThrow(model.slug)).toBe(model.slug);
    }
  });

  it("throws instead of handing back an unstable slug", () => {
    expect(() => parseModelSlugOrThrow("Cool-Model")).toThrow(
      "Not a slugify-stable model slug"
    );
  });
});

/**
 * `isModelSlug` is the schema and nothing else, so the regex has to stay equal
 * to "slugify would leave this alone" under the options it documents. A looser
 * regex admits a slug the generator cannot produce; a stricter one 404s a model
 * that exists.
 */
describe("modelSlugSchema equals slugify idempotency", () => {
  const accepts = (value: string) => safeParse(modelSlugSchema, value).success;
  const isStable = (value: string) =>
    value.length > 0 && slugify(value, MODEL_SLUGIFY_OPTIONS) === value;

  it("agrees on every short string the app can be handed", () => {
    const alphabet = [
      "a",
      "A",
      "0",
      "-",
      "_",
      " ",
      ".",
      "&",
      "é",
      "ß",
      "日",
      "\t",
    ];

    const walk = (prefix: string, length: number): void => {
      if (prefix.length === length) {
        expect(accepts(prefix)).toBe(isStable(prefix));
        return;
      }
      for (const char of alphabet) {
        walk(prefix + char, length);
      }
    };

    for (let length = 1; length <= 3; length += 1) {
      walk("", length);
    }

    let tick = 0;
    const next = () => {
      tick += 1;
      const value = Math.sin(tick) * 10_000;
      return value - Math.floor(value);
    };

    for (let i = 0; i < 500; i += 1) {
      const length = 4 + Math.floor(next() * 5);
      let value = "";
      for (let j = 0; j < length; j += 1) {
        value += alphabet[Math.floor(next() * alphabet.length)];
      }
      expect(accepts(value)).toBe(isStable(value));
    }
  });
});
