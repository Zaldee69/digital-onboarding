import { test, expect } from "@playwright/test";
import { fillStep1, fillStep2 } from "./helpers";

test.describe("Step 3 - PIC & Admin validation (no e-Stamp)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/register");
    await fillStep1(page);
    await fillStep2(page);
  });

  test("shows required-field errors when submitting an empty form", async ({ page }) => {
    await page.getByRole("button", { name: "Lanjutkan ke Persetujuan", exact: true }).click();

    await expect(page.getByText("PIC Korporat harus diisi")).toBeVisible();
    await expect(page.getByText("Email PIC harus diisi")).toBeVisible();
    await expect(page.getByText("Admin Korporat harus diisi")).toBeVisible();
    await expect(page.getByText("Nama Admin Finance harus diisi")).toBeVisible();
    await expect(page.getByText("Email Admin Finance harus diisi")).toBeVisible();
    await expect(page.getByText("Tanggal kontrak berakhir perusahaan harus diisi")).toBeVisible();
    await expect(page.getByText("Domain email yang diizinkan harus diisi")).toBeVisible();

    // Still on step 3.
    await expect(page.getByRole("heading", { name: "PIC & Admin Perusahaan" })).toBeVisible();
  });
});

test.describe("Step 3 - PIC & Admin validation (e-Stamp enabled)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/register");
    await fillStep1(page);
    await fillStep2(page, { eStamp: true, verifikasiBU: "Client" });
  });

  test("blocks submission when e-Stamp identity fields and Surat Kuasa are missing", async ({ page }) => {
    await page.locator("#picNama").fill("Budi Santoso");
    await page.locator("#picEmail").fill("pic@contoh.com");
    await page.getByText("Saya bukan Direktur").click();

    await page.getByRole("button", { name: "Lanjutkan ke Persetujuan", exact: true }).click();

    await expect(page.getByText("Surat Kuasa wajib diupload")).toBeVisible();
    await expect(page.getByText("Nama Direktur e-Stamp harus diisi")).toBeVisible();
    await expect(page.getByText("NIK Direktur e-Stamp harus diisi")).toBeVisible();
    await expect(page.getByText("Email Direktur e-Stamp harus diisi")).toBeVisible();
    await expect(page.getByText("Nama PIC e-Stamp harus diisi")).toBeVisible();
    await expect(page.getByText("NIK PIC e-Stamp harus diisi")).toBeVisible();
    await expect(page.getByText("Email PIC e-Stamp harus diisi")).toBeVisible();
    await expect(page.getByRole("heading", { name: "PIC & Admin Perusahaan" })).toBeVisible();
  });

  test("'PIC adalah Direktur e-Stamp' auto-fills and disables Direktur fields, staying live-synced", async ({ page }) => {
    await page.locator("#picNama").fill("Budi Awal");
    await page.locator("#picEmail").fill("budi.awal@contoh.com");

    await page.getByText("PIC Perusahaan adalah Direktur e-Stamp").click();

    const dirNama = page.locator("#dirEStampNama");
    const dirEmail = page.locator("#dirEStampEmail");
    await expect(dirNama).toHaveValue("Budi Awal");
    await expect(dirNama).toBeDisabled();
    await expect(dirEmail).toHaveValue("budi.awal@contoh.com");
    await expect(dirEmail).toBeDisabled();

    // Editing PIC Nama afterwards should keep the (disabled) Direktur field live-synced.
    await page.locator("#picNama").fill("Budi Updated");
    await expect(dirNama).toHaveValue("Budi Updated");

    // Fill the rest and submit successfully without ever touching the disabled Direktur fields.
    await page.locator("#picEStampNama").fill("Budi Updated");
    await page.locator("#picEStampNIK").fill("6543210987654321");
    await page.locator("#picEStampEmail").fill("pic.estamp@contoh.com");
    await page.locator("#adminKorporatNama").fill("Admin Korporat");
    await page.locator("#adminFinanceNama").fill("Admin Finance");
    await page.locator("#adminFinanceEmail").fill("finance@contoh.com");
    await page.locator("#tanggalKontrakBerakhir").evaluate((el: HTMLInputElement, value) => {
      el.removeAttribute("readonly");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, "2027-12-31");
    await page.locator("#domainEmail").fill("@contoh.com");

    await page.getByRole("button", { name: "Lanjutkan ke Persetujuan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Persetujuan & Ringkasan" })).toBeVisible();
  });
});
