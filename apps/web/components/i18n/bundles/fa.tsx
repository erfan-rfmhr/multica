"use client";

import en from "@multica/views/locales/en";
import fa from "@multica/views/locales/fa";
import type { LocaleBundleProps } from "../locale-bundle";

const resources = { en, fa };

export default function Bundle({ children }: LocaleBundleProps) {
  return <>{children(resources)}</>;
}
