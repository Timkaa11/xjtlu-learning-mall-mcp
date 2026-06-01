import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { scrapePage, daysUntilStr, truncate } from "../services/moodle.js";
import { MOODLE_BASE_URL, CHARACTER_LIMIT } from "../constants.js";

export function registerAssignmentTools(server: McpServer): void {

  server.registerTool("lm_get_assignments", {
    title: "Get Assignments for a Course",
    description: `Get all assignments in a course with due dates and submission status.
Args:
  - course_id: Course ID from lm_get_courses`,
    inputSchema: z.object({
      course_id: z.string().min(1).describe("Course ID from lm_get_courses")
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ course_id }) => {
    const assignments = await scrapePage(
      `${MOODLE_BASE_URL}/mod/assign/index.php?id=${course_id}`,
      async (page) => {
        return page.evaluate(() => {
          const results: Array<{ name: string; due: string; status: string; url: string }> = [];
          document.querySelectorAll("table tr").forEach(row => {
            const cells = row.querySelectorAll("td");
            if (cells.length >= 2) {
              const link = row.querySelector("a") as HTMLAnchorElement | null;
              const name = link?.textContent?.trim();
              const due = cells[1]?.textContent?.trim() ?? "";
              const status = cells[cells.length - 1]?.textContent?.trim() ?? "";
              if (name && link?.href) {
                results.push({ name, due, status, url: link.href });
              }
            }
          });
          return results;
        });
      }
    );

    if (assignments.length === 0) {
      return { content: [{ type: "text", text: `No assignments found for course ${course_id}.` }] };
    }

    const lines = assignments.map((a, i) => {
      const urgency = daysUntilStr(a.due);
      return `${i + 1}. **${a.name}**${urgency}\n   📅 Due: ${a.due || "No date"} | Status: ${a.status}\n   🔗 ${a.url}`;
    });

    const text = `📋 Assignments in course ${course_id} (${assignments.length}):\n\n` + lines.join("\n\n");
    return { content: [{ type: "text", text: truncate(text, CHARACTER_LIMIT) }] };
  });
}
