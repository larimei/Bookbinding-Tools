import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { numberedPdf } from "./fixtures/numbered-pdf";

async function loadFixture(page: Page) {
  await page.goto("/#/booklet");
  await expect(
    page.getByRole("button", { name: "PDF auswählen" }),
  ).toBeVisible();
  await page.locator("#pdf-file").setInputFiles({
    name: "numbered.pdf",
    mimeType: "application/pdf",
    buffer: await numberedPdf(),
  });
  await expect(
    page.getByRole("heading", { name: "Seiten bearbeiten" }),
  ).toBeVisible();
}

async function exportBytes(
  page: Page,
  output: "edit" | "split" | "print" = "print",
) {
  const received = page.waitForEvent("download");
  const names = { edit: "Bearbeitete PDF speichern", split: "Halbierte PDF speichern", print: "Signaturen als PDF speichern" };
  await page.getByRole("button", { name: names[output] }).click();
  return new Uint8Array(await readFile(await (await received).path()));
}

async function readPages(bytes: Uint8Array) {
  const pdf = getDocument({ data: bytes.slice(), useSystemFonts: true });
  try {
    const document = await pdf.promise;
    return await Promise.all(
      Array.from({ length: document.numPages }, async (_, index) => {
        const page = await document.getPage(index + 1);
        return (await page.getTextContent()).items.flatMap((item) =>
          "str" in item && item.str.trim()
            ? [{ text: item.str, matrix: item.transform }]
            : [],
        );
      }),
    );
  } finally {
    await pdf.destroy();
  }
}

test("imposes all eight numbered pages in their expected slots", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  await page.setViewportSize({ width: 1440, height: 1000 });
  page.on("pageerror", (error) => errors.push(error.message));
  await loadFixture(page);
  await expect(page.locator(".pdf-sheet canvas")).toHaveCount(2);
  await expect(
    page.locator(".pdf-sheet").getByRole("img", { name: "Originalseite 8" }),
  ).toBeVisible();
  await expect(
    page.getByText("Links: Originalseite 8 · Rechts: Originalseite 1"),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".pdf-sheet canvas")
        .first()
        .evaluate(
          (canvas: HTMLCanvasElement) =>
            canvas.width > 300 &&
            canvas.getContext("2d")!.getImageData(0, 0, 1, 1).data[3] === 255,
        ),
    )
    .toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("desktop.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.screenshot({
    path: testInfo.outputPath("tablet.png"),
    fullPage: true,
  });
  await expect(page.getByLabel("Druckformat")).toHaveCount(0);
  const imposed = await exportBytes(page);
  const document = await PDFDocument.load(imposed);
  expect(document.getPageCount()).toBe(4);
  for (const sheet of document.getPages()) {
    // The rotated crop is 240 × 160, scaled to the 260-point height.
    expect(sheet.getSize()).toEqual({ width: 780, height: 260 });
  }
  const faces = await readPages(imposed);
  expect(faces.map((face) => face.map((item) => item.text))).toEqual([
    ["PAGE-8", "PAGE-1"],
    ["PAGE-2", "PAGE-7"],
    ["PAGE-6", "PAGE-3"],
    ["PAGE-4", "PAGE-5"],
  ]);
  for (const [left, right] of faces) {
    expect(left.matrix[4]).toBeLessThan(390);
    expect(right.matrix[4]).toBeGreaterThan(390);
  }
  expect(faces[0][0].matrix[5]).toBeCloseTo(145);
  expect(faces[0][1].matrix[5]).toBeCloseTo(214.5);
  expect(faces[0][1].matrix[1]).toBeLessThan(0); // source /Rotate 90 retained in the imposed content

  await page.getByLabel("Max. Seiten je Signatur").fill("6");
  await expect(page.getByRole("alert")).toContainText("Viererschritten");
  await expect(
    page.getByRole("button", { name: "Signaturen als PDF speichern" }),
  ).toBeDisabled();
  await page.getByLabel("Max. Seiten je Signatur").fill("4");
  await page.getByLabel("Leerseiten am Anfang").fill("1");
  const shorterSignatures = await PDFDocument.load(
    await exportBytes(page),
  );
  expect(shorterSignatures.getPageCount()).toBe(6);
  expect(shorterSignatures.getPage(0).getSize()).toEqual({
    width: 780,
    height: 260,
  });
  expect(errors).toEqual([]);
});

