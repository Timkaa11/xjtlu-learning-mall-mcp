import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { registerAuthTools } from "./tools/auth.js";
import { registerCourseTools } from "./tools/courses.js";
import { registerAssignmentTools } from "./tools/assignments.js";
import { registerGradeTools } from "./tools/grades.js";
import { registerCalendarTools } from "./tools/calendar.js";
import {
  registerNotificationTools,
  registerForumTools,
  registerQuizTools
} from "./tools/activity.js";

// ─── Server Setup ─────────────────────────────────────────────────────────────

const server = new McpServer({
  name: "learningmall-mcp-server",
  version: "1.0.0"
});

// Register all tool groups
registerAuthTools(server);
registerCourseTools(server);
registerAssignmentTools(server);
registerGradeTools(server);
registerCalendarTools(server);
registerNotificationTools(server);
registerForumTools(server);
registerQuizTools(server);

// ─── Transport ────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Only log to stderr so stdout stays clean for MCP protocol
  console.error("XJTLU Learning Mall MCP Server started (stdio)");
  if (process.env.LM_TOKEN) {
    console.error("✅ LM_TOKEN found — ready to use");
  } else {
    console.error("⚠️  No LM_TOKEN set — call lm_login first");
  }
}

main().catch((error: unknown) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
