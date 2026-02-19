import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CanvasApi, toolHandler } from "../canvas-api.js";

const outputSchema = { result: z.any().describe("Canvas API response") };

export function registerCalendarTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "get_upcoming",
    {
      description: "Get upcoming events and assignments for the next N days",
      outputSchema,
      inputSchema: {
        days: z
          .number()
          .default(7)
          .describe("Number of days to look ahead (default: 7)"),
      },
    },
    async () =>
      toolHandler(() => api.fetch("/users/self/upcoming_events")),
  );

  server.registerTool(
    "get_todo",
    {
      description: "Get your Canvas to-do items (things that need attention)",
      outputSchema,
    },
    async () => toolHandler(() => api.fetch("/users/self/todo")),
  );

  server.registerTool(
    "get_calendar",
    {
      description: "Get calendar events for a date range",
      outputSchema,
      inputSchema: {
        start_date: z.string().describe("Start date (YYYY-MM-DD format)"),
        end_date: z.string().describe("End date (YYYY-MM-DD format)"),
        course_id: z
          .number()
          .optional()
          .describe("Optional: filter to specific course"),
      },
    },
    async ({ start_date, end_date, course_id }) => {
      const params: Record<string, string | string[]> = {
        start_date,
        end_date,
        per_page: "50",
        type: "assignment",
      };
      if (course_id) {
        params["context_codes[]"] = `course_${course_id}`;
      }

      return toolHandler(() =>
        api.fetch("/calendar_events", { params }),
      );
    },
  );
}
