import { test, expect } from "@playwright/test";
import { fillStep1, fillStep2 } from "./helpers";

test.describe("Progress steps navigation", () => {
  test("renders step 1 active with no 'Kembali' button, and steps 2-4 in default state", async ({ page }) => {
    await page.goto("/register");

    await expect(page.getByRole("heading", { name: "Data Perusahaan" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Kembali" })).not.toBeVisible();

    // Steps 2-4 still show their plain digit badge (not a completed checkmark, which
    // would strip the leading number from the accessible name).
    await expect(page.getByRole("button", { name: /2 Dokumen Pendukung/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /3 PIC & Admin/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /4 Persetujuan/ })).toBeVisible();
  });

  test("clicking a future step in the progress bar does not navigate forward", async ({ page }) => {
    await page.goto("/register");

    await page.getByRole("button", { name: /3 PIC & Admin/ }).click();
    await expect(page.getByRole("heading", { name: "Data Perusahaan" })).toBeVisible();
  });

  test("clicking a completed step navigates back without losing entered data", async ({ page }) => {
    await page.goto("/register");
    await fillStep1(page, { namaPerusahaan: "PT Kembali Jaya" });
    await fillStep2(page);
    await expect(page.getByRole("heading", { name: "PIC & Admin Perusahaan" })).toBeVisible();

    // Once a step is completed, its number badge is replaced with a checkmark icon,
    // so the accessible name loses the leading digit.
    await page.getByRole("button", { name: /Data Perusahaan/ }).click();
    await expect(page.getByRole("heading", { name: "Data Perusahaan" })).toBeVisible();
    await expect(page.locator("#namaPerusahaan")).toHaveValue("PT Kembali Jaya");
  });

  test("the 'Kembali' button returns to the previous step without losing entered data", async ({ page }) => {
    await page.goto("/register");
    await fillStep1(page, { namaPerusahaan: "PT Kembali Jaya" });
    await expect(page.getByRole("heading", { name: "Upload Dokumen Pendukung" })).toBeVisible();

    await page.getByRole("button", { name: "Kembali" }).click();
    await expect(page.getByRole("heading", { name: "Data Perusahaan" })).toBeVisible();
    await expect(page.locator("#namaPerusahaan")).toHaveValue("PT Kembali Jaya");
  });
});
