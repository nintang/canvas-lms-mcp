import { describe, it, expect } from "vitest";
import { toolHandler, CanvasApiError } from "../../src/canvas-api.js";

describe("toolHandler", () => {
  it("wraps successful results as MCP text content", async () => {
    const result = await toolHandler(() =>
      Promise.resolve({ id: 1, name: "Test" }),
    );
    expect(result.content).toHaveLength(1);
    expect(result.content[0].type).toBe("text");
    expect(result.isError).toBeUndefined();

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.id).toBe(1);
    expect(parsed.name).toBe("Test");
  });

  it("wraps CanvasApiError as MCP error content", async () => {
    const result = await toolHandler(() =>
      Promise.reject(new CanvasApiError(401, "Unauthorized", "/test")),
    );
    expect(result.content).toHaveLength(1);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid or expired");
  });

  it("wraps generic errors as MCP error content", async () => {
    const result = await toolHandler(() =>
      Promise.reject(new Error("Network failure")),
    );
    expect(result.content).toHaveLength(1);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Network failure");
  });

  it("handles non-Error throws", async () => {
    const result = await toolHandler(() => Promise.reject("string error"));
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("string error");
  });
});
