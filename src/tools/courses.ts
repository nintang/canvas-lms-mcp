import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CanvasApi, toolHandler } from "../canvas-api.js";

const outputSchema = { result: z.any().describe("Canvas API response") };

export function registerCourseTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "list_courses",
    {
      description: "List all courses the student is enrolled in",
      outputSchema,
      inputSchema: {
        enrollment_state: z
          .enum(["active", "completed", "all"])
          .default("active")
          .describe("Filter by enrollment state"),
      },
    },
    async ({ enrollment_state }) =>
      toolHandler(() =>
        api.fetch("/courses", {
          params: {
            enrollment_state,
            per_page: "50",
            "include[]": ["total_scores", "term"],
          },
        }),
      ),
  );

  server.registerTool(
    "get_course",
    {
      description: "Get details of a specific course including syllabus",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
      },
    },
    async ({ course_id }) =>
      toolHandler(() =>
        api.fetch(`/courses/${course_id}`, {
          params: {
            "include[]": ["total_scores", "term", "syllabus_body"],
          },
        }),
      ),
  );
}
