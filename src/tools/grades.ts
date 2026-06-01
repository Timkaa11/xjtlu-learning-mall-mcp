import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { scrapePage, truncate } from "../services/moodle.js";
import { MOODLE_BASE_URL, CHARACTER_LIMIT } from "../constants.js";

export function registerGradeTools(server: McpServer): void {

  server.registerTool("lm_get_grades", {
    title: "Get Grades for a Course",
    description: `Get your full grade report for a course.
Args:
  - course_id: Course ID from lm_get_courses`,
    inputSchema: z.object({
      course_id: z.string().min(1).describe("Course ID from lm_get_courses")
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ course_id }) => {
    const grades = await scrapePage(
      `${MOODLE_BASE_URL}/grade/report/user/index.php?id=${course_id}`,
      async (page) => {
        return page.evaluate(() => {
          const results: Array<{ item: string; grade: string; range: string; percentage: string; feedback: string }> = [];
          document.querySelectorAll("table tr").forEach(row => {
            const cells = row.querySelectorAll("td, th");
            if (cells.length >= 2) {
              const item = cells[0]?.textContent?.trim() ?? "";
              const grade = cells[1]?.textContent?.trim() ?? "";
              const range = cells[2]?.textContent?.trim() ?? "";
              const percentage = cells[3]?.textContent?.trim() ?? "";
              const feedback = cells[cells.length - 1]?.textContent?.trim() ?? "";
              if (item && !item.toLowerCase().includes("grade item") && grade) {
                results.push({ item, grade, range, percentage, feedback });
              }
            }
          });
          return results;
        });
      }
    );

    if (grades.length === 0) {
      return { content: [{ type: "text", text: `No grades found for course ${course_id}.` }] };
    }

    const lines = grades.map(g => {
      const pct = g.percentage ? ` (${g.percentage})` : "";
      const fb = g.feedback && g.feedback !== g.grade ? `\n   💬 ${g.feedback.slice(0, 100)}` : "";
      return `📌 **${g.item}**: ${g.grade}${g.range ? ` / ${g.range}` : ""}${pct}${fb}`;
    });

    const text = `🎓 Grades — Course ${course_id}:\n\n` + lines.join("\n");
    return { content: [{ type: "text", text: truncate(text, CHARACTER_LIMIT) }] };
  });
}
