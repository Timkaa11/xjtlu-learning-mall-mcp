import { type BrowserContext } from "playwright";

// ─── Global browser context (stays alive across tool calls) ──────────────────
let activeContext: BrowserContext | null = null;

export function setContext(ctx: BrowserContext): void {
  activeContext = ctx;
}

export function getContext(): BrowserContext {
  if (!activeContext) {
    throw new Error("Not logged in. Call lm_browser_login then lm_check_login first.");
  }
  return activeContext;
}

export function isLoggedIn(): boolean {
  return activeContext !== null;
}

// ─── Open a page, run a scraper function, close the page ─────────────────────
export async function scrapePage<T>(
  url: string,
  scraper: (page: import("playwright").Page) => Promise<T>
): Promise<T> {
  const ctx = getContext();
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    return await scraper(page);
  } finally {
    await page.close().catch(() => null);
  }
}

// ─── Utility Helpers ──────────────────────────────────────────────────────────
export function formatTimestamp(ts: number): string {
  if (!ts || ts === 0) return "No date set";
  return new Date(ts * 1000).toLocaleDateString("en-GB", {
    weekday: "short", year: "numeric", month: "short",
    day: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "No date";
  return dateStr.trim();
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ").trim();
}

export function truncate(text: string, limit: number): string {
  if (text.length <= limit) return text;
  return text.slice(0, limit) + `\n\n[... truncated]`;
}

export function daysUntilStr(dateStr: string): string {
  if (!dateStr || dateStr === "No date") return "";
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const days = Math.round((date.getTime() - now.getTime()) / 86400000);
    if (days < 0) return ` 🔴 ${Math.abs(days)}d overdue`;
    if (days === 0) return " 🔴 TODAY";
    if (days === 1) return " 🟠 tomorrow";
    if (days <= 3) return ` 🟠 ${days}d`;
    if (days <= 7) return ` 🟡 ${days}d`;
    return ` (${days}d)`;
  } catch { return ""; }
}
