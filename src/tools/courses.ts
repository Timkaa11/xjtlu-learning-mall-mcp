import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { scrapePage, truncate } from "../services/moodle.js";
import { MOODLE_BASE_URL, CHARACTER_LIMIT } from "../constants.js";

export function registerCourseTools(server: McpServer): void {

  server.registerTool("lm_get_courses", {
    title: "Get My Enrolled Courses",
    description: `List all courses you are enrolled in on Learning Mall Core.
Returns course names, IDs, and links scraped from your dashboard.`,
    inputSchema: z.object({}).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async () => {
    const courses = await scrapePage(`${MOODLE_BASE_URL}/my/`, async (page) => {
      return page.evaluate(() => {
        const results: Array<{ id: string; name: string; url: string; progress?: string }> = [];
        // Try multiple Moodle course card selectors
        const selectors = [
          ".coursebox", ".course-card", "[data-region='course-card']",
          ".dashboard-card", ".card.dashboard-card", ".course-list-item",
          "li[data-courseid]", "[data-courseid]"
        ];
        for (const sel of selectors) {
          const els = document.querySelectorAll(sel);
          if (els.length > 0) {
            els.forEach(el => {
              const link = el.querySelector("a[href*='/course/view.php']") as HTMLAnchorElement | null;
              const name = el.querySelector(".coursename, .course-title, h3, h4, .card-title")?.textContent?.trim();
              const progress = el.querySelector(".completion-progress, .percentage")?.textContent?.trim();
              const courseId = (el as HTMLElement).dataset.courseid ??
                link?.href.match(/id=(\d+)/)?.[1];
              if (name && (link || courseId)) {
                results.push({
                  id: courseId ?? "",
                  name,
                  url: link?.href ?? "",
                  progress
                });
              }
            });
            if (results.length > 0) break;
          }
        }
        return results;
      });
    });

    if (courses.length === 0) {
      return { content: [{ type: "text", text: "No courses found on dashboard. Try navigating to your courses page first." }] };
    }

    const lines = courses.map((c, i) =>
      `${i + 1}. [ID: ${c.id}] **${c.name}**${c.progress ? ` — ${c.progress}` : ""}\n   ${c.url}`
    );

    const text = `📚 Your Courses (${courses.length}):\n\n` + lines.join("\n\n");
    return { content: [{ type: "text", text: truncate(text, CHARACTER_LIMIT) }] };
  });

  server.registerTool("lm_get_course_contents", {
    title: "Get Course Contents",
    description: `Get all sections and activities in a course.
Args:
  - course_id: Course ID number (from lm_get_courses)`,
    inputSchema: z.object({
      course_id: z.string().min(1).describe("Course ID from lm_get_courses")
    }).strict(),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ course_id }) => {
    const contents = await scrapePage(
      `${MOODLE_BASE_URL}/course/view.php?id=${course_id}`,
      async (page) => {
        return page.evaluate(() => {
          const sections: Array<{ name: string; activities: Array<{ name: string; type: string; url: string; due?: string }> }> = [];
          document.querySelectorAll(".section, [data-for='section'], li.section").forEach(sec => {
            const sectionName = sec.querySelector(".sectionname, h3, .section-title")?.textContent?.trim() ?? "Section";
            const activities: Array<{ name: string; type: string; url: string; due?: string }> = [];
            sec.querySelectorAll(".activity, .modtype_assign, .modtype_quiz, .modtype_forum, .modtype_resource, li.activity").forEach(act => {
              const link = act.querySelector("a") as HTMLAnchorElement | null;
              const name = act.querySelector(".instancename, .activitytitle, a")?.textContent?.trim().replace("File", "").replace("Assignment", "").trim();
              const type = (act.className.match(/modtype_(\w+)/) ?? act.className.match(/mod-(\w+)/))?.[1] ?? "item";
              const due = act.querySelector(".due-date, .date, [data-type='due']")?.textContent?.trim();
              if (name && link?.href) {
                activities.push({ name, type, url: link.href, due });
              }
            });
            if (activities.length > 0) sections.push({ name: sectionName, activities });
          });
          return sections;
        });
      }
    );

    if (contents.length === 0) {
      return { content: [{ type: "text", text: `No contents found for course ${course_id}.` }] };
    }

    const lines: string[] = [`📖 Course ${course_id} Contents:\n`];
    for (const sec of contents) {
      lines.push(`\n## 📂 ${sec.name}`);
      for (const act of sec.activities) {
        const due = act.due ? ` | ${act.due}` : "";
        lines.push(`  • [${act.type.toUpperCase()}] ${act.name}${due}`);
      }
    }
    return { content: [{ type: "text", text: truncate(lines.join("\n"), CHARACTER_LIMIT) }] };
  });
}
