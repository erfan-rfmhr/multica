import { expect, test } from "@playwright/test";
import pg from "pg";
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
    const issueFields = page.locator("table").filter({ has: page.getByRole("columnheader", { name: "Field", exact: true }) });
    await issueFields.scrollIntoViewIfNeeded();
    const tableBox = await issueFields.boundingBox();
    expect(tableBox).not.toBeNull();
    expect(tableBox!.x).toBeGreaterThanOrEqual(0);
    expect(tableBox!.x + tableBox!.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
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


test("Persian Inbox actions and context menu use the trailing side", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  const db = new pg.Client(process.env.DATABASE_URL ?? "postgres://multica:multica@localhost:5432/multica?sslmode=disable");
  await db.connect();
  let notificationId: string | undefined;
  try {
    const [workspace] = await api.getWorkspaces();
    if (!workspace) throw new Error("A workspace is required");
    const user = await db.query('SELECT id FROM "user" WHERE email = $1', [api.getEmail()]);
    const issue = await api.createIssue("RTL Inbox action test");
    const notification = await db.query(
      `INSERT INTO inbox_item (workspace_id, recipient_type, recipient_id, issue_id, type, title)
       VALUES ($1, 'member', $2, $3, 'system', $4) RETURNING id`,
      [workspace.id, user.rows[0].id, issue.id, "RTL Inbox action test"],
    );
    notificationId = notification.rows[0].id;
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/issues`, { waitUntil: "domcontentloaded" });
    const row = page.locator("[data-inbox-row]").filter({ hasText: "RTL Inbox action test" });
    await expect(row).toBeVisible({ timeout: 20000 });
    await row.hover();
    const archive = row.getByRole("button", { name: "Archive", exact: true });
    const snooze = row.getByRole("button", { name: /Snooze/ });
    await expect(archive).toBeVisible();
    await expect(snooze).toBeVisible();
    const archiveBox = await archive.boundingBox();
    const snoozeBox = await snooze.boundingBox();
    expect(archiveBox).not.toBeNull();
    expect(snoozeBox).not.toBeNull();
    expect(archiveBox!.x).toBeLessThan(snoozeBox!.x);
    const rowBox = await row.boundingBox();
    expect(rowBox).not.toBeNull();
    await row.click({ button: "right", position: { x: rowBox!.width / 2, y: rowBox!.height / 2 } });
    const menu = page.locator('[data-slot="context-menu-content"]');
    await expect(menu).toBeVisible();
    const menuBox = await menu.boundingBox();
    expect(menuBox).not.toBeNull();
    expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(rowBox!.x + rowBox!.width / 2 + 2);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  } finally {
    if (notificationId) await db.query("DELETE FROM inbox_item WHERE id = $1", [notificationId]);
    await db.end();
    await api.cleanup();
  }
});

for (const width of [390, 1440]) {
  test(`Persian table keeps pinned columns stable while scrolling at ${width}px`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("A base URL is required");
    const api = await createTestApi();
    try {
      const [workspace] = await api.getWorkspaces();
      await api.createIssue("بررسی جدول RTL");
      await page.setViewportSize({ width, height: 844 });
      await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
      await page.addInitScript((token) => {
        localStorage.setItem("multica_token", token);
        localStorage.setItem("multica:chat:isOpen", "false");
      }, api.getToken()!);
      await page.goto(`/${workspace.slug}/issues`, { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Display", exact: true }).click({ timeout: 30000 });
      const popover = page.locator('[data-slot="popover-content"]');
      const tableToggle = popover.getByRole("button", { name: "Table", exact: true });
      await tableToggle.click();
      await expect(tableToggle).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("Escape");
      const edge = page.locator('thead th[data-pinned-edge]');
      await expect(edge).toBeVisible({ timeout: 30000 });
      const scroller = edge.locator('xpath=ancestor::div[contains(@class,"overflow-auto")][1]');
      const before = await edge.boundingBox();
      expect(before).not.toBeNull();
      await scroller.evaluate((el) => { el.scrollLeft = -400; });
      await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeLessThan(0);
      const after = await edge.boundingBox();
      expect(after).not.toBeNull();
      expect(Math.abs(after!.x - before!.x)).toBeLessThan(1);
      await expect(page.locator('[data-slot="data-table-pinned-shadow"]')).toBeVisible();
      const handle = edge.getByRole("separator");
      const beforeWidth = (await edge.boundingBox())!.width;
      await handle.focus();
      await page.keyboard.press("ArrowLeft");
      await expect.poll(async () => (await edge.boundingBox())!.width).toBeGreaterThan(beforeWidth);
    } finally {
      await api.cleanup();
    }
  });
}

test("Persian calendar selects and saves the displayed day on a phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    const issue = await api.createIssue("Persian date selection", { due_date: "2026-03-21" });
    await page.setViewportSize({ width: 390, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/issues/${issue.identifier}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Toggle right sidebar", exact: true }).click({ timeout: 30000 });
    const sheet = page.locator('[data-slot="sheet-content"][data-side="left"]');
    const initialLabel = new Date(Date.UTC(2026, 2, 21)).toLocaleDateString("fa", { month: "short", day: "numeric", timeZone: "UTC" });
    await sheet.getByRole("button", { name: initialLabel, exact: true }).click();
    const calendar = page.locator('[data-slot="calendar"]');
    await expect(calendar).toBeVisible({ timeout: 30000 });
    await expect(calendar).toHaveAttribute("dir", "rtl");
    await expect(calendar).toContainText("فروردین");
    const box = await calendar.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
    const day = await page.evaluate(() => new Date(2026, 2, 22).toLocaleDateString("fa-IR"));
    await calendar.locator(`button[data-day="${day}"]`).click();
    await expect(calendar).toBeHidden();
    const newLabel = new Date(Date.UTC(2026, 2, 22)).toLocaleDateString("fa", { month: "short", day: "numeric", timeZone: "UTC" });
    await expect(sheet.getByRole("button", { name: newLabel, exact: true })).toBeVisible();
    await expect.poll(async () => (await api.getIssue(issue.id) as { due_date?: string }).due_date).toMatch(/^2026-03-22/);
  } finally {
    await api.cleanup();
  }
});

test("Persian issue creation is usable on a narrow phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    await page.setViewportSize({ width: 320, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => {
      localStorage.setItem("multica_token", token);
      localStorage.setItem("multica:chat:isOpen", "false");
      localStorage.setItem("multica_create_mode", JSON.stringify({ state: { lastMode: "manual" }, version: 0 }));
    }, api.getToken()!);
    await page.goto(`/${workspace.slug}/issues`, { waitUntil: "domcontentloaded" });
    const create = page.getByRole("button", { name: "New issue", exact: true }).first();
    await create.click({ timeout: 30000 });
    const title = page.getByRole("textbox", { name: "Issue title" });
    await expect(title).toBeVisible({ timeout: 30000 });
    const dialog = page.getByRole("dialog").filter({ has: title });
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    await title.fill("بررسی MULT-123");
    await expect(title).toHaveCSS("direction", "rtl");
    const submit = dialog.getByRole("button", { name: "Create issue", exact: true });
    await expect(submit).toBeInViewport();
    await submit.click();
    await expect(dialog).toBeHidden({ timeout: 30000 });
  } finally {
    await api.cleanup();
  }
});

test("Persian expanded rich table controls fit on a narrow phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  try {
    const [workspace] = await api.getWorkspaces();
    const issue = await api.createIssue("RTL rich table", {
      description: "| نام | وضعیت |\n| --- | --- |\n| مورد | باز |",
    });
    await page.setViewportSize({ width: 320, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/issues/${issue.identifier}`, { waitUntil: "domcontentloaded" });
    const table = page.locator(".rich-table").first();
    await expect(table).toBeVisible({ timeout: 30000 });
    await table.hover();
    const firstHeader = table.locator("th").first();
    const resizeHandle = table.getByRole("separator").first();
    const headerBox = await firstHeader.boundingBox();
    const handleBox = await resizeHandle.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(handleBox).not.toBeNull();
    expect(Math.abs(handleBox!.x + handleBox!.width / 2 - headerBox!.x)).toBeLessThan(2);
    await resizeHandle.focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(async () => (await firstHeader.boundingBox())!.width).toBeGreaterThan(headerBox!.width);
    await page.getByRole("button", { name: "Expand table", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Table", exact: true });
    const search = dialog.getByRole("searchbox", { name: "Filter rows" });
    await expect(search).toBeVisible();
    for (const control of [search, dialog.getByRole("button", { name: "Copy as Markdown" }), dialog.getByRole("button", { name: "Copy as CSV" }), dialog.getByRole("button", { name: "Close" })]) {
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    }
    await search.fill("مورد");
    await expect(dialog.getByText("مورد", { exact: true })).toBeVisible();
  } finally {
    await api.cleanup();
  }
});

test("Persian agent settings remain usable on a narrow phone", async ({ page, context, baseURL }) => {
  if (!baseURL) throw new Error("A base URL is required");
  const api = await createTestApi();
  const db = new pg.Client(process.env.DATABASE_URL ?? "postgres://multica:multica@localhost:5432/multica?sslmode=disable");
  await db.connect();
  let runtimeId: string | undefined;
  let agentId: string | undefined;
  try {
    const [workspace] = await api.getWorkspaces();
    const user = await db.query('SELECT id FROM "user" WHERE email = $1', [api.getEmail()]);
    const runtime = await db.query(
      `INSERT INTO agent_runtime (workspace_id, daemon_id, name, runtime_mode, provider, status, device_info, metadata, last_seen_at)
       VALUES ($1, NULL, 'RTL test runtime', 'cloud', 'e2e_agent_runtime', 'online', 'RTL test', '{}'::jsonb, now()) RETURNING id`,
      [workspace.id],
    );
    runtimeId = runtime.rows[0].id;
    const agent = await db.query(
      `INSERT INTO agent (workspace_id, name, description, runtime_mode, runtime_config, runtime_id, visibility, max_concurrent_tasks, owner_id)
       VALUES ($1, 'عامل آزمایشی', '', 'cloud', '{}'::jsonb, $2, 'workspace', 1, $3) RETURNING id`,
      [workspace.id, runtimeId, user.rows[0].id],
    );
    agentId = agent.rows[0].id;
    await page.setViewportSize({ width: 320, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
    await page.goto(`/${workspace.slug}/agents/${agentId}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Settings", exact: true }).first().click({ timeout: 30000 });
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    const nav = dialog.getByRole("navigation", { name: "Agent section" });
    await expect(nav).toBeVisible();
    const general = nav.getByRole("tab", { name: "General", exact: true });
    await general.click();
    await expect(general).toHaveAttribute("aria-selected", "true");
    await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  } finally {
    if (agentId) await db.query("DELETE FROM agent WHERE id = $1", [agentId]);
    if (runtimeId) await db.query("DELETE FROM agent_runtime WHERE id = $1", [runtimeId]);
    await db.end();
    await api.cleanup();
  }
});
