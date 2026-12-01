import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4189";

export default defineConfig({
  testDir: ".",
  testMatch: "carry.spec.ts",
  outputDir: "../.capture/playwright",
  timeout: 240_000,
  workers: 1,
  reporter: "list",
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4189 --strictPort",
    cwd: fileURLToPath(new URL("../../", import.meta.url)),
    url: baseURL,
  },
});
