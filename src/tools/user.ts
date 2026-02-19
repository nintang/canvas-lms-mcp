import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CanvasApi, toolHandler } from "../canvas-api.js";

const outputSchema = { result: z.any().describe("Canvas API response") };

export function registerUserTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "get_user",
    {
      description: "Get information about the currently authenticated user",
      outputSchema,
    },
    async () => toolHandler(() => api.fetch("/users/self/profile")),
  );
}
