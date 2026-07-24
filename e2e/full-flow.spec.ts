import { test, expect } from "@playwright/test";
import { DUMMY_PDF, DUMMY_PNG, selectOption, clickPill } from "./helpers";

/**
 * The most exhaustive single journey through the wizard: every optional field,
 * every e-Stamp document, "bukan Direktur", manual (non-auto-filled) Direktur
 * e-Stamp data, multiple packages with a quantity adjustment, discount code,
 * and the full TnC -> Order Summary -> Total Price -> Success -> Confirmation
 * modal chain. Narrower specs (happy-path, estamp-flow, validation,
 * navigation, package-selection) cover their scenarios in isolation; this one
 * is the end-to-end reference walkthrough.
 */
test("completes the entire wizard filling every field, optional included", async ({ page }) => {
  await page.goto("/register");

  await test.step("Step 1 - Data Perusahaan (all fields)", async () => {
    await page.locator("#namaPerusahaan").fill("PT Contoh Lengkap Indonesia");
    await page.locator("#namaPlatform").fill("Contoh Platform");
    await page.locator("#alamat").fill("Jl. Contoh Lengkap No. 99, RT 01/RW 02");
    await selectOption(page, "provinsi", "Jawa Barat");
    await page.locator("#kota").fill("Bandung");
    await page.locator("#kodePos").fill("40115");
    await page.locator("#noTelp").fill("081298765432");
    await page.locator("#emailPerusahaan").fill("info@contohlengkap.co.id");
    await page.locator("#website").fill("https://www.contohlengkap.co.id");
    await page.locator("#website").press("Tab");
    await selectOption(page, "sektorBisnis", "Teknologi");
    await clickPill(page, "Ya");
    await page.locator("#logo-file").setInputFiles(DUMMY_PNG);
    await clickPill(page, "Permanen");

    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Upload Dokumen Pendukung" })).toBeVisible();
  });

  await test.step("Step 2 - Dokumen (all documents + e-Stamp)", async () => {
    await page.locator("#npwp").fill("123456789012345");
    await page.locator("#npwp-file").setInputFiles(DUMMY_PDF);
    await page.locator("#nibNomor").fill("0212345678901");
    await page.locator("#nib-file").setInputFiles(DUMMY_PDF);
    await page.locator("#nomorKontrak").fill("KTR-2026-00123");
    await page.locator("#kontrak-file").setInputFiles(DUMMY_PDF);
    await page.locator("#skb-file").setInputFiles(DUMMY_PDF);

    await page.getByRole("button", { name: /Include e-Stamp/ }).click();
    await page.locator("#ahu-file").setInputFiles(DUMMY_PDF);
    await page.locator("#spbu-file").setInputFiles(DUMMY_PDF);
    await page.locator("#skbu-file").setInputFiles(DUMMY_PDF);
    await clickPill(page, "Tilaka");
    await expect(page.getByText(/biaya tambahan/i)).toBeVisible();

    await page.getByRole("button", { name: "Lanjutkan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "PIC & Admin Perusahaan" })).toBeVisible();
  });

  await test.step("Step 3 - PIC & Admin (bukan Direktur + manual e-Stamp fields)", async () => {
    await page.locator("#picNama").fill("Budi Santoso");
    await page.locator("#picEmail").fill("pic@contohlengkap.co.id");

    await page.getByText("Saya bukan Direktur").click();
    await page.locator("#sk-file").setInputFiles(DUMMY_PDF);

    // Leave "PIC Perusahaan adalah Direktur e-Stamp" OFF so the Direktur fields
    // stay independent and editable, then fill them manually.
    await page.locator("#dirEStampNama").fill("Ahmad Direktur");
    await page.locator("#dirEStampNIK").fill("1234567890123456");
    await page.locator("#dirEStampEmail").fill("direktur@contohlengkap.co.id");

    await page.locator("#picEStampNama").fill("Budi Santoso");
    await page.locator("#picEStampNIK").fill("6543210987654321");
    await page.locator("#picEStampEmail").fill("pic.estamp@contohlengkap.co.id");

    await page.locator("#adminKorporatNama").fill("Siti Admin Korporat");
    await page.locator("#adminKorporatEmail").fill("admin.korporat@contohlengkap.co.id");
    await page.locator("#adminFinanceNama").fill("Rudi Admin Finance");
    await page.locator("#adminFinanceEmail").fill("finance@contohlengkap.co.id");

    await page.locator("#tanggalKontrakBerakhir").evaluate((el: HTMLInputElement, value) => {
      el.removeAttribute("readonly");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, "2027-12-31");

    await page.locator("#domainEmail").fill("@contohlengkap.co.id;@gmail.com");

    await page.getByRole("button", { name: "Lanjutkan ke Persetujuan", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Persetujuan & Ringkasan" })).toBeVisible();
  });

  await test.step("Step 4 - Persetujuan (multiple packages + quantity + TnC)", async () => {
    const submit = page.getByRole("button", { name: "Lanjutkan", exact: true });
    await expect(submit).toBeDisabled();

    await page.getByText("Essential", { exact: true }).click();
    await page.getByText("Pro", { exact: true }).click();

    const essentialCard = page.locator("div.rounded-xl.p-4", { hasText: "Essential" });
    await essentialCard.locator("button").last().click(); // qty 1 -> 2
    await expect(essentialCard.getByText("2", { exact: true })).toBeVisible();

    await expect(submit).toBeDisabled();
    await page.getByRole("button", { name: /Saya menyetujui/ }).click();
    await expect(submit).toBeEnabled();

    await submit.click();
  });

  let registrationId = "";

  await test.step("TnC Modal -> Order Summary Modal (discount + payment) -> Total Price Modal", async () => {
    await expect(page.getByRole("heading", { name: "Syarat & Ketentuan Layanan Tilaka" })).toBeVisible();
    const agreeBtn = page.getByRole("button", { name: "Setuju & Lanjutkan Pembayaran" });
    await expect(agreeBtn).toBeDisabled();
    await page.getByText("10. Privasi").scrollIntoViewIfNeeded();
    await expect(agreeBtn).toBeEnabled();
    await agreeBtn.click();

    await expect(page.getByRole("heading", { name: "Ringkasan Pesanan" })).toBeVisible();
    // Essential x2 (230.000) + Pro x1 (1.175.000) = 1.405.000
    await expect(page.getByText(/Rp\s*1\.405\.000/)).toBeVisible();
    await page.getByPlaceholder("Masukkan kode diskon").fill("DISKON10");
    await page.getByText("BCA Virtual Account").click();
    await page.getByRole("button", { name: "Lanjut", exact: true }).click();

    await expect(page.getByRole("heading", { name: "Total Harga Pesanan" })).toBeVisible();
    await expect(page.getByText("Pajak 11%")).toBeVisible();
    await expect(page.getByText("Biaya Admin")).toBeVisible();
    await expect(page.getByText("Biaya Platform")).toBeVisible();
    await page.getByRole("button", { name: "Lanjut Pembayaran" }).click();
  });

  await test.step("Success Modal -> Confirmation Page", async () => {
    await expect(page.getByRole("heading", { name: "Registrasi Berhasil Dikirim!" })).toBeVisible();
    // The Step 4 summary table behind the modal also shows these emails; the modal
    // is mounted after the step content, so .last() picks the modal's copy.
    await expect(page.getByText("finance@contohlengkap.co.id").last()).toBeVisible();
    await expect(page.getByText("pic@contohlengkap.co.id").last()).toBeVisible();

    const idText = await page.locator("code").innerText();
    expect(idText).toMatch(/TNT-REG-\d{8}-[A-Z0-9]{4}/);
    registrationId = idText;

    await page.getByRole("button", { name: "Tutup" }).click();

    await expect(page.getByRole("heading", { name: "Terima Kasih Telah Mendaftar di Tilaka!" })).toBeVisible();
    await expect(page.getByText(registrationId)).toBeVisible();
    await expect(page.getByText("Langkah Selanjutnya:")).toBeVisible();
  });
});
