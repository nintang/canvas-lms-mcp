import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CanvasApi, toolHandler } from "../canvas-api.js";

export function registerUserTools(server: McpServer, api: CanvasApi) {
  server.registerTool(
    "get_user",
    {
      description: "Get information about the currently authenticated user",
    },
    async () => toolHandler(() => api.fetch("/users/self/profile")),
  );
}
