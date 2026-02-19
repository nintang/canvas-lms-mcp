import { describe, it, expect } from "vitest";
import { CanvasApi } from "../../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "../setup.js";

const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);
const COURSE_ID = 22558;

describe("grades tools (live API)", () => {
  describe("get_grades", () => {
    it("returns enrollments with grade data", async () => {
      const enrollments = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/enrollments`,
        { params: { user_id: "self", per_page: "50" } },
      );
      expect(Array.isArray(enrollments)).toBe(true);
      expect(enrollments.length).toBeGreaterThan(0);

      const enrollment = enrollments[0];
      expect(enrollment.type).toBeTypeOf("string");
      expect(enrollment.grades || enrollment.computed_current_score !== undefined).toBeTruthy();
    });
  });

  describe("get_submissions", () => {
    it("returns submissions for the student", async () => {
      const submissions = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/students/submissions`,
        {
          params: {
            "student_ids[]": "self",
            per_page: "50",
            "include[]": "assignment",
          },
        },
      );
      expect(Array.isArray(submissions)).toBe(true);
    });

    it("each submission has required fields", async () => {
      const submissions = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/students/submissions`,
        {
          params: {
            "student_ids[]": "self",
            per_page: "5",
            "include[]": "assignment",
          },
        },
      );
      for (const sub of submissions) {
        expect(sub.id).toBeTypeOf("number");
        expect(sub.assignment_id).toBeTypeOf("number");
        expect("workflow_state" in sub).toBe(true);
      }
    });
  });

  describe("get_missing_assignments", () => {
    it("returns an array (may be empty)", async () => {
      const missing = await api.fetch<any[]>(
        "/users/self/missing_submissions",
        { params: { per_page: "50", "include[]": "course" } },
      );
      expect(Array.isArray(missing)).toBe(true);
    });
  });
});
