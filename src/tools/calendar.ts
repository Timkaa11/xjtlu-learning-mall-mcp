import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { scrapePage, daysUntilStr, truncate } from "../services/moodle.js";
import { MOODLE_BASE_URL, CHARACTER_LIMIT } from "../constants.js";

export function registerCalendarTools(server: McpServer): void {

  server.registerTool("lm_get_upcoming_events", {
    title: "Get Upcoming Deadlines & Events",
    description: `Get upcoming assignments, quizzes, and events from your Learning Mall calendar.
Returns events sorted by date with urgency indicators.`,
    inputSchema: z.object({}).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false }
  }, async () => {
    const events = await scrapePage(
      `${MOODLE_BASE_URL}/calendar/view.php?view=upcoming`,
      async (page) => {
        return page.evaluate(() => {
          const results: Array<{ name: string; course: string; date: string; type: string; url: string }> = [];
          document.querySelectorAll(".event, [data-region='event-item'], .calendar_event").forEach(el => {
            const link = el.querySelector("a") as HTMLAnchorElement | null;
            const name = el.querySelector(".name, h3, .event-name, a")?.textContent?.trim();
            const course = el.querySelector(".course, .calendar_course_title, .badge")?.textContent?.trim() ?? "";
            const date = el.querySelector(".date, time, .calendar-event-date")?.textContent?.trim() ?? "";
            const type = (el.className.match(/calendar_event_(\w+)/) ?? [])[1] ?? "event";
            if (name) {
              results.push({ name, course, date, type, url: link?.href ?? "" });
            }
          });
          return results;
        });
      }
    );

    if (events.length === 0) {
      return { content: [{ type: "text", text: "No upcoming events found on calendar." }] };
    }

    const lines = events.map((e) => {
      const urgency = daysUntilStr(e.date);
      const course = e.course ? ` [${e.course}]` : "";
      const icon = e.type === "assign" ? "📝" : e.type === "quiz" ? "🧪" : "📌";
      return `${icon}${course} **${e.name}**${urgency}\n   📅 ${e.date || "No date"}`;
    });

    const text = `📅 Upcoming Events (${events.length}):\n\n` + lines.join("\n\n");
    return { content: [{ type: "text", text: truncate(text, CHARACTER_LIMIT) }] };
  });
}
