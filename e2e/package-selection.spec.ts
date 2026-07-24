import { test, expect } from "@playwright/test";
import { fillStep1, fillStep2, fillStep3 } from "./helpers";

test.describe("Step 4 - package selection", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/register");
    await fillStep1(page);
    await fillStep2(page);
    await fillStep3(page);
  });

  test("submit stays disabled until a package is chosen and TnC is agreed", async ({ page }) => {
    const submit = page.getByRole("button", { name: "Lanjutkan", exact: true });
    await expect(submit).toBeDisabled();

    await page.getByText("Essential", { exact: true }).click();
    await expect(submit).toBeDisabled();

    await page.getByRole("button", { name: /Saya menyetujui/ }).click();
    await expect(submit).toBeEnabled();
  });

  test("adjusts quantity with +/- and removes the package at zero", async ({ page }) => {
    await page.getByText("Essential", { exact: true }).click();

    const card = page.locator("div.rounded-xl.p-4", { hasText: "Essential" });
    const minusBtn = card.locator("button").first();
    const plusBtn = card.locator("button").last();

    await plusBtn.click();
    await expect(card.getByText("2", { exact: true })).toBeVisible();

    await minusBtn.click();
    await minusBtn.click(); // qty 1 -> 0 removes the package entirely
    await expect(card.getByText("Tambah", { exact: true })).toBeVisible();
  });

  test("selecting multiple packages carries totals into the order summary modal", async ({ page }) => {
    await page.getByText("Essential", { exact: true }).click();
    await page.getByText("Growth", { exact: true }).click();

    await page.getByRole("button", { name: /Saya menyetujui/ }).click();
    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();

    await expect(page.getByRole("heading", { name: "Syarat & Ketentuan Layanan Tilaka" })).toBeVisible();
    await page.getByText("10. Privasi").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "Setuju & Lanjutkan Pembayaran" }).click();

    await expect(page.getByRole("heading", { name: "Ringkasan Pesanan" })).toBeVisible();
    // Essential (115.000) + Growth (430.000) = 545.000
    await expect(page.getByText(/Rp\s*545\.000/)).toBeVisible();
  });
});
