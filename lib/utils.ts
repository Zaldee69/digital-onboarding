import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function generateRegistrationId(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TNT-REG-${date}-${random}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function maskNIK(nik: string): string {
  if (!nik || nik === "—") return "—";
  return nik.slice(0, 4) + "****" + nik.slice(-4);
}

export const TILAKA_VERIFICATION_FEE = 50000;

export function calcOrderTotals(subtotal: number, extraFee = 0) {
  const pajak = Math.round(subtotal * 0.11);
  const admin = 1000;
  const platform = Math.round(subtotal * 0.015);
  const total = subtotal + pajak + admin + platform + extraFee;
  return { pajak, admin, platform, total };
}
