# XJTLU Learning Mall MCP Server

Connect Claude (or any MCP client) directly to **XJTLU Learning Mall Core** — your university's Moodle-based LMS.

Ask things like:
- *"What assignments are due this week?"*
- *"Show me my grades for MTH002"*
- *"Any upcoming quizzes?"*
- *"What's in my supply chain course?"*

---

## How it works

Uses a real browser (Playwright + Chromium) to log in and scrape your Learning Mall pages — no API tokens needed, works with 2FA and XJTLU SSO.

---

## Requirements

- [Node.js](https://nodejs.org/) v18+
- [Claude Desktop](https://claude.ai/download)
- macOS / Linux (Windows untested)

---

## Setup

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/learningmall-mcp-server.git
cd learningmall-mcp-server
npm install
npm run build
npx playwright install chromium
```

### 2. Add to Claude Desktop config

Open `~/Library/Application Support/Claude/claude_desktop_config.json` and add:

```json
{
  "mcpServers": {
    "xjtlu": {
      "command": "node",
      "args": ["/path/to/learningmall-mcp-server/dist/index.js"]
    }
  }
}
```

Replace `/path/to/` with your actual path, e.g. `/Users/yourname/learningmall-mcp-server`.

### 3. Restart Claude Desktop

---

## Usage

**Step 1** — Say: *"open Learning Mall browser"*
→ A browser window opens to the XJTLU login page

**Step 2** — Log in normally with your XJTLU account + 2FA

**Step 3** — Say: *"check login"*
→ Session is captured, browser stays open in background

**Now ask anything:**
- *"What courses am I in?"*
- *"Show assignments for course 12345"*
- *"What are my grades in MTH002?"*
- *"Any upcoming deadlines?"*

---

## Available Tools

| Tool | Description |
|------|-------------|
| `lm_browser_login` | Opens browser to login page |
| `lm_check_login` | Confirms login and activates tools |
| `lm_get_site_info` | Check connection |
| `lm_get_courses` | List enrolled courses |
| `lm_get_course_contents` | Browse sections & activities |
| `lm_get_assignments` | Assignments with due dates |
| `lm_get_grades` | Grade report for a course |
| `lm_get_upcoming_events` | Calendar deadlines |
| `lm_get_notifications` | Your notifications |
| `lm_get_forums` | Course forums |
| `lm_get_quizzes` | Quizzes and attempt history |

---

## Notes

- The browser window stays open in the background while you use the tools
- Session expires when you restart Claude Desktop — just log in again
- Built for XJTLU but should work on any Moodle instance (change `LM_BASE_URL` in `src/constants.ts`)

---

## Built by

[Tamerlan Yakubov](https://github.com/YOUR_USERNAME) — XJTLU Intelligent Supply Chain Management student

---

## License

MIT
