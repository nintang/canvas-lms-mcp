import { describe, it, expect } from "vitest";
import { CanvasApi } from "../../src/canvas-api.js";
import { TEST_SCHOOL, TEST_TOKEN } from "../setup.js";

const api = new CanvasApi(TEST_SCHOOL, TEST_TOKEN);

describe("user tools (live API)", () => {
  describe("get_user", () => {
    it("returns the authenticated user profile", async () => {
      const user = await api.fetch<any>("/users/self/profile");
      expect(user).toBeDefined();
      expect(user.id).toBeTypeOf("number");
      expect(user.name).toBeTypeOf("string");
    });

    it("includes expected profile fields", async () => {
      const user = await api.fetch<any>("/users/self/profile");
      expect("login_id" in user || "primary_email" in user).toBe(true);
    });
  });
});
