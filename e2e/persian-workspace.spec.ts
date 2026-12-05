import { expect, test } from "@playwright/test";
import { createTestApi } from "./helpers";

for (const width of [320, 390, 1440]) {
  test(`Persian workspace navigation fits at ${width}px`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("A base URL is required");
    const api = await createTestApi();
    try {
      const [workspace] = await api.getWorkspaces();
      if (!workspace) throw new Error("A workspace is required");
      await page.setViewportSize({ width, height: 844 });
      await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
      await page.addInitScript((token) => {
        localStorage.setItem("multica_token", token);
        localStorage.setItem("multica:chat:isOpen", "false");
      }, api.getToken()!);
      await page.goto(`/${workspace.slug}/issues`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator('[data-mc="page"]')).toBeVisible({ timeout: 20000 });
      if (width < 768) {
        await page.getByRole("button", { name: "Toggle left sidebar" }).click();
        const sheet = page.locator('[data-slot="compact-nav-sheet"]');
        await expect(sheet).toBeVisible();
        await expect(sheet).toHaveAttribute("data-side", "right");
        await expect.poll(async () => {
          const box = await sheet.boundingBox();
          return box ? Math.round(box.x + box.width) : 0;
        }).toBe(width);
        await expect(sheet.getByText("کار", { exact: true }).first()).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(sheet).toBeHidden();
      } else {
        const rail = page.locator('[data-slot="app-rail"]:visible');
        const box = await rail.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x + box!.width).toBeGreaterThan(width - 16);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    } finally {
      await api.cleanup();
    }
  });
}

test("Persian project properties open from the left on a phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    const project = await api.createProject("RTL mobile project");
    await page.setViewportSize({ width: 390, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/projects/${project.id}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Toggle right sidebar", exact: true }).click({ timeout: 20000 });
    const sheet = page.locator('[data-slot="sheet-content"][data-side="left"]');
    await expect(sheet).toBeVisible();
    await expect.poll(async () => Math.round((await sheet.boundingBox())?.x ?? -1)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
  } finally {
    await api.cleanup();
  }
});

test("Persian issue properties open from the left on a phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    const issue = await api.createIssue("RTL mobile issue");
    await page.setViewportSize({ width: 390, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/issues/${issue.identifier}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Toggle right sidebar", exact: true }).click({ timeout: 20000 });
    const sheet = page.locator('[data-slot="sheet-content"][data-side="left"]');
    await expect(sheet).toBeVisible();
    await expect.poll(async () => Math.round((await sheet.boundingBox())?.x ?? -1)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
  } finally {
    await api.cleanup();
  }
});
