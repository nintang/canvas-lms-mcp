# Canvas LMS MCP Server

A remote MCP (Model Context Protocol) server for [Canvas LMS](https://www.instructure.com/canvas) deployed on Cloudflare Workers. Connect any MCP-compatible AI agent to your Canvas account with just two fields.

## Setup

### 1. Get your Canvas API token

Go to your Canvas instance → **Settings** → **New Access Token** → copy the token (it starts with a number and `~`).

### 2. Connect your MCP client

| Field | Value |
|-------|-------|
| **Server URL** | `https://canvas-mcp.workers.dev/mcp` |
| **Bearer Token** | `yourschool:your_canvas_api_token` |

The bearer token format is `school:token` where:
- **school** — your Canvas subdomain (e.g. `grambling` from `grambling.instructure.com`)
- **token** — your Canvas API token

**Example:**
```
Server URL:    https://canvas-mcp.workers.dev/mcp
Bearer Token:  grambling:7~aBcDeFg123456...
```

## Available Tools

| Tool | Description |
|------|-------------|
| `list_courses` | List all enrolled courses |
| `get_course` | Get course details including syllabus |
| `list_assignments` | List assignments (filter by past, upcoming, overdue, etc.) |
| `get_assignment` | Get assignment details |
| `submit_assignment` | Submit text or URL to an assignment |
| `get_grades` | Get grades for a course |
| `get_submissions` | Get your submissions and scores |
| `get_missing_assignments` | Get all missing/overdue assignments across courses |
| `get_upcoming` | Get upcoming events and assignments |
| `get_todo` | Get Canvas to-do items |
| `get_calendar` | Get calendar events for a date range |
| `list_announcements` | List course announcements |
| `list_discussions` | List discussion topics |
| `get_discussion` | Get a discussion with all replies |
| `post_discussion` | Post a reply to a discussion |
| `get_user` | Get your Canvas profile |

## Development

### Prerequisites

- Node.js 18+
- A Cloudflare account (for deployment)
- A Canvas API token (for testing)

### Local setup

```bash
git clone https://github.com/your-username/canvas-mcp.git
cd canvas-mcp
npm install
```

Create a `.env.test` file for running tests:

```
TEST_SCHOOL=yourschool
TEST_TOKEN=your_canvas_api_token
```

### Commands

```bash
npm run dev      # Start local dev server
npm test         # Run test suite
npm run deploy   # Deploy to Cloudflare Workers
```

### Error alerts

The Worker now exposes a health endpoint at `/health` and can send an alert when it hits an unexpected internal error.

Set a webhook destination before deploying:

```bash
npx wrangler secret put ERROR_ALERT_WEBHOOK_URL
```

Recommended destinations:
- Slack incoming webhook
- Discord webhook
- A webhook-to-email service if you want email notifications

Optional runtime variable:

```bash
npx wrangler deploy --var ENVIRONMENT:production
```

Example health check:

```bash
curl https://canvas-mcp.workers.dev/health
```

### Testing locally

```bash
# Start the dev server
npm run dev

# Test with curl
curl -X POST http://localhost:8787/mcp \
  -H "Authorization: Bearer yourschool:your_token" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}'
```

## Architecture

```
MCP Client → POST /mcp (Authorization: Bearer school:token)
    ↓
Cloudflare Worker
    1. Parse school + token from bearer header
    2. Create per-request MCP server
    3. Proxy Canvas API calls to school.instructure.com
    ↓
Canvas LMS API (https://school.instructure.com/api/v1/...)
```

- **Stateless** — no database, no Durable Objects, each request carries all context
- **Per-request isolation** — every request gets a fresh MCP server instance
- **Zero cost at rest** — Cloudflare Workers only bill per request

## Tech Stack

- [Cloudflare Workers](https://workers.cloudflare.com/) — serverless runtime
- [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/typescript-sdk) — MCP server SDK
- [agents](https://www.npmjs.com/package/agents) — Cloudflare's MCP handler for Workers
- [Zod](https://zod.dev/) — input validation
- [Vitest](https://vitest.dev/) — test framework

## License

MIT
