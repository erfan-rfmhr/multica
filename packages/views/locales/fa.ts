import type { LocaleResources } from "@multica/core/i18n";
import auth from "./fa/auth.json";
import common from "./fa/common.json";
import layout from "./fa/layout.json";
import issues from "./fa/issues.json";
import inbox from "./fa/inbox.json";

// Persian is being translated incrementally; missing keys fall back to English.
const resources: LocaleResources = { auth, common, inbox, issues, layout };
export default resources;
