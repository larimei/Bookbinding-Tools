import { expect, test } from "@playwright/test";

test("renders the cover planning screen without claiming a calculation", async ({
  page,
}) => {
  await page.goto("/cover-calculator");

  await expect(
    page.getByRole("heading", { name: "Maße für deine Buchdecke" }),
  ).toBeVisible();
  await expect(page.getByText("Planungsansicht.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Zuschnittliste kopieren" }),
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