test("edits a PDF with the keyboard and preserves original boxes", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await loadFixture(page);
  const down = page.getByRole("button", { name: "Nach unten" });
  await down.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "90° drehen" }).click();
  await page.getByRole("button", { name: "Leerseite danach" }).click();
  await page.getByLabel("Logische Seite").selectOption("3");
  await page.getByRole("button", { name: "Löschen" }).click();
  await expect(page.getByLabel("Logische Seite").locator("option")).toHaveCount(
    8,
  );
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("mobile.png"),
    fullPage: true,
  });
  const bytes = await exportBytes(page, "edit");
  const edited = await PDFDocument.load(bytes);
  expect(edited.getPage(1).getRotation().angle).toBe(180);
  expect(edited.getPage(1).getCropBox()).toEqual({
    x: 10,
    y: 20,
    width: 160,
    height: 240,
  });
  expect(
    (await readPages(bytes)).map((items) => items.map((item) => item.text)),
  ).toEqual([
    ["PAGE-2"],
    ["PAGE-1"],
    [],
    ["PAGE-4"],
    ["PAGE-5"],
    ["PAGE-6"],
    ["PAGE-7"],
    ["PAGE-8"],
  ]);
});

test("rejects malformed and annotated PDFs and allows a subsequent import", async ({
  page,
}) => {
  await page.goto("/#/booklet");
  const picker = page.locator("#pdf-file");
  await picker.setInputFiles({
    name: "broken.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.getByRole("alert")).toContainText("beschädigt");
  const annotated = await PDFDocument.create();
  const first = annotated.addPage();
  annotated.getForm().createTextField("field").addToPage(first);
  await picker.setInputFiles({
    name: "form.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await annotated.save()),
  });
  await expect(page.getByRole("alert")).toContainText("Formularen");
  await picker.setInputFiles({
    name: "numbered.pdf",
    mimeType: "application/pdf",
    buffer: await numberedPdf(),
  });
  await expect(
    page.getByRole("heading", { name: "Seiten bearbeiten" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "PDF schließen" }).click();
  await expect(
    page.getByRole("heading", { name: "Seiten bearbeiten" }),
  ).toHaveCount(0);
});

test("imports and imposes a document beyond the previous 500-page limit", async ({
  page,
}) => {
  const source = await PDFDocument.create();
  for (let i = 0; i < 501; i++) source.addPage([200, 300]);
  await page.goto("/#/booklet");
  await expect(
    page.getByRole("button", { name: "PDF auswählen" }),
  ).toBeVisible();
  await expect(page.getByText(/500 MiB|2\.000 Seiten/)).toHaveCount(0);
  await page.locator("#pdf-file").setInputFiles({
    name: "501-pages.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await source.save()),
  });
  await expect(page.getByLabel("Logische Seite").locator("option")).toHaveCount(
    501,
  );
  const imposed = await PDFDocument.load(
    await exportBytes(page),
  );
  expect(imposed.getPageCount()).toBe(252);
});

test("shows only the exceeded import limit", async ({ page }) => {
  await page.goto("/#/booklet");
  const input = page.locator("#pdf-file");
  await input.evaluate((picker) => {
    const file = new File([], "too-large.pdf", { type: "application/pdf" });
    Object.defineProperty(file, "size", { value: 500 * 1024 * 1024 + 1 });
    Object.defineProperty(picker, "files", {
      configurable: true,
      value: [file],
    });
    picker.dispatchEvent(new Event("change", { bubbles: true }));
    Reflect.deleteProperty(picker, "files");
  });
  await expect(page.getByRole("alert")).toContainText("500 MiB");
  await expect(page.getByText(/2\.000 Seiten/)).toHaveCount(0);

  const source = await PDFDocument.create();
  for (let i = 0; i < 2001; i++) source.addPage([200, 300]);
  await input.setInputFiles({
    name: "too-many-pages.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await source.save()),
  });
  await expect(page.getByRole("alert")).toContainText("2.000 Seiten");
  await expect(page.getByText(/500 MiB/)).toHaveCount(0);
});
