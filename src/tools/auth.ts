import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { chromium, type Browser } from "playwright";
import { setContext, isLoggedIn, scrapePage } from "../services/moodle.js";
import { MOODLE_BASE_URL } from "../constants.js";

let activeBrowser: Browser | null = null;

async function getExecutablePath(): Promise<string | undefined> {
  const { existsSync } = await import("fs");
  const paths = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/chromium-browser",
  ];
  return paths.find(p => existsSync(p));
}

export function registerAuthTools(server: McpServer): void {

  server.registerTool("lm_browser_login", {
    title: "Open Learning Mall Login Browser",
    description: `Opens a browser to XJTLU Learning Mall login page.
STEP 1 OF 2 — Log in manually (XJTLU account + 2FA), then call lm_check_login.
Returns immediately.`,
    inputSchema: z.object({}).strict(),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  }, async () => {
    if (activeBrowser) {
      await activeBrowser.close().catch(() => null);
      activeBrowser = null;
    }

    const executablePath = await getExecutablePath();
    activeBrowser = await chromium.launch({
      headless: false,
      ...(executablePath ? { executablePath } : {}),
      args: ["--no-sandbox"]
    });

    const context = await activeBrowser.newContext();
    const page = await context.newPage();
    await page.goto(`${MOODLE_BASE_URL}/local/login/index.php`, { waitUntil: "domcontentloaded" });

    // Store context immediately — we keep the browser open
    setContext(context);

    return {
      content: [{ type: "text", text: "🌐 Browser open!\n\n➡️ Log in with XJTLU account + 2FA.\n\nOnce on the dashboard, call **lm_check_login**." }]
    };
  });

  server.registerTool("lm_check_login", {
    title: "Confirm Login",
    description: `STEP 2 OF 2 — Call after logging in in the browser.
Verifies you're logged in and activates all lm_* tools.
Browser stays open in the background for data access.`,
    inputSchema: z.object({}).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false }
  }, async () => {
    if (!isLoggedIn()) {
      return { content: [{ type: "text", text: "❌ No browser open. Call lm_browser_login first." }] };
    }

    // Check current URL to see if logged in
    const result = await scrapePage(`${MOODLE_BASE_URL}/my/`, async (page) => {
      const url = page.url();
      const isOnLogin = url.includes("/login/") || url.includes("local/login");
      if (isOnLogin) return null;

      // Extract user info from page
      const userInfo = await page.evaluate(() => {
        const nameEl = document.querySelector(".usertext, .usermenu .usertext, [data-region='user-menu'] .usertext, .login-info .username");
        return {
          name: nameEl?.textContent?.trim() ?? "Unknown",
          url: window.location.href
        };
      });
      return userInfo;
    });

    if (!result) {
      return {
        content: [{ type: "text", text: "⏳ Still on login page. Finish logging in then call lm_check_login again." }]
      };
    }

    return {
      content: [{
        type: "text",
        text: `✅ Logged in successfully!\n\n👤 ${result.name}\n\nAll lm_* tools are ready!\nBrowser is running in background for data access.`
      }]
    };
  });

  server.registerTool("lm_get_site_info", {
    title: "Get Site Info",
    description: "Verify connection to Learning Mall. Returns your name and login status.",
    inputSchema: z.object({}).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async () => {
    const result = await scrapePage(`${MOODLE_BASE_URL}/my/`, async (page) => {
      return page.evaluate(() => ({
        url: window.location.href,
        title: document.title,
        name: document.querySelector(".usertext, .usermenu .usertext")?.textContent?.trim() ?? "Unknown"
      }));
    });
    return {
      content: [{ type: "text", text: `📚 XJTLU Learning Mall\n\n👤 ${result.name}\n🌐 ${result.url}\n📄 ${result.title}` }]
    };
  });
}
