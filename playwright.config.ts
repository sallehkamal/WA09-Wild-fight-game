import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e/specs",
  use: {
    baseURL: process.env.GAME_URL ?? "http://127.0.0.1:3000",
    channel: process.env.CHROME_CHANNEL,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
});
