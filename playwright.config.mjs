import { defineConfig } from "@playwright/test";

const url = `http://127.0.0.1:${process.env.LAB_PREVIEW_PORT}`;

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: { baseURL: url },
  webServer: {
    command: "node e2e/serve.mjs",
    url,
  },
});
