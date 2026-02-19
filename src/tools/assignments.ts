import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CanvasApi, toolHandler } from "../canvas-api.js";

const outputSchema = { result: z.any().describe("Canvas API response") };

export function registerAssignmentTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "list_assignments",
    {
      description: "List assignments for a course",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
        bucket: z
          .enum([
            "past",
            "overdue",
            "undated",
            "ungraded",
            "unsubmitted",
            "upcoming",
            "future",
          ])
          .optional()
          .describe("Filter assignments by bucket"),
      },
    },
    async ({ course_id, bucket }) => {
      const params: Record<string, string | string[]> = {
        per_page: "50",
        "include[]": "submission",
      };
      if (bucket) params.bucket = bucket;

      return toolHandler(() =>
        api.fetch(`/courses/${course_id}/assignments`, { params }),
      );
    },
  );

  server.registerTool(
    "get_assignment",
    {
      description: "Get details of a specific assignment",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
        assignment_id: z.number().describe("The assignment ID"),
      },
    },
    async ({ course_id, assignment_id }) =>
      toolHandler(() =>
        api.fetch(
          `/courses/${course_id}/assignments/${assignment_id}`,
          { params: { "include[]": "submission" } },
        ),
      ),
  );

  server.registerTool(
    "submit_assignment",
    {
      description: "Submit an assignment (text entry or URL)",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
        assignment_id: z.number().describe("The assignment ID"),
        submission_type: z
          .enum(["online_text_entry", "online_url"])
          .describe("Type of submission"),
        content: z
          .string()
          .describe("The submission content (text body or URL)"),
      },
    },
    async ({ course_id, assignment_id, submission_type, content }) => {
      const submission: Record<string, string> = { submission_type };
      if (submission_type === "online_text_entry") {
        submission.body = content;
      } else {
        submission.url = content;
      }

      return toolHandler(() =>
        api.fetch(
          `/courses/${course_id}/assignments/${assignment_id}/submissions`,
          {
            method: "POST",
            body: { submission },
          },
        ),
      );
    },
  );
}
