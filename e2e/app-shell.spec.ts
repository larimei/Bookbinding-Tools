import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

test("shows the full case geometry and exports the three planning measurements", async ({
  page,
}) => {
  await page.goto("/#/cover-calculator");

  await expect(
    page.getByRole("heading", { name: "Maße für deine Buchdecke" }),
  ).toBeVisible();
  await expect(page.getByRole("spinbutton")).toHaveCount(7);
  await expect(page.getByText("146 mm", { exact: true }).first()).toBeVisible();
  const diagram = page.getByRole("img", {
    name: /Vorderdeckel, Rücken und Rückdeckel.*Cover Width 146 mm.*Cover Height 216 mm.*Distance from the Spine 6 mm.*Square \(overhang\) 3 mm.*Spine Width 18 mm/,
  });
  await expect(diagram).toBeVisible();
  for (const label of ["Back cover", "Spine", "Front cover", "Square 3 mm"]) {
    await expect(diagram.getByText(label, { exact: true })).toBeVisible();
  }
  const spineWidth = page.getByRole("spinbutton", { name: "Spine Width" });
  await spineWidth.fill("36");
  const widerDiagram = page.getByRole("img", {
    name: /Cover Width 146 mm.*Spine Width 36 mm/,
  });
  await expect(widerDiagram).toBeVisible();
  const drawnSpine = Number(
    await widerDiagram.locator("rect.spine").getAttribute("width"),
  );
  const drawnCover = Number(
    await widerDiagram.locator("rect.board").first().getAttribute("width"),
  );
  expect(drawnSpine / drawnCover).toBeCloseTo(36 / 146, 8);
  const square = page.getByRole("spinbutton", { name: "Square (overhang)" });
  await square.fill("4");
  await expect(
    page.getByRole("img", {
      name: /Cover Width 147 mm.*Cover Height 218 mm.*Square \(overhang\) 4 mm/,
    }),
  ).toBeVisible();
  await square.fill("3");
  await page.getByLabel("Desired Hinge").fill("5");
  await expect(
    page.getByRole("img", {
      name: /Cover Width 144 mm.*Cover Height 216 mm.*Distance from the Spine 8 mm/,
    }),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF herunterladen" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(download.suggestedFilename()).toBe("buchdecke-zuschnitt.pdf");
  const pdf = getDocument({ data: new Uint8Array(await readFile(path)), useSystemFonts: true });
  const document = await pdf.promise;
  expect(document.numPages).toBe(1);
  const pdfPage = await document.getPage(1);
  const content = await pdfPage.getTextContent();
  const text = content.items.flatMap(item => "str" in item ? [item.str] : []).join(" ");
  expect(text).toContain("Cover Width: 144 mm");
  expect(text).toContain("Cover Height: 216 mm");
  expect(text).toContain("Distance from the Spine: 8 mm");
  expect((await pdfPage.getOperatorList()).fnArray.length).toBeGreaterThan(30);
  await pdf.destroy();
  await page.getByLabel("Cover Board Thickness").fill("0");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "PDF herunterladen" }),
  ).toBeDisabled();
});

for (const width of [375, 768, 1440]) {
  test(`shows both tools on the ${width}px homepage`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: "Werkzeuge" }),
    ).toBeVisible();
    const tools = page.getByRole("region", { name: "Werkzeuge" });
    await expect(
      tools.getByRole("link", { name: /PDF-Studio/ }),
    ).toHaveAttribute("href", "#/booklet");
    await expect(
      tools.getByRole("link", { name: /Buchdecke berechnen/ }),
    ).toHaveAttribute("href", "#/cover-calculator");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`home-${width}.png`),
      fullPage: true,
    });
  });

  test(`keeps the cover workspace within the ${width}px viewport`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/cover-calculator");

    expect(
      await page
        .locator("body")
        .evaluate((body) => body.scrollWidth <= window.innerWidth),
    ).toBe(true);
    if (width === 375)
      await expect(
        page.getByRole("button", { name: "Navigation öffnen" }),
      ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath(`cover-${width}.png`),
      fullPage: true,
    });
  });
}
