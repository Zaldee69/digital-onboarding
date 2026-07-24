import { test, expect } from "@playwright/test";
import { fillStep1, fillStep2, fillStep3, selectPackage, agreeTncAndSubmit, completeModalChain } from "./helpers";

test("completes the registration wizard with e-Stamp enabled and extra documents", async ({ page }) => {
  await page.goto("/register");

  await fillStep1(page);
  await fillStep2(page, { eStamp: true, verifikasiBU: "Tilaka" });
  await expect(page.getByRole("heading", { name: "PIC & Admin Perusahaan" })).toBeVisible();

  // e-Stamp sections should now be present (SectionCard titles are plain text, not headings).
  await expect(page.getByText("Direktur e-Stamp", { exact: true })).toBeVisible();
  await expect(page.getByText("PIC e-Stamp", { exact: true })).toBeVisible();

  await fillStep3(page, { eStampEnabled: true, picIsDirektur: false });

  await selectPackage(page, "Pro");
  await agreeTncAndSubmit(page);
  await completeModalChain(page);

  await expect(page.getByRole("heading", { name: "Terima Kasih Telah Mendaftar di Tilaka!" })).toBeVisible();
});
