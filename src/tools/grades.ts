import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CanvasApi, toolHandler } from "../canvas-api.js";

const outputSchema = { result: z.any().describe("Canvas API response") };

export function registerGradeTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "get_grades",
    {
      description: "Get grades summary for a course (current score, final score, letter grade)",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
      },
    },
    async ({ course_id }) =>
      toolHandler(() =>
        api.fetch(`/courses/${course_id}/enrollments`, {
          params: { user_id: "self", per_page: "50" },
        }),
      ),
  );

  server.registerTool(
    "get_submissions",
    {
      description: "Get your submissions and grades for a course",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
      },
    },
    async ({ course_id }) =>
      toolHandler(() =>
        api.fetch(`/courses/${course_id}/students/submissions`, {
          params: {
            "student_ids[]": "self",
            per_page: "50",
            "include[]": "assignment",
          },
        }),
      ),
  );

  server.registerTool(
    "get_missing_assignments",
    {
      description: "Get all missing/past-due assignments across all courses",
      outputSchema,
    },
    async () =>
      toolHandler(() =>
        api.fetch("/users/self/missing_submissions", {
          params: { per_page: "50", "include[]": "course" },
        }),
      ),
  );
}
