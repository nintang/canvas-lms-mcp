import { describe, it, expect } from "vitest";
import { CanvasApi } from "../../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "../setup.js";

const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);

describe("courses tools (live API)", () => {
  describe("list_courses", () => {
    it("returns an array of courses", async () => {
      const courses = await api.fetch<any[]>("/courses", {
        params: {
          enrollment_state: "active",
          per_page: "50",
          "include[]": ["total_scores", "term"],
        },
      });
      expect(Array.isArray(courses)).toBe(true);
      expect(courses.length).toBeGreaterThan(0);
    });

    it("each course has required fields", async () => {
      const courses = await api.fetch<any[]>("/courses", {
        params: {
          enrollment_state: "active",
          per_page: "5",
          "include[]": ["total_scores", "term"],
        },
      });
      for (const course of courses) {
        expect(course.id).toBeTypeOf("number");
        expect(course.name).toBeTypeOf("string");
      }
    });

    it("filters by enrollment_state=completed", async () => {
      const courses = await api.fetch<any[]>("/courses", {
        params: { enrollment_state: "completed", per_page: "5" },
      });
      expect(Array.isArray(courses)).toBe(true);
    });
  });

  describe("get_course", () => {
    it("returns a single course by ID", async () => {
      const course = await api.fetch<any>("/courses/22558", {
        params: { "include[]": ["total_scores", "term", "syllabus_body"] },
      });
      expect(course.id).toBe(22558);
      expect(course.name).toBeTypeOf("string");
    });

    it("returns 404 for nonexistent course", async () => {
      await expect(
        api.fetch("/courses/999999999"),
      ).rejects.toThrow("not found");
    });
  });
});
