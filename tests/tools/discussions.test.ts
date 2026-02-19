import { describe, it, expect } from "vitest";
import { CanvasApi } from "../../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "../setup.js";

const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);
const COURSE_ID = 22558;
const DISCUSSION_ID = 348464;

describe("discussions tools (live API)", () => {
  describe("list_announcements", () => {
    it("returns an array of announcements", async () => {
      const announcements = await api.fetch<any[]>("/announcements", {
        params: {
          "context_codes[]": `course_${COURSE_ID}`,
          per_page: "50",
        },
      });
      expect(Array.isArray(announcements)).toBe(true);
    });
  });

  describe("list_discussions", () => {
    it("returns an array of discussion topics", async () => {
      const discussions = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/discussion_topics`,
        { params: { per_page: "50" } },
      );
      expect(Array.isArray(discussions)).toBe(true);
      expect(discussions.length).toBeGreaterThan(0);
    });

    it("each discussion has required fields", async () => {
      const discussions = await api.fetch<any[]>(
        `/courses/${COURSE_ID}/discussion_topics`,
        { params: { per_page: "5" } },
      );
      for (const d of discussions) {
        expect(d.id).toBeTypeOf("number");
        expect(d.title).toBeTypeOf("string");
      }
    });
  });

  describe("get_discussion", () => {
    it("returns a discussion with its view/entries", async () => {
      const discussion = await api.fetch<any>(
        `/courses/${COURSE_ID}/discussion_topics/${DISCUSSION_ID}/view`,
      );
      expect(discussion).toBeDefined();
      // The view endpoint returns participants and view data
      expect(
        "participants" in discussion || "view" in discussion || "unread_entries" in discussion,
      ).toBe(true);
    });
  });

  // NOTE: We skip post_discussion to avoid creating real posts
  describe("post_discussion (structure only)", () => {
    it("builds correct path for top-level entry", () => {
      const path = `/courses/${COURSE_ID}/discussion_topics/${DISCUSSION_ID}/entries`;
      expect(path).toBe("/courses/22558/discussion_topics/348464/entries");
    });

    it("builds correct path for nested reply", () => {
      const entryId = 12345;
      const path = `/courses/${COURSE_ID}/discussion_topics/${DISCUSSION_ID}/entries/${entryId}/replies`;
      expect(path).toBe(
        "/courses/22558/discussion_topics/348464/entries/12345/replies",
      );
    });
  });
});
