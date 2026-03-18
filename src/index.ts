import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createMcpHandler } from "agents/mcp";
import { CanvasApi } from "./canvas-api.js";
import { registerCourseTools } from "./tools/courses.js";
import { registerAssignmentTools } from "./tools/assignments.js";
import { registerGradeTools } from "./tools/grades.js";
import { registerCalendarTools } from "./tools/calendar.js";
import { registerDiscussionTools } from "./tools/discussions.js";
import { registerUserTools } from "./tools/user.js";

const APP_VERSION = "1.0.0";

function parseBearer(authHeader: string): { school: string; token: string } {
  // Expected format: "Bearer school:canvas_token"
  const bearer = authHeader.replace(/^Bearer\s+/i, "");
  const colonIndex = bearer.indexOf(":");
  if (colonIndex === -1) {
    throw new Error(
      'Invalid Bearer Token format. Expected "school:your_canvas_token" (e.g. "grambling:7~abc123...").',
    );
  }

  const school = bearer.slice(0, colonIndex).toLowerCase().trim();
  const token = bearer.slice(colonIndex + 1).trim();

  if (!school || !/^[a-z0-9-]+$/.test(school)) {
    throw new Error(
      `Invalid school name "${school}". Use your Canvas subdomain (e.g. "grambling" from grambling.instructure.com).`,
    );
  }
  if (!token) {
    throw new Error("Canvas API token is empty. Generate one in Canvas: Settings > New Access Token.");
  }

  return { school, token };
}

function createServer(school: string, token: string): McpServer {
  const server = new McpServer({
    name: "Canvas LMS",
    version: "1.0.0",
  });

  const api = new CanvasApi(school, token);

  registerCourseTools(server, api);
  registerAssignmentTools(server, api);
  registerGradeTools(server, api);
  registerCalendarTools(server, api);
  registerDiscussionTools(server, api);
  registerUserTools(server, api);

  return server;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, mcp-session-id, MCP-Protocol-Version",
  "Access-Control-Expose-Headers": "mcp-session-id",
  "Access-Control-Max-Age": "86400",
};

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body, null, 2), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
      ...(init.headers ?? {}),
    },
  });
}

function sanitizeHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of headers.entries()) {
    result[key] = key.toLowerCase() === "authorization" ? "[redacted]" : value;
  }

  return result;
}

function formatError(error: unknown): { name: string; message: string; stack?: string } {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    name: "NonErrorThrow",
    message: typeof error === "string" ? error : JSON.stringify(error),
  };
}

async function sendErrorAlert(request: Request, error: unknown, env: Env): Promise<void> {
  if (!env.ERROR_ALERT_WEBHOOK_URL) {
    return;
  }

  const url = new URL(request.url);
  const formattedError = formatError(error);
  const payload = {
    text: `canvas-mcp Worker error on ${request.method} ${url.pathname}: ${formattedError.message}`,
    content: `canvas-mcp Worker error on ${request.method} ${url.pathname}: ${formattedError.message}`,
    app: "canvas-mcp",
    environment: env.ENVIRONMENT ?? "production",
    request: {
      method: request.method,
      url: request.url,
      path: url.pathname,
      headers: sanitizeHeaders(request.headers),
      cfRay: request.headers.get("cf-ray"),
    },
    error: formattedError,
    occurredAt: new Date().toISOString(),
  };

  await fetch(env.ERROR_ALERT_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    try {
      const url = new URL(request.url);

      // Handle CORS preflight (no auth needed)
      if (request.method === "OPTIONS") {
        return new Response(null, { headers: CORS_HEADERS });
      }

      // Root path — usage info
      if (url.pathname === "/" || url.pathname === "") {
        return jsonResponse({
          name: "Canvas LMS MCP Server",
          version: APP_VERSION,
          setup: {
            server_url: "https://canvas-mcp.workers.dev/mcp",
            bearer_token: "yourschool:your_canvas_api_token",
            example: "grambling:7~aBcDeFg123456...",
          },
          instructions: [
            "1. Go to your Canvas → Settings → New Access Token",
            "2. Copy the token (starts with a number and ~)",
            "3. In your MCP client, set:",
            "   Server URL: https://canvas-mcp.workers.dev/mcp",
            "   Bearer Token: yourschool:your_token",
            "   (e.g. grambling:7~aBcDeFg123456...)",
          ],
        });
      }

      // Lightweight health probe endpoint for uptime monitoring.
      if (url.pathname === "/health") {
        return jsonResponse({
          ok: true,
          service: "canvas-mcp",
          version: APP_VERSION,
          timestamp: new Date().toISOString(),
        });
      }

      // Only serve /mcp
      if (url.pathname !== "/mcp") {
        return jsonResponse(
          {
            error: "Not found. Use /mcp as the server URL.",
          },
          { status: 404 },
        );
      }

      // Extract and parse Bearer token → school + canvas token
      const authHeader = request.headers.get("Authorization");
      if (!authHeader) {
        return jsonResponse(
          {
            error:
              'Missing Authorization header. Set Bearer Token to "yourschool:your_canvas_token".',
          },
          { status: 401 },
        );
      }

      let school: string;
      let token: string;
      try {
        ({ school, token } = parseBearer(authHeader));
      } catch (err) {
        return jsonResponse({ error: (err as Error).message }, { status: 401 });
      }

      // Create per-request MCP server and handle
      const server = createServer(school, token);
      const handler = createMcpHandler(server, { route: "/mcp" });
      return handler(request, env, ctx);
    } catch (error) {
      console.error("Unhandled Worker error", error);
      ctx.waitUntil(sendErrorAlert(request, error, env));

      return jsonResponse(
        {
          error: "Internal server error.",
        },
        { status: 500 },
      );
    }
  },
} satisfies ExportedHandler<Env>;
