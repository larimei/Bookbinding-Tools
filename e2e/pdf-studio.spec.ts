import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { numberedPdf } from "./fixtures/numbered-pdf";

async function loadFixture(page: Page) {
  await page.goto("/booklet");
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

async function exportBytes(page: Page, name: string) {
  const received = page.waitForEvent("download");
  await page.getByRole("button", { name }).click();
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
  const a4 = await exportBytes(page, "Signaturen als PDF speichern");
  const document = await PDFDocument.load(a4);
  expect(document.getPageCount()).toBe(4);
  for (const sheet of document.getPages()) {
    expect(sheet.getWidth()).toBeCloseTo(841.89, 2);
    expect(sheet.getHeight()).toBeCloseTo(595.28, 2);
  }
  const faces = await readPages(a4);
  expect(faces.map((face) => face.map((item) => item.text))).toEqual([
    ["PAGE-8", "PAGE-1"],
    ["PAGE-2", "PAGE-7"],
    ["PAGE-6", "PAGE-3"],
    ["PAGE-4", "PAGE-5"],
  ]);
  for (const [left, right] of faces) {
    expect(left.matrix[4]).toBeLessThan(420.945);
    expect(right.matrix[4]).toBeGreaterThan(420.945);
  }
  expect(faces[0][1].matrix[1]).toBeLessThan(0); // source /Rotate 90 retained in the imposed content

  await page.getByLabel("Max. Seiten je Signatur").fill("6");
  await expect(page.getByRole("alert")).toContainText("Viererschritten");
  await expect(
    page.getByRole("button", { name: "Signaturen als PDF speichern" }),
  ).toBeDisabled();
  await page.getByLabel("Max. Seiten je Signatur").fill("4");
  await page.getByLabel("Leerseiten am Anfang").fill("1");
  await page.getByLabel("Druckformat").selectOption("A3");
  const a3 = await PDFDocument.load(
    await exportBytes(page, "Signaturen als PDF speichern"),
  );
  expect(a3.getPageCount()).toBe(6);
  expect(a3.getPage(0).getWidth()).toBeCloseTo(1190.55, 2);
  await page.getByLabel("Druckformat").selectOption("Benutzerdefiniert");
  await page.getByLabel("Breite (mm)").fill("300");
  await page.getByLabel("Höhe (mm)").fill("200");
  const custom = await PDFDocument.load(
    await exportBytes(page, "Signaturen als PDF speichern"),
  );
  expect(custom.getPage(0).getSize()).toEqual({
    width: (300 * 72) / 25.4,
    height: (200 * 72) / 25.4,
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
  const bytes = await exportBytes(page, "Bearbeitete PDF speichern");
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
  await page.goto("/booklet");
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
