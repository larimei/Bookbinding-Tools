import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { numberedPdf } from "./fixtures/numbered-pdf";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

test("switches the entire workspace and remembers the selected language", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await page.getByRole("combobox", { name: "Sprache" }).selectOption("en");
  const language = page.getByRole("combobox").first();
  await expect(language).toHaveAccessibleName("Language");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "Skip to content" })).toHaveCount(
    1,
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "Tools", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Book cover", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Measurements for your book cover" }),
  ).toBeVisible();
  await page
    .getByRole("spinbutton", { name: "Text Block Width" })
    .fill("148.5");
  await expect(
    page.getByText("146.5 mm", { exact: true }).first(),
  ).toBeVisible();
  const received = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  const file = await received;
  const pdf = getDocument({ data: new Uint8Array(await readFile(await file.path())), useSystemFonts: true });
  const document = await pdf.promise;
  const content = await (await document.getPage(1)).getTextContent();
  expect(content.items.flatMap(item => "str" in item ? [item.str] : []).join(" ")).toContain("Cover Width: 146.5 mm");
  await pdf.destroy();
  await page.screenshot({
    path: testInfo.outputPath("cover-english-mobile.png"),
    fullPage: true,
  });
  await language.selectOption("de");
  await expect(
    page.getByText("146,5 mm", { exact: true }).first(),
  ).toBeVisible();
  await language.selectOption("en");
  await page.reload();
  await expect(language).toHaveValue("en");

  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Booklet", exact: true }).click();
  const importer = page.locator("#pdf-file");
  await importer.setInputFiles({
    name: "invalid.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.getByRole("alert")).toContainText("damaged");
  await language.selectOption("de");
  await expect(page.getByRole("alert")).toContainText("beschädigt");
  await importer.setInputFiles({
    name: "numbered.pdf",
    mimeType: "application/pdf",
    buffer: await numberedPdf(),
  });
  await page.getByRole("button", { name: "90° drehen" }).click();
  await language.selectOption("en");
  await expect(page.getByRole("heading", { name: "Edit pages" })).toBeVisible();
  await expect(
    page.getByRole("option", { name: /Original page 1 · 90°/ }),
  ).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Save split PDF" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
