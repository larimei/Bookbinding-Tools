import { expect, test } from "@playwright/test";
import { numberedPdf } from "./fixtures/numbered-pdf";

test("project-path deployment supports direct routes, reloads and PDF processing", async ({ page }) => {
  test.skip(!process.env.PAGES_TEST, "Requires a GitHub Pages base-path build");
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/Bookbinding-Tools/#/booklet");
  await expect(page.getByRole("heading", { name: "PDF-Studio" })).toBeVisible();
  await page.reload();
  await page.locator("#pdf-file").setInputFiles({
    name: "numbered.pdf", mimeType: "application/pdf", buffer: await numberedPdf(),
  });
  await expect(page.getByRole("heading", { name: "Seiten bearbeiten" })).toBeVisible();
  await expect(page.locator(".pdf-sheet canvas")).toHaveCount(2);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Signaturen als PDF speichern" }).click();
  expect((await download).suggestedFilename()).toContain("signaturen.pdf");
  await page.goto("/Bookbinding-Tools/#/cover-calculator");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Maße für deine Buchdecke" })).toBeVisible();
  expect(errors).toEqual([]);
});
