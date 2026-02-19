import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CanvasApi, toolHandler } from "../canvas-api.js";

const outputSchema = { result: z.any().describe("Canvas API response") };

export function registerDiscussionTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "list_announcements",
    {
      description: "List announcements for a course",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
      },
    },
    async ({ course_id }) =>
      toolHandler(() =>
        api.fetch("/announcements", {
          params: {
            "context_codes[]": `course_${course_id}`,
            per_page: "50",
          },
        }),
      ),
  );

  server.registerTool(
    "list_discussions",
    {
      description: "List discussion topics for a course",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
      },
    },
    async ({ course_id }) =>
      toolHandler(() =>
        api.fetch(`/courses/${course_id}/discussion_topics`, {
          params: { per_page: "50" },
        }),
      ),
  );

  server.registerTool(
    "get_discussion",
    {
      description: "Get a discussion topic with all its entries and replies",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
        topic_id: z.number().describe("The discussion topic ID"),
      },
    },
    async ({ course_id, topic_id }) =>
      toolHandler(() =>
        api.fetch(
          `/courses/${course_id}/discussion_topics/${topic_id}/view`,
        ),
      ),
  );

  server.registerTool(
    "post_discussion",
    {
      description: "Post a reply to a discussion topic",
      outputSchema,
      inputSchema: {
        course_id: z.number().describe("The Canvas course ID"),
        topic_id: z.number().describe("The discussion topic ID"),
        message: z.string().describe("Your reply message"),
        reply_to_entry_id: z
          .number()
          .optional()
          .describe("Optional: ID of entry to reply to (for nested replies)"),
      },
    },
    async ({ course_id, topic_id, message, reply_to_entry_id }) => {
      const basePath = `/courses/${course_id}/discussion_topics/${topic_id}/entries`;
      const path = reply_to_entry_id
        ? `${basePath}/${reply_to_entry_id}/replies`
        : basePath;

      return toolHandler(() =>
        api.fetch(path, { method: "POST", body: { message } }),
      );
    },
  );
}
