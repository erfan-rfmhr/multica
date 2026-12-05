// @vitest-environment node
import { createI18n } from "@multica/core/i18n/react";
import { describe, expect, it } from "vitest";
import en from "./en";
import fa from "./fa";

describe("Persian resources", () => {
  it("uses Persian translations and falls back to English for missing keys and namespaces", () => {
    const i18n = createI18n("fa", { en, fa });
    expect(i18n.t("save", { ns: "common" })).toBe("ذخیره");
    expect(i18n.t("not_found.title", { ns: "common" })).toBe("Page not found");
    expect(i18n.t("preferences.language.english", { ns: "settings" })).toBe("English");
  });
});
