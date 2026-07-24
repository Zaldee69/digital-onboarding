"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRupiah, calcOrderTotals, TILAKA_VERIFICATION_FEE } from "@/lib/utils";
import { PACKAGES } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";

interface TotalPriceModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function TotalPriceModal({ open, onClose, onConfirm }: TotalPriceModalProps) {
  const { step2, step4 } = useOnboardingStore();
  const selected = step4.selectedPackages;

  const subtotal = Object.entries(selected).reduce((acc, [id, qty]) => {
    const pkg = PACKAGES.find((p) => p.id === id);
    return acc + (pkg?.price ?? 0) * qty;
  }, 0);

  const verifikasiFee = step2.verifikasiBU === "tilaka" ? TILAKA_VERIFICATION_FEE : 0;
  const { pajak, admin, platform, total } = calcOrderTotals(subtotal, verifikasiFee);
  const selKeys = Object.keys(selected);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-[520px] max-w-[95vw] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <div className="p-7">
          <div className="flex justify-between items-center mb-1.5">
            <h3 className="text-xl font-extrabold text-gray-800">Total Harga Pesanan</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
              <X size={20} />
            </button>
          </div>
          <p className="text-sm text-gray-400 mb-5">Mohon pastikan total pembayaran sudah sesuai dan benar</p>

          {/* Subtotal items */}
          <p className="text-sm font-bold text-gray-700 mb-2.5">Subtotal Pesanan</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            {selKeys.map((id, i) => {
              const pkg = PACKAGES.find((p) => p.id === id)!;
              const t = pkg.price * selected[id];
              return (
                <div
                  key={id}
                  className={`flex justify-between items-start py-2 ${i < selKeys.length - 1 ? "border-b border-gray-200" : ""}`}
                >
                  <div>
                    <span className="text-gray-400 text-sm mr-2">{i + 1}.</span>
                    <span className="text-sm font-semibold text-gray-800">{pkg.name}</span>
                    {selected[id] > 1 && (
                      <div className="text-xs text-gray-400 mt-0.5 pl-5">
                        {formatRupiah(pkg.price)} × {selected[id]}
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-bold text-gray-800">{formatRupiah(t)}</span>
                </div>
              );
            })}
          </div>

          {/* Breakdown */}
          <div className="mb-4">
            {[
              { label: "Pajak 11%", value: formatRupiah(pajak) },
              { label: "Biaya Admin", value: formatRupiah(admin) },
              { label: "Biaya Platform", value: formatRupiah(platform) },
              ...(verifikasiFee > 0
                ? [{ label: "Verifikasi Badan Usaha oleh Tilaka", value: formatRupiah(verifikasiFee) }]
                : []),
              { label: "Potongan Diskon", value: "—" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2 text-sm text-gray-600">
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center py-4 border-t-2 border-gray-100 mb-5">
            <span className="text-base font-extrabold text-[#0072BC]">Total Pembayaran</span>
            <span className="text-xl font-extrabold text-[#0072BC]">{formatRupiah(total)}</span>
          </div>

          <Button className="w-full bg-[#0072BC] hover:bg-[#005A96] text-white mb-2.5" onClick={onConfirm}>
            Lanjut Pembayaran
          </Button>
          <Button variant="outline" className="w-full mb-3.5" onClick={onClose}>
            Kembali
          </Button>
          <p className="text-[11px] text-gray-400 text-center">
            Setelah klik "Lanjut Pembayaran", Anda akan diarahkan ke halaman pembayaran untuk menyelesaikan transaksi
          </p>
        </div>
      </div>
    </div>
  );
}
