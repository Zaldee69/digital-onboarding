import { describe, expect, it } from "vitest";
import { calcOrderTotals, formatRupiah, generateRegistrationId, maskNIK } from "@/lib/utils";

describe("utils", () => {
  it("formats rupiah correctly", () => {
    expect(formatRupiah(115000)).toBe("Rp\u00A0115.000");
    expect(formatRupiah(1175000)).toBe("Rp\u00A01.175.000");
  });

  it("generates registration id in expected format", () => {
    const id = generateRegistrationId();
    expect(id).toMatch(/^TNT-REG-\d{8}-[A-Z0-9]{4}$/);
  });

  it("masks NIK correctly", () => {
    expect(maskNIK("1234567890123456")).toBe("1234****3456");
    expect(maskNIK("")).toBe("—");
    expect(maskNIK("—")).toBe("—");
  });

  it("calculates order totals correctly", () => {
    const { pajak, admin, platform, total } = calcOrderTotals(1000000);
    expect(pajak).toBe(110000);
    expect(admin).toBe(1000);
    expect(platform).toBe(15000);
    expect(total).toBe(1126000);
  });
});
