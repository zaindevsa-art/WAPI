import { describe, expect, it } from "vitest";
import { parse, TYPE, type MessageFormatElement } from "@formatjs/icu-messageformat-parser";
import { createTranslator } from "next-intl";
import en from "../messages/en.json";
import ar from "../messages/ar.json";
import { DEFAULT_LOCALE, LOCALES, isLocale, resolveLocale, localeCookie, localeDirection } from "../src/i18n/config";

type Catalog = { [key: string]: string | Catalog };

function flatten(obj: Catalog, prefix = ""): Record<string, string> {
  return Object.fromEntries(Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? [[path, value]] : Object.entries(flatten(value, path));
  }));
}

function argumentsOf(ast: MessageFormatElement[]) {
  const vars = new Set<string>();
  function visit(nodes: MessageFormatElement[]) {
    for (const n of nodes) {
      if (n.type === TYPE.literal || n.type === TYPE.pound) continue;
      if (n.type === TYPE.tag) { visit(n.children); continue; }
      vars.add(`${n.value}:${n.type}`);
      if (n.type === TYPE.plural || n.type === TYPE.select)
        Object.values(n.options).forEach((option) => visit(option.value));
    }
  }
  visit(ast);
  return [...vars].sort();
}

describe("Arabic and English UI", () => {
  it("accepts only supported preferences and computes the correct HTML direction", () => {
    expect(LOCALES).toEqual(["en", "ar"]);
    expect(isLocale("ar")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(resolveLocale("ar")).toBe("ar");
    expect(resolveLocale("fr")).toBe(DEFAULT_LOCALE);
    expect(resolveLocale(undefined)).toBe("en");
    expect(localeDirection("ar")).toBe("rtl");
    expect(localeDirection("en")).toBe("ltr");
    expect(localeCookie("ar", false)).toBe("wacrm_locale=ar; Path=/; Max-Age=31536000; SameSite=Lax");
    expect(localeCookie("en", true)).toMatch(/; Secure$/);
  });

  it("contains exactly the same keys and compatible ICU arguments in both catalogs", () => {
    const english = flatten(en);
    const arabic = flatten(ar);
    expect(Object.keys(arabic).sort()).toEqual(Object.keys(english).sort());
    for (const [key, message] of Object.entries(english)) {
      const translation = arabic[key]!;
      expect(translation.trim(), key).not.toBe("");
      expect(argumentsOf(parse(translation, { ignoreTag: true })), key)
        .toEqual(argumentsOf(parse(message, { ignoreTag: true })));
    }
  });

  it("renders navigation and variable/plural messages using the requested language", () => {
    const tEn = createTranslator({ locale: "en", messages: en });
    const tAr = createTranslator({ locale: "ar", messages: ar });
    expect(tEn("nav.dashboard")).toBe("Dashboard");
    expect(tAr("nav.dashboard")).toBe("لوحة التحكم");
    expect(tAr("dashboard.welcome", { name: "Zain Tech" })).toBe("أهلًا، Zain Tech");
    expect(tAr("dashboard.newThisWeek", { count: 0 })).toBe("لا توجد جهات اتصال جديدة هذا الأسبوع");
    expect(tAr("dashboard.newThisWeek", { count: 2 })).toBe("جهتا اتصال جديدتان هذا الأسبوع");
    expect(tAr("inbox.replyingTo")).toBe("الرد على");
  });
});
