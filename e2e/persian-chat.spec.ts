import { expect, test } from "@playwright/test";
import pg from "pg";
import { createTestApi } from "./helpers";

const databaseUrl = process.env.DATABASE_URL ?? "postgres://multica:multica@localhost:5432/multica?sslmode=disable";

for (const width of [320, 390]) {
  test(`Persian chat keeps composer controls in bounds at ${width}px`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("A base URL is required");
    const api = await createTestApi();
    const db = new pg.Client(databaseUrl);
    await db.connect();
    let runtimeId: string | undefined;
    let agentId: string | undefined;
    let sessionId: string | undefined;
    try {
      const [workspace] = await api.getWorkspaces();
      if (!workspace) throw new Error("A workspace is required");
      const user = await db.query('SELECT id FROM "user" WHERE email = $1', [api.getEmail()]);
      const userId = user.rows[0].id;
      const runtime = await db.query(
        `INSERT INTO agent_runtime (workspace_id, daemon_id, name, runtime_mode, provider, status, device_info, metadata, last_seen_at)
         VALUES ($1, NULL, 'RTL test runtime', 'cloud', 'e2e_chat_runtime', 'online', 'RTL test', '{}'::jsonb, now()) RETURNING id`,
        [workspace.id],
      );
      runtimeId = runtime.rows[0].id;
      const agent = await db.query(
        `INSERT INTO agent (workspace_id, name, description, runtime_mode, runtime_config, runtime_id, visibility, max_concurrent_tasks, owner_id)
         VALUES ($1, 'RTL test agent', '', 'cloud', '{}'::jsonb, $2, 'workspace', 1, $3) RETURNING id`,
        [workspace.id, runtimeId, userId],
      );
      agentId = agent.rows[0].id;
      const session = await db.query(
        `INSERT INTO chat_session (workspace_id, agent_id, creator_id, title, status, explicitly_created_at)
         VALUES ($1, $2, $3, 'گفت‌وگو درباره MULT-123', 'active', now()) RETURNING id`,
        [workspace.id, agentId, userId],
      );
      sessionId = session.rows[0].id;
      await db.query(
        "INSERT INTO chat_message (chat_session_id, role, content) VALUES ($1, 'user', $2)",
        [sessionId, "Please review MULT-123."],
      );
      await page.setViewportSize({ width, height: 844 });
      await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
      await page.addInitScript((token) => localStorage.setItem("multica_token", token), api.getToken()!);
      await page.goto(`/${workspace.slug}/chat?session=${sessionId}`, { waitUntil: "domcontentloaded" });
      const composer = page.locator('[data-slot="chat-input-surface"]');
      await expect(composer).toBeVisible({ timeout: 20000 });
      const message = page.getByText("Please review MULT-123.", { exact: true });
      await expect(message).toBeVisible();
      await expect(message).toHaveCSS("unicode-bidi", "plaintext");
      const send = composer.getByRole("button", { name: "Send" });
      await expect(send).toBeVisible();
      const bounds = await composer.boundingBox();
      const sendBounds = await send.boundingBox();
      expect(bounds).not.toBeNull();
      expect(sendBounds).not.toBeNull();
      expect(sendBounds!.x).toBeGreaterThanOrEqual(bounds!.x);
      expect(sendBounds!.x + sendBounds!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width);
      expect(sendBounds!.x).toBeLessThan(bounds!.x + bounds!.width / 2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    } finally {
      if (sessionId) {
        await db.query("DELETE FROM chat_message WHERE chat_session_id = $1", [sessionId]);
        await db.query("DELETE FROM chat_session WHERE id = $1", [sessionId]);
      }
      if (agentId) await db.query("DELETE FROM agent WHERE id = $1", [agentId]);
      if (runtimeId) await db.query("DELETE FROM agent_runtime WHERE id = $1", [runtimeId]);
      await db.end();
      await api.cleanup();
    }
  });
}
