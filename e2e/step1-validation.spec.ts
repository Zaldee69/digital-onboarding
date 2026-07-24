import { test, expect } from "@playwright/test";
import { DUMMY_PNG, clickPill, selectOption } from "./helpers";

test.describe("Step 1 - Data Perusahaan validation", () => {
  test("shows required-field errors when submitting an empty form", async ({ page }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();

    await expect(page.getByText("Nama Perusahaan harus diisi")).toBeVisible();
    await expect(page.getByText("Alamat harus diisi")).toBeVisible();
    await expect(page.getByText("Provinsi harus diisi")).toBeVisible();
    await expect(page.getByText("Kota harus diisi")).toBeVisible();
    await expect(page.getByText("Nomor Telepon harus diisi")).toBeVisible();
    await expect(page.getByText("Kode Pos harus diisi")).toBeVisible();
    await expect(page.getByText("Email harus diisi")).toBeVisible();
    await expect(page.getByText("Sektor Bisnis harus diisi")).toBeVisible();
    await expect(page.getByText("Tampilkan Logo harus diisi")).toBeVisible();
    await expect(page.getByText("Tipe Kontrak harus diisi")).toBeVisible();

    // Still on step 1.
    await expect(page.getByRole("heading", { name: "Data Perusahaan" })).toBeVisible();
  });

  test("rejects an invalid company email on blur", async ({ page }) => {
    await page.goto("/register");
    await page.locator("#emailPerusahaan").fill("not-an-email");
    await page.locator("#emailPerusahaan").blur();
    await expect(page.getByText("Format email tidak valid")).toBeVisible();
  });

  test("requires a logo file once 'Tampilkan Logo: Ya' is selected", async ({ page }) => {
    await page.goto("/register");
    await clickPill(page, "Ya");
    await expect(page.getByText("Upload logo perusahaan")).toBeVisible();

    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
    await expect(page.getByText("Logo harus diisi")).toBeVisible();

    await page.locator("#logo-file").setInputFiles(DUMMY_PNG);
    await expect(page.getByText("Logo harus diisi")).not.toBeVisible();
  });

  test("clears an invalid website value and shows a toast on blur", async ({ page }) => {
    await page.goto("/register");
    const website = page.locator("#website");
    await website.fill("not a url");
    await website.blur();

    await expect(page.getByText("Format website tidak sesuai")).toBeVisible();
    await expect(website).toHaveValue("");
  });

  test("navigates to step 2 once all required fields are valid", async ({ page }) => {
    await page.goto("/register");
    await page.locator("#namaPerusahaan").fill("PT Contoh Indonesia");
    await page.locator("#alamat").fill("Jl. Contoh No. 1");
    await selectOption(page, "provinsi", "DKI Jakarta");
    await page.locator("#kota").fill("Jakarta Utara");
    await page.locator("#kodePos").fill("14260");
    await page.locator("#noTelp").fill("081234567890");
    await page.locator("#emailPerusahaan").fill("info@contoh.com");
    await selectOption(page, "sektorBisnis", "Teknologi");
    await clickPill(page, "Tidak");
    await clickPill(page, "Trial");

    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Upload Dokumen Pendukung" })).toBeVisible();
  });
});
