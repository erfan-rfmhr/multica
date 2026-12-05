import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test(`Persian sign-in layout fits at ${width}px`, async ({ page, context, baseURL }) => {
    if (!baseURL) throw new Error("A base URL is required");
    await page.setViewportSize({ width, height: 844 });
    await context.addCookies([{ name: "multica-locale", value: "fa", url: baseURL }]);
    await context.route("**/api/config", (route) => route.fulfill({
      json: { allow_signup: true, google_client_id: "", feature_flags: {} },
    }));
    await context.route("**/api/me", (route) => route.fulfill({ status: 401, json: { error: "Not authenticated" } }));
    await context.routeWebSocket((url) => url.pathname === "/ws", (socket) => socket.close());

    await page.goto("/login", { waitUntil: "load" });
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator('[data-slot="card-title"]')).toHaveText("ورود به Multica");
    const email = page.locator("#login-email");
    await page.waitForFunction(() => {
      const input = document.querySelector("#login-email");
      return input && Object.keys(input).some((key) => key.startsWith("__reactProps$"));
    });
    await email.fill("person@example.com");
    await expect(email).toHaveCSS("direction", "ltr");
    await expect(page.locator('button[type="submit"][form="login-form"]')).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const control of [email, page.locator('button[type="submit"][form="login-form"]')]) {
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
  });
}
