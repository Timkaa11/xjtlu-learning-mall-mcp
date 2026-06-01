import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { scrapePage } from "../services/moodle.js";
import { MOODLE_BASE_URL } from "../constants.js";

export function registerNotificationTools(server: McpServer): void {
  server.registerTool("lm_get_notifications", {
    title: "Get Notifications",
    description: "Get your latest notifications from Learning Mall.",
    inputSchema: z.object({}).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false }
  }, async () => {
    const notifs = await scrapePage(
      `${MOODLE_BASE_URL}/message/output/popup/notifications.php`,
      async (page) => {
        return page.evaluate(() => {
          const results: Array<{ subject: string; time: string; read: boolean }> = [];
          document.querySelectorAll(".notification, [data-region='notification']").forEach(el => {
            const subject = el.querySelector(".notification-subject, .subject, h6")?.textContent?.trim() ?? "";
            const time = el.querySelector("time, .time, .notification-date")?.textContent?.trim() ?? "";
            const read = !el.classList.contains("unread");
            if (subject) results.push({ subject, time, read });
          });
          return results;
        });
      }
    );

    if (notifs.length === 0) {
      return { content: [{ type: "text", text: "No notifications found." }] };
    }

    const lines = notifs.map(n => {
      const icon = n.read ? "📭" : "📬";
      return `${icon} **${n.subject}**\n   ${n.time}`;
    });

    return { content: [{ type: "text", text: `🔔 Notifications:\n\n` + lines.join("\n\n") }] };
  });
}

export function registerForumTools(server: McpServer): void {
  server.registerTool("lm_get_forums", {
    title: "Get Course Forums",
    description: `Get forums and recent discussions in a course.
Args:
  - course_id: Course ID from lm_get_courses`,
    inputSchema: z.object({
      course_id: z.string().min(1).describe("Course ID")
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ course_id }) => {
    const forums = await scrapePage(
      `${MOODLE_BASE_URL}/mod/forum/index.php?id=${course_id}`,
      async (page) => {
        return page.evaluate(() => {
          const results: Array<{ name: string; discussions: string; url: string }> = [];
          document.querySelectorAll("table tr").forEach(row => {
            const link = row.querySelector("a") as HTMLAnchorElement | null;
            const name = link?.textContent?.trim();
            const cells = row.querySelectorAll("td");
            const discussions = cells[1]?.textContent?.trim() ?? "";
            if (name && link?.href) {
              results.push({ name, discussions, url: link.href });
            }
          });
          return results;
        });
      }
    );

    if (forums.length === 0) {
      return { content: [{ type: "text", text: "No forums found." }] };
    }

    const lines = forums.map(f =>
      `💬 **${f.name}** — ${f.discussions} discussions\n   🔗 ${f.url}`
    );
    return { content: [{ type: "text", text: `Forums:\n\n` + lines.join("\n\n") }] };
  });
}

export function registerQuizTools(server: McpServer): void {
  server.registerTool("lm_get_quizzes", {
    title: "Get Quizzes for a Course",
    description: `Get all quizzes in a course with open/close dates.
Args:
  - course_id: Course ID from lm_get_courses`,
    inputSchema: z.object({
      course_id: z.string().min(1).describe("Course ID")
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ course_id }) => {
    const quizzes = await scrapePage(
      `${MOODLE_BASE_URL}/mod/quiz/index.php?id=${course_id}`,
      async (page) => {
        return page.evaluate(() => {
          const results: Array<{ name: string; closes: string; attempts: string; url: string }> = [];
          document.querySelectorAll("table tr").forEach(row => {
            const link = row.querySelector("a") as HTMLAnchorElement | null;
            const name = link?.textContent?.trim();
            const cells = row.querySelectorAll("td");
            const closes = cells[1]?.textContent?.trim() ?? "";
            const attempts = cells[2]?.textContent?.trim() ?? "";
            if (name && link?.href) {
              results.push({ name, closes, attempts, url: link.href });
            }
          });
          return results;
        });
      }
    );

    if (quizzes.length === 0) {
      return { content: [{ type: "text", text: "No quizzes found." }] };
    }

    const lines = quizzes.map(q =>
      `🧪 **${q.name}**\n   ⏰ Closes: ${q.closes || "No date"} | Attempts: ${q.attempts || "—"}\n   🔗 ${q.url}`
    );
    return { content: [{ type: "text", text: `Quizzes:\n\n` + lines.join("\n\n") }] };
  });
}
