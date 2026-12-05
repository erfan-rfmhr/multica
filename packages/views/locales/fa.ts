import type { LocaleResources } from "@multica/core/i18n";
import common from "./fa/common.json";
import layout from "./fa/layout.json";

// Persian is being translated incrementally; missing keys fall back to English.
const resources: LocaleResources = { common, layout };
export default resources;
