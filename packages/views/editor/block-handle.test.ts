import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it, vi } from "vitest";
import { measureBlockHandle } from "./block-handle";

describe("block handle positioning", () => {
  it.each([["ltr", 2], ["rtl", 250]])(
    "places the handle at the leading edge in %s",
    (direction, expectedLeft) => {
      const container = document.createElement("div");
      document.body.appendChild(container);
      const editor = new Editor({ element: container, extensions: [StarterKit], content: "<p>Text</p>" });
      try {
        editor.view.dom.style.direction = direction;
        vi.spyOn(container, "getBoundingClientRect").mockReturnValue(new DOMRect(50, 0, 400, 300));
        vi.spyOn(editor.view.dom, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 50, 200, 200));
        const block = editor.view.dom.querySelector("p")!;
        vi.spyOn(block, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 80, 200, 30));
        vi.spyOn(editor.view, "posAtCoords").mockReturnValue({ pos: 1, inside: 0 });
        vi.spyOn(editor.view, "coordsAtPos").mockReturnValue({ left: 100, right: 100, top: 80, bottom: 104 });
        expect(measureBlockHandle(editor, container, 150, 90)?.left).toBe(expectedLeft);
      } finally {
        editor.destroy();
        container.remove();
      }
    },
  );
});
