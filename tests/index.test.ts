import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@modelcontextprotocol/sdk/server/mcp.js", () => ({
  McpServer: class {},
}));

vi.mock("agents/mcp", () => ({
  createMcpHandler: () => () => new Response("mocked"),
}));

const env = {};
const ctx = {
  waitUntil: () => {},
  passThroughOnException: () => {},
} as unknown as ExecutionContext;

describe("worker entrypoint", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns health information without authentication", async () => {
    const worker = (await import("../src/index.js")).default;
    const response = await worker.fetch(
      new Request("https://canvas-mcp.workers.dev/health"),
      env,
      ctx,
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      service: "canvas-mcp",
      version: "1.0.0",
    });
  });
});
