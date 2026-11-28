import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("calculates a case and rejects an invalid hinge", async ({ page }) => {
  await page.goto("/cover-calculator");

  await expect(
    page.getByRole("heading", { name: "Maße für deine Buchdecke" }),
  ).toBeVisible();
  await expect(page.getByText("362 × 246 mm")).toBeVisible();
  await expect(
    page.getByRole("img", { name: /Bezug 362 mal 246/ }),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Liste herunterladen" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(await readFile(path, "utf8")).toContain(
    "Bezugsmaterial: 362 × 246 mm",
  );
  await page.getByLabel("Gelenk links").fill("1");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Liste herunterladen" }),
  ).toBeDisabled();
});

test("keeps the cover workspace within the mobile viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/cover-calculator");

  expect(
    await page
      .locator("body")
      .evaluate((body) => body.scrollWidth <= window.innerWidth),
  ).toBe(true);
  await expect(
    page.getByRole("button", { name: "Navigation öffnen" }),
  ).toBeVisible();
});
