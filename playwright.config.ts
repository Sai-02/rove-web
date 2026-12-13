import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  fullyParallel: true,
  workers: 3,
  timeout: 30000,
  expect: { timeout: 10000 },
});
