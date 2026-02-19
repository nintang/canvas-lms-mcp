import { describe, it, expect } from "vitest";

// We test the parsing logic directly by extracting it.
// Since parseBearer is not exported, we replicate the logic here for unit testing.
function parseBearer(authHeader: string): { school: string; token: string } {
  const bearer = authHeader.replace(/^Bearer\s+/i, "");
  const colonIndex = bearer.indexOf(":");
  if (colonIndex === -1) {
    throw new Error(
      'Invalid Bearer Token format. Expected "school:your_canvas_token" (e.g. "grambling:7~abc123...").',
    );
  }

  const school = bearer.slice(0, colonIndex).toLowerCase().trim();
  const token = bearer.slice(colonIndex + 1).trim();

  if (!school || !/^[a-z0-9-]+$/.test(school)) {
    throw new Error(
      `Invalid school name "${school}". Use your Canvas subdomain (e.g. "grambling" from grambling.instructure.com).`,
    );
  }
  if (!token) {
    throw new Error(
      "Canvas API token is empty. Generate one in Canvas: Settings > New Access Token.",
    );
  }

  return { school, token };
}

describe("parseBearer", () => {
  it("parses a valid school:token pair", () => {
    const result = parseBearer("Bearer grambling:7~abc123");
    expect(result).toEqual({ school: "grambling", token: "7~abc123" });
  });

  it("handles school names with hyphens", () => {
    const result = parseBearer("Bearer my-school:token123");
    expect(result).toEqual({ school: "my-school", token: "token123" });
  });

  it("handles tokens with colons in them", () => {
    const result = parseBearer("Bearer grambling:7~abc:def:ghi");
    expect(result).toEqual({ school: "grambling", token: "7~abc:def:ghi" });
  });

  it("lowercases the school name", () => {
    const result = parseBearer("Bearer GRAMBLING:token123");
    expect(result).toEqual({ school: "grambling", token: "token123" });
  });

  it("trims whitespace from school and token", () => {
    const result = parseBearer("Bearer  grambling : token123 ");
    expect(result).toEqual({ school: "grambling", token: "token123" });
  });

  it("works without Bearer prefix (raw token)", () => {
    const result = parseBearer("grambling:7~abc123");
    expect(result).toEqual({ school: "grambling", token: "7~abc123" });
  });

  it("throws on missing colon separator", () => {
    expect(() => parseBearer("Bearer justtoken")).toThrow(
      "Invalid Bearer Token format",
    );
  });

  it("throws on empty school name", () => {
    expect(() => parseBearer("Bearer :token123")).toThrow(
      "Invalid school name",
    );
  });

  it("throws on invalid school name characters", () => {
    expect(() => parseBearer("Bearer my_school:token")).toThrow(
      "Invalid school name",
    );
  });

  it("throws on school name with dots", () => {
    expect(() =>
      parseBearer("Bearer grambling.instructure.com:token"),
    ).toThrow("Invalid school name");
  });

  it("throws on empty token", () => {
    expect(() => parseBearer("Bearer grambling:")).toThrow(
      "Canvas API token is empty",
    );
  });

  it("throws on whitespace-only token", () => {
    expect(() => parseBearer("Bearer grambling:   ")).toThrow(
      "Canvas API token is empty",
    );
  });
});
