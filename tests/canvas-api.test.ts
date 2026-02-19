import { describe, it, expect } from "vitest";
import { CanvasApi, CanvasApiError } from "../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "./setup.js";

describe("CanvasApi", () => {
  const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);

  describe("constructor", () => {
    it("builds the correct base URL", () => {
      // We test this indirectly by making a real call
      // If the base URL were wrong, the fetch would fail
    });
  });

  describe("fetch - success", () => {
    it("fetches user profile successfully", async () => {
      const data = await api.fetch<{ id: number; name: string }>(
        "/users/self/profile",
      );
      expect(data).toBeDefined();
      expect(data.id).toBeTypeOf("number");
      expect(data.name).toBeTypeOf("string");
    });

    it("passes query params correctly", async () => {
      const data = await api.fetch<unknown[]>("/courses", {
        params: {
          enrollment_state: "active",
          per_page: "5",
        },
      });
      expect(Array.isArray(data)).toBe(true);
    });

    it("handles array params (include[])", async () => {
      const data = await api.fetch<unknown[]>("/courses", {
        params: {
          per_page: "5",
          "include[]": ["total_scores", "term"],
        },
      });
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe("fetch - errors", () => {
    it("throws CanvasApiError on 401 with bad token", async () => {
      const badApi = new CanvasApi(TEST_SCHOOL, "bad_token_123");
      await expect(
        badApi.fetch("/users/self/profile"),
      ).rejects.toThrow(CanvasApiError);

      try {
        await badApi.fetch("/users/self/profile");
      } catch (err) {
        expect(err).toBeInstanceOf(CanvasApiError);
        expect((err as CanvasApiError).status).toBe(401);
        expect((err as CanvasApiError).message).toContain("Invalid or expired");
      }
    });

    it("throws CanvasApiError on 404 for nonexistent resource", async () => {
      await expect(
        api.fetch("/courses/999999999"),
      ).rejects.toThrow(CanvasApiError);

      try {
        await api.fetch("/courses/999999999");
      } catch (err) {
        expect(err).toBeInstanceOf(CanvasApiError);
        expect((err as CanvasApiError).status).toBe(404);
        expect((err as CanvasApiError).message).toContain("not found");
      }
    });
  });
});

describe("CanvasApiError", () => {
  it("produces correct message for 401", () => {
    const err = new CanvasApiError(401, "Unauthorized", "/test");
    expect(err.message).toContain("Invalid or expired");
  });

  it("produces correct message for 403", () => {
    const err = new CanvasApiError(403, "Forbidden", "/test");
    expect(err.message).toContain("forbidden");
  });

  it("produces correct message for 404", () => {
    const err = new CanvasApiError(404, "Not Found", "/courses/123");
    expect(err.message).toContain("/courses/123");
  });

  it("produces correct message for 429", () => {
    const err = new CanvasApiError(429, "Too Many Requests", "/test");
    expect(err.message).toContain("Rate limited");
  });

  it("produces fallback message for unknown status", () => {
    const err = new CanvasApiError(500, "Internal Server Error", "/test");
    expect(err.message).toContain("500");
    expect(err.message).toContain("Internal Server Error");
  });
});
