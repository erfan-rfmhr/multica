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

test("issue titles follow their own writing direction in Persian", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    const issue = await api.createIssue("Review MULT-123.");
    await page.setViewportSize({ width: 390, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/issues/${issue.identifier}`, { waitUntil: "domcontentloaded" });
    const header = page.locator('[data-mc="page-header"]');
    const identifier = header.locator('bdi[dir="ltr"]', { hasText: issue.identifier });
    await expect(identifier).toBeVisible({ timeout: 20000 });
    await expect(identifier).toHaveCSS("direction", "ltr");
    const title = page.locator('[data-mc="issue-title"]');
    const preview = title.getByRole("button", { name: "Review MULT-123." });
    await expect(preview).toHaveAttribute("dir", "auto", { timeout: 20000 });
    await expect(preview).toHaveCSS("direction", "ltr");
    await preview.click();
    const editor = title.getByRole("textbox");
    await expect(editor).toHaveAttribute("dir", "auto");
    await expect(editor).toHaveCSS("direction", "ltr");
    await editor.fill("بررسی MULT-123");
    await expect(editor).toHaveCSS("direction", "rtl");
  } finally {
    await api.cleanup();
  }
});

test("Persian language settings remain usable on a narrow phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    await page.setViewportSize({ width: 320, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/settings?tab=preferences`, { waitUntil: "domcontentloaded" });
    const navigation = page.locator("#settings-navigation");
    await expect(navigation).toBeVisible({ timeout: 20000 });
    const language = page.getByRole("combobox", { name: "Language", exact: true });
    await expect(language).toContainText("فارسی");
    await language.click();
    await expect(page.getByRole("option", { name: "English", exact: true })).toBeVisible();
    const popup = page.locator('[data-slot="select-content"]');
    const box = await popup.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
  } finally {
    await api.cleanup();
  }
});

test("Persian issue list and display controls fit on a narrow phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    const title = "بررسی MULT-123";
    const issue = await api.createIssue(title);
    await page.setViewportSize({ width: 320, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/issues`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Display", exact: true }).click({ timeout: 20000 });
    const popup = page.locator('[data-slot="popover-content"]');
    const list = popup.getByRole("button", { name: "List", exact: true });
    await list.click();
    await expect(list).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    const row = page.locator('[data-slot="issue-list-row"]').filter({ hasText: title });
    await expect(row).toBeVisible();
    await expect(row.getByText(title, { exact: true })).toHaveCSS("direction", "rtl");
    await expect(row.getByText(issue.identifier, { exact: true })).toHaveCSS("direction", "ltr");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  } finally {
    await api.cleanup();
  }
});

test("Persian search controls keep their logical order on a narrow phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    await page.setViewportSize({ width: 320, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/agents`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Search agents" }).click({ timeout: 20000 });
    const field = page.getByRole("textbox", { name: "Search agents" });
    await field.fill("agent");
    const group = page.locator('[data-slot="input-group"]').filter({ has: field });
    const start = group.locator('[data-align="inline-start"]');
    const end = group.locator('[data-align="inline-end"]');
    await expect(end.getByRole("button", { name: "Clear search" })).toBeVisible();
    const startBox = await start.boundingBox();
    const endBox = await end.boundingBox();
    expect(startBox).not.toBeNull();
    expect(endBox).not.toBeNull();
    expect(startBox!.x).toBeGreaterThan(endBox!.x);
    expect(endBox!.x).toBeGreaterThanOrEqual(0);
    expect(startBox!.x + startBox!.width).toBeLessThanOrEqual(320);
    await end.getByRole("button", { name: "Clear search" }).click();
    await expect(field).toBeHidden();
  } finally {
    await api.cleanup();
  }
});
