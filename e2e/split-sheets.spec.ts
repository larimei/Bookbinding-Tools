import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import {
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRawStream,
  degrees,
  rgb,
} from "pdf-lib";

async function sheetFixture() {
  const document = await PDFDocument.create();
  const first = document.addPage([250, 170]);
  first.setCropBox(10, 20, 201, 120);
  first.drawRectangle({
    x: 10,
    y: 20,
    width: 100.5,
    height: 120,
    color: rgb(1, 0, 0),
  });
  first.drawRectangle({
    x: 110.5,
    y: 20,
    width: 100.5,
    height: 120,
    color: rgb(0, 0, 1),
  });
  const rotated = document.addPage([250, 180]);
  rotated.setCropBox(30, 40, 200, 120);
  rotated.setRotation(degrees(270));
  rotated.drawRectangle({
    x: 30,
    y: 40,
    width: 200,
    height: 60,
    color: rgb(0, 1, 0),
  });
  rotated.drawRectangle({
    x: 30,
    y: 100,
    width: 200,
    height: 60,
    color: rgb(1, 1, 0),
  });
  document.addPage([200, 100]);
  return Buffer.from(await document.save());
}

test("splits visible sheet halves in order and preserves vector artwork", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/#/booklet");
  await page.locator("#pdf-file").setInputFiles({
    name: "sheets.pdf",
    mimeType: "application/pdf",
    buffer: await sheetFixture(),
  });
  const pageList = page.getByLabel("Logische Seite");
  await pageList.selectOption("1");
  const rotate = page.getByRole("button", { name: "90° drehen" });
  await rotate.click();
  await rotate.click();
  const save = page.getByRole("button", { name: "Halbierte PDF speichern" });
  await save.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("split-mobile.png") });
  const received = page.waitForEvent("download");
  await save.click();
  const download = await received;
  expect(download.suggestedFilename()).toBe("sheets-halbiert.pdf");
  const bytes = await readFile(await download.path());
  const output = await PDFDocument.load(bytes);
  expect(output.getPages().map((entry) => entry.getSize())).toEqual([
    { width: 100.5, height: 120 },
    { width: 100.5, height: 120 },
    { width: 60, height: 200 },
    { width: 60, height: 200 },
    { width: 100, height: 100 },
    { width: 100, height: 100 },
  ]);
  for (const half of output.getPages().slice(0, 4)) {
    const graphics = half.node
      .Resources()!
      .lookup(PDFName.of("XObject"), PDFDict);
    expect(graphics.values()).toHaveLength(1);
    expect(
      output.context
        .lookup(graphics.values()[0], PDFRawStream)
        .dict.get(PDFName.of("Subtype"))
        ?.toString(),
    ).toBe("/Form");
  }

  // Render the reopened export and check near both edges of every half.
  await page.locator("#pdf-file").setInputFiles({
    name: "split-output.pdf",
    mimeType: "application/pdf",
    buffer: bytes,
  });
  await expect(pageList.locator("option")).toHaveCount(6);
  const colors = [
    [255, 0, 0],
    [0, 0, 255],
    [0, 255, 0],
    [255, 255, 0],
    [255, 255, 255],
    [255, 255, 255],
  ];
  for (const [index, color] of colors.entries()) {
    await pageList.selectOption(String(index));
    const preview = page.locator(".pdf-page-preview canvas");
    await expect
      .poll(() =>
        preview.evaluate((canvas: HTMLCanvasElement) => {
          const context = canvas.getContext("2d")!;
          return [
            [2, 2],
            [canvas.width - 3, canvas.height - 3],
          ].map(([x, y]) => [...context.getImageData(x, y, 1, 1).data]);
        }),
      )
      .toEqual([
        [...color, 255],
        [...color, 255],
      ]);
  }
});
