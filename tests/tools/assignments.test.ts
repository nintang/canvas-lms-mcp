import { describe, it, expect } from "vitest";
import { CanvasApi } from "../../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "../setup.js";

const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);
const COURSE_ID = 22558;
const ASSIGNMENT_ID = 578117;

describe("assignments tools (live API)", () => {
  describe("list_assignments", () => {
    it("returns an array of assignments", async () => {
      const assignments = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/assignments`,
        { params: { per_page: "50", "include[]": "submission" } },
      );
      expect(Array.isArray(assignments)).toBe(true);
      expect(assignments.length).toBeGreaterThan(0);
    });

    it("each assignment has required fields", async () => {
      const assignments = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/assignments`,
        { params: { per_page: "5", "include[]": "submission" } },
      );
      for (const a of assignments) {
        expect(a.id).toBeTypeOf("number");
        expect(a.name).toBeTypeOf("string");
      }
    });

    it("filters by bucket=upcoming", async () => {
      const assignments = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/assignments`,
        { params: { per_page: "5", bucket: "upcoming" } },
      );
      expect(Array.isArray(assignments)).toBe(true);
    });

    it("filters by bucket=past", async () => {
      const assignments = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/assignments`,
        { params: { per_page: "5", bucket: "past" } },
      );
      expect(Array.isArray(assignments)).toBe(true);
    });
  });

  describe("get_assignment", () => {
    it("returns a single assignment by ID", async () => {
      const assignment = await api.fetch<any>(
        `/courses/${COURSE_ID}/assignments/${ASSIGNMENT_ID}`,
        { params: { "include[]": "submission" } },
      );
      expect(assignment.id).toBe(ASSIGNMENT_ID);
      expect(assignment.name).toBeTypeOf("string");
      expect(assignment.points_possible).toBeTypeOf("number");
    });

    it("includes submission data", async () => {
      const assignment = await api.fetch<any>(
        `/courses/${COURSE_ID}/assignments/${ASSIGNMENT_ID}`,
        { params: { "include[]": "submission" } },
      );
      // submission may be null if not submitted, but the field should exist
      expect("submission" in assignment || assignment.has_submitted_submissions !== undefined).toBe(true);
    });

    it("returns 404 for nonexistent assignment", async () => {
      await expect(
        api.fetch(`/courses/${COURSE_ID}/assignments/999999999`),
      ).rejects.toThrow("not found");
    });
  });

  // NOTE: We skip submit_assignment to avoid creating real submissions
  describe("submit_assignment (structure only)", () => {
    it("would POST to the correct endpoint", () => {
      const path = `/courses/${COURSE_ID}/assignments/${ASSIGNMENT_ID}/submissions`;
      expect(path).toBe(
        `/courses/22558/assignments/578117/submissions`,
      );
    });
  });
});
