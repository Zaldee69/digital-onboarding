import { Page, expect } from "@playwright/test";
import path from "path";

const DUMMY_PDF = path.join(__dirname, "fixtures", "dummy.pdf");
const DUMMY_PNG = path.join(__dirname, "fixtures", "dummy.png");

export { DUMMY_PDF, DUMMY_PNG };

/** Opens a shadcn/base-ui Select by trigger id and picks the option by visible text. */
export async function selectOption(page: Page, triggerId: string, optionText: string) {
  await page.locator(`#${triggerId}`).click();
  await page.getByRole("option", { name: optionText, exact: true }).click();
}

/** Clicks a custom "pill" button rendered as <button>{label}</button>. */
export async function clickPill(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).click();
}

interface Step1Options {
  tampilkanLogo?: "Ya" | "Tidak";
  tipoKontrak?: "Trial" | "Permanen";
  namaPerusahaan?: string;
}

export async function fillStep1(page: Page, opts: Step1Options = {}) {
  const {
    tampilkanLogo = "Tidak",
    tipoKontrak = "Trial",
    namaPerusahaan = "PT Contoh Indonesia",
  } = opts;

  await page.locator("#namaPerusahaan").fill(namaPerusahaan);
  await page.locator("#alamat").fill("Jl. Contoh No. 1");
  await selectOption(page, "provinsi", "DKI Jakarta");
  await page.locator("#kota").fill("Jakarta Utara");
  await page.locator("#kodePos").fill("14260");
  await page.locator("#noTelp").fill("081234567890");
  await page.locator("#emailPerusahaan").fill("info@contoh.com");
  await selectOption(page, "sektorBisnis", "Teknologi");
  await clickPill(page, tampilkanLogo);
  if (tampilkanLogo === "Ya") {
    await page.locator("#logo-file").setInputFiles(DUMMY_PNG);
  }
  await clickPill(page, tipoKontrak);

  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
}

interface Step2Options {
  eStamp?: boolean;
  verifikasiBU?: "Tilaka" | "Client";
}

export async function fillStep2(page: Page, opts: Step2Options = {}) {
  const { eStamp = false, verifikasiBU = "Client" } = opts;

  await page.locator("#npwp").fill("123456789012345");
  await page.locator("#npwp-file").setInputFiles(DUMMY_PDF);
  await page.locator("#nibNomor").fill("0212345678901");
  await page.locator("#nib-file").setInputFiles(DUMMY_PDF);

  if (eStamp) {
    await page.getByRole("button", { name: /Include e-Stamp/ }).click();
    await page.locator("#ahu-file").setInputFiles(DUMMY_PDF);
    await page.locator("#skbu-file").setInputFiles(DUMMY_PDF);
    await clickPill(page, verifikasiBU);
    if (verifikasiBU === "Tilaka") {
      await expect(page.getByText(/biaya tambahan/i)).toBeVisible();
    }
  }

  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
}

interface Step3Options {
  eStampEnabled?: boolean;
  picIsDirektur?: boolean;
}

export async function fillStep3(page: Page, opts: Step3Options = {}) {
  const { eStampEnabled = false, picIsDirektur = false } = opts;

  await page.locator("#picNama").fill("Budi Santoso");
  await page.locator("#picEmail").fill("pic@contoh.com");

  if (eStampEnabled) {
    if (picIsDirektur) {
      // Toggling this ON auto-fills/disables the director fields and skips their validation.
      await page.getByText("PIC Perusahaan adalah Direktur e-Stamp").click();
    } else {
      await page.locator("#dirEStampNama").fill("Direktur Utama");
      await page.locator("#dirEStampNIK").fill("1234567890123456");
      await page.locator("#dirEStampEmail").fill("direktur@contoh.com");
    }
    await page.locator("#picEStampNama").fill("Budi Santoso");
    await page.locator("#picEStampNIK").fill("6543210987654321");
    await page.locator("#picEStampEmail").fill("pic.estamp@contoh.com");
  }

  await page.locator("#adminKorporatNama").fill("Admin Korporat");
  await page.locator("#adminFinanceNama").fill("Admin Finance");
  await page.locator("#adminFinanceEmail").fill("finance@contoh.com");
  // The date input is readOnly until focused (removed imperatively in an onFocus handler),
  // and Playwright's fill() actionability check for the readonly attribute is unreliable
  // against that pattern on Firefox/WebKit. Set the value directly via the native setter
  // (readonly only blocks user typing, not scripted value changes) and dispatch the events
  // React's onChange listens for.
  await page.locator("#tanggalKontrakBerakhir").evaluate((el: HTMLInputElement, value) => {
    el.removeAttribute("readonly");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, "2027-12-31");
  await page.locator("#domainEmail").fill("@contoh.com");

  await page.getByRole("button", { name: "Lanjutkan ke Persetujuan", exact: true }).click();
}

export async function selectPackage(page: Page, pkgName: string) {
  await page.getByText(pkgName, { exact: true }).click();
}

export async function agreeTncAndSubmit(page: Page) {
  await page.getByRole("button", { name: /Saya menyetujui/ }).click();
  await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
}

/** Drives the TnC → Order Summary → Total Price → Success modal chain to completion. */
export async function completeModalChain(page: Page) {
  await expect(page.getByRole("heading", { name: "Syarat & Ketentuan Layanan Tilaka" })).toBeVisible();
  await page.getByText("10. Privasi").scrollIntoViewIfNeeded();
  const agreeBtn = page.getByRole("button", { name: "Setuju & Lanjutkan Pembayaran" });
  await expect(agreeBtn).toBeEnabled();
  await agreeBtn.click();

  await expect(page.getByRole("heading", { name: "Ringkasan Pesanan" })).toBeVisible();
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();

  await expect(page.getByRole("heading", { name: "Total Harga Pesanan" })).toBeVisible();
  await page.getByRole("button", { name: "Lanjut Pembayaran" }).click();

  await expect(page.getByRole("heading", { name: "Registrasi Berhasil Dikirim!" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup" }).click();
}
