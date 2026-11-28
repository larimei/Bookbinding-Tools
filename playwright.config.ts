import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: `http://127.0.0.1:${process.env.PAGES_TEST ? 4174 : 4173}` },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${process.env.PAGES_TEST ? 4174 : 4173} --strictPort${process.env.PAGES_TEST ? " --bypass-lock" : ""}`,
    url: `http://127.0.0.1:${process.env.PAGES_TEST ? 4174 : 4173}${process.env.PAGES_TEST ? "/Bookbinding-Tools/" : "/"}`,
    reuseExistingServer: !process.env.CI,
  },
});
