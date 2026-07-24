import { test, expect } from "@playwright/test";
import { fillStep1, fillStep2, fillStep3, selectPackage, agreeTncAndSubmit, completeModalChain } from "./helpers";

test("completes the full registration wizard without e-Stamp", async ({ page }) => {
  await page.goto("/register");

  await fillStep1(page);
  await expect(page.getByRole("heading", { name: "Upload Dokumen Pendukung" })).toBeVisible();

  await fillStep2(page);
  await expect(page.getByRole("heading", { name: "PIC & Admin Perusahaan" })).toBeVisible();

  await fillStep3(page);
  await expect(page.getByRole("heading", { name: "Persetujuan & Ringkasan" })).toBeVisible();

  await selectPackage(page, "Growth");
  await agreeTncAndSubmit(page);

  await completeModalChain(page);

  await expect(page.getByRole("heading", { name: "Terima Kasih Telah Mendaftar di Tilaka!" })).toBeVisible();
  await expect(page.getByText(/TNT-REG-\d{8}-[A-Z0-9]{4}/)).toBeVisible();
});
