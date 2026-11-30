import { describe, expect, it } from "vitest";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

const localeModules = import.meta.glob<JsonValue>(
  "../../public/locales/*/*.json",
  { eager: true, import: "default" }
);

const locales: Record<string, Record<string, JsonValue>> = {};

for (const [filePath, contents] of Object.entries(localeModules)) {
  const match = filePath.match(/\/locales\/([^/]+)\/([^/]+\.json)$/);
  if (!match) continue;

  const [, language, namespace] = match;
  locales[language] ??= {};
  locales[language][namespace] = contents;
}

const languages = ["en", "pt-BR"] as const;
const namespaces = Object.keys(locales.en ?? {});

function flattenKeys(value: JsonValue, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      flattenKeys(item, `${prefix}[${index}]`)
    );
  }

  return Object.entries(value).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key)
  );
}

function flattenStrings(value: JsonValue): string[] {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object") return [];
  if (Array.isArray(value)) return value.flatMap(flattenStrings);
  return Object.values(value).flatMap(flattenStrings);
}

function readNamespace(language: string, namespace: string): JsonValue {
  const value = locales[language]?.[namespace];
  if (!value) throw new Error(`Missing locale ${language}/${namespace}`);
  return value;
}

describe("locales", () => {
  it("loads every namespace for both languages", () => {
    expect(namespaces.length).toBeGreaterThan(0);
    for (const language of languages) {
      expect(Object.keys(locales[language] ?? {})).toEqual(namespaces);
    }
  });

  it("keeps the same keys in English and pt-BR", () => {
    for (const namespace of namespaces) {
      const en = new Set(flattenKeys(readNamespace("en", namespace)));
      const pt = new Set(flattenKeys(readNamespace("pt-BR", namespace)));

      expect([...en].filter((key) => !pt.has(key))).toEqual([]);
      expect([...pt].filter((key) => !en.has(key))).toEqual([]);
    }
  });

  it("follows the copy rules in both languages", () => {
    const forbidden = [
      /\(s\)/,
      /\(ns\)/,
      /\(es\)/,
      /\.\.\./,
      /—/,
      /Settings → Integrations/,
      /Import → Automatic/,
      /Configurações → Integrações/,
      /Importar → Automáticos/,
    ];

    for (const language of languages) {
      for (const namespace of namespaces) {
        for (const value of flattenStrings(readNamespace(language, namespace))) {
          for (const pattern of forbidden) {
            expect(value, `${language}/${namespace}: ${value}`).not.toMatch(
              pattern
            );
          }

          expect(value.trim(), `${language}/${namespace}: ${value}`).toBe(value);
          expect(
            value.length,
            `${language}/${namespace}: ${value}`
          ).toBeLessThanOrEqual(180);
        }
      }
    }
  });
});
