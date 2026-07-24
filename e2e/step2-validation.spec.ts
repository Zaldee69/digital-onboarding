import { test, expect } from "@playwright/test";
import { DUMMY_PDF, fillStep1 } from "./helpers";

test.describe("Step 2 - Dokumen Pendukung validation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/register");
    await fillStep1(page);
  });

  test("shows required-field errors when submitting an empty form", async ({ page }) => {
    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();

    await expect(page.getByText("NPWP harus diisi").first()).toBeVisible();
    await expect(page.getByText("NIB / Akta Perusahaan harus diisi", { exact: true })).toBeVisible();
    await expect(page.getByText("Unggah NIB / Akta Perusahaan harus diisi")).toBeVisible();

    // Still on step 2.
    await expect(page.getByRole("heading", { name: "Upload Dokumen Pendukung" })).toBeVisible();
  });

  test("rejects an NPWP that isn't 15-16 digits", async ({ page }) => {
    const npwp = page.locator("#npwp");
    await npwp.fill("12345");
    await npwp.blur();
    await expect(page.getByText("NPWP harus antara 15 - 16 karakter")).toBeVisible();
  });

  test("rejects a Nomor Kontrak longer than 50 characters", async ({ page }) => {
    const nomorKontrak = page.locator("#nomorKontrak");
    // Establish real focus first, so the later .blur() actually has something to blur
    // from. Then bypass the input's maxLength=50 attribute (which only constrains real
    // typing, not scripted value assignment) to exercise the schema's own length check.
    await nomorKontrak.click();
    await nomorKontrak.evaluate((el: HTMLInputElement, value) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, "K".repeat(51));
    await nomorKontrak.blur();

    await expect(page.getByText("Nomor Kontrak maksimal 50 karakter")).toBeVisible();
  });

  test("blocks submission when e-Stamp is enabled but its required documents are missing", async ({ page }) => {
    await page.locator("#npwp").fill("123456789012345");
    await page.locator("#npwp-file").setInputFiles(DUMMY_PDF);
    await page.locator("#nibNomor").fill("0212345678901");
    await page.locator("#nib-file").setInputFiles(DUMMY_PDF);

    await page.getByRole("button", { name: /Include e-Stamp/ }).click();
    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();

    await expect(page.getByText("SK Pengesahan Badan Usaha harus diupload")).toBeVisible();
    await expect(page.getByText("Bukti Verifikasi Badan Usaha harus diupload")).toBeVisible();
    await expect(page.getByText("Pilih pihak yang melakukan verifikasi")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Upload Dokumen Pendukung" })).toBeVisible();
  });
});
