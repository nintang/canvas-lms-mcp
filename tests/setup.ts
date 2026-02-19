import { loadEnv } from "vite";

const env = loadEnv("test", process.cwd(), "");

export const TEST_SCHOOL = env.TEST_SCHOOL || "";
export const TEST_TOKEN = env.TEST_TOKEN || "";

if (!TEST_SCHOOL || !TEST_TOKEN) {
  throw new Error(
    "Missing TEST_SCHOOL or TEST_TOKEN. Create a .env.test file with:\n" +
      "  TEST_SCHOOL=yourschool\n" +
      "  TEST_TOKEN=your_canvas_api_token",
  );
}
