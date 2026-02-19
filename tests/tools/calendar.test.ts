import { describe, it, expect } from "vitest";
import { CanvasApi } from "../../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "../setup.js";

const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);
const COURSE_ID = 22558;

describe("calendar tools (live API)", () => {
  describe("get_upcoming", () => {
    it("returns an array of upcoming events", async () => {
      const events = await api.fetch<any[]>("/users/self/upcoming_events");
      expect(Array.isArray(events)).toBe(true);
    });
  });

  describe("get_todo", () => {
    it("returns an array of todo items", async () => {
      const todos = await api.fetch<any[]>("/users/self/todo");
      expect(Array.isArray(todos)).toBe(true);
    });
  });

  describe("get_calendar", () => {
    it("returns calendar events for a date range", async () => {
      const events = await api.fetch<any[]>("/calendar_events", {
        params: {
          start_date: "2026-01-01",
          end_date: "2026-06-01",
          per_page: "50",
          type: "assignment",
        },
      });
      expect(Array.isArray(events)).toBe(true);
    });

    it("filters by course", async () => {
      const events = await api.fetch<any[]>("/calendar_events", {
        params: {
          start_date: "2026-01-01",
          end_date: "2026-06-01",
          per_page: "50",
          type: "assignment",
          "context_codes[]": `course_${COURSE_ID}`,
        },
      });
      expect(Array.isArray(events)).toBe(true);
    });

    it("returns empty array for date range with no events", async () => {
      const events = await api.fetch<any[]>("/calendar_events", {
        params: {
          start_date: "2020-01-01",
          end_date: "2020-01-02",
          per_page: "50",
          type: "assignment",
        },
      });
      expect(Array.isArray(events)).toBe(true);
      expect(events.length).toBe(0);
    });
  });
});
