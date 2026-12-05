// @vitest-environment node
import { createI18n } from "@multica/core/i18n/react";
import { describe, expect, it } from "vitest";
import en from "./en";
import fa from "./fa";

describe("Persian resources", () => {
  it("uses Persian translations and falls back to English for missing keys and namespaces", () => {
    const i18n = createI18n("fa", { en, fa });
    const common = i18n.getFixedT(null, "common");
    const settings = i18n.getFixedT(null, "settings");
    expect(common(($) => $.save)).toBe("ذخیره");
    expect(common(($) => $.not_found.title)).toBe("Page not found");
    expect(settings(($) => $.preferences.language.english)).toBe("English");
  });
});
