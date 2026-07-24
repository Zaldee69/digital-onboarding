"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/utils";
import { PACKAGES } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";

const PAYMENT_METHODS = [
  { id: "bca", label: "BCA Virtual Account", bg: "#0066CC", short: "BCA" },
  { id: "mandiri", label: "Mandiri Virtual Account", bg: "#003B6C", short: "MDR", textColor: "#F5A623" },
  { id: "bni", label: "BNI Virtual Account", bg: "#FF6200", short: "BNI" },
  { id: "bri", label: "BRI Virtual Account", bg: "#003087", short: "BRI" },
  { id: "bjb", label: "BJB Virtual Account", bg: "#00529B", short: "BJB" },
];

interface OrderSummaryModalProps {
  open: boolean;
  onClose: () => void;
  onNext: () => void;
}

export function OrderSummaryModal({ open, onClose, onNext }: OrderSummaryModalProps) {
  const { step4, updateStep4 } = useOnboardingStore();
  const selected = step4.selectedPackages;

  const subtotal = Object.entries(selected).reduce((acc, [id, qty]) => {
    const pkg = PACKAGES.find((p) => p.id === id);
    return acc + (pkg?.price ?? 0) * qty;
  }, 0);

  const selKeys = Object.keys(selected);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-[520px] max-w-[95vw] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <div className="p-7">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-extrabold text-gray-800">Ringkasan Pesanan</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
              <X size={20} />
            </button>
          </div>

          {/* Items */}
          <div className="mb-5">
            {selKeys.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-3">Belum ada paket yang dipilih.</p>
            ) : (
              selKeys.map((id, i) => {
                const pkg = PACKAGES.find((p) => p.id === id)!;
                const total = pkg.price * selected[id];
                return (
                  <div key={id} className="flex justify-between items-start py-2.5 border-b border-gray-100 last:border-0">
                    <div>
                      <span className="text-gray-400 text-sm mr-2">{i + 1}.</span>
                      <span className="text-sm font-semibold text-gray-800">{pkg.name}</span>
                      {selected[id] > 1 && (
                        <div className="text-xs text-gray-400 mt-0.5 pl-5">
                          {formatRupiah(pkg.price)} × {selected[id]}
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-bold text-gray-800">{formatRupiah(total)}</span>
                  </div>
                );
              })
            )}
          </div>

          {/* Discount */}
          <div className="mb-5">
            <label className="text-sm font-bold text-gray-700 block mb-2">
              Kode Diskon <span className="font-normal text-gray-400">(Opsional)</span>
            </label>
            <Input
              placeholder="Masukkan kode diskon"
              value={step4.kodeDiskon}
              onChange={(e) => updateStep4({ kodeDiskon: e.target.value })}
            />
            <p className="text-xs text-gray-400 mt-1.5">Diskon akan diterapkan saat pemrosesan pembayaran jika valid</p>
          </div>

          {/* Payment Method */}
          <div className="mb-5">
            <p className="text-sm font-bold text-gray-700 mb-3">Pilih Metode Pembayaran</p>
            <div className="grid grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((method) => {
                const isSelected = step4.paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => updateStep4({ paymentMethod: method.id })}
                    className={`flex items-center gap-2.5 px-3.5 py-3 border-[1.5px] rounded-xl cursor-pointer transition-all ${
                      isSelected ? "border-[#0072BC] bg-blue-50" : "border-gray-200 hover:border-[#0072BC]/40"
                    }`}
                  >
                    <div
                      className="w-9 h-[22px] rounded flex items-center justify-center flex-shrink-0"
                      style={{ background: method.bg }}
                    >
                      <span
                        className="text-[9px] font-extrabold"
                        style={{ color: method.textColor ?? "#fff" }}
                      >
                        {method.short}
                      </span>
                    </div>
                    <span className="text-sm text-gray-700 font-medium text-left">{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subtotal */}
          <div className="flex justify-between items-center py-4 border-t-[1.5px] border-gray-100 mb-4">
            <span className="text-[15px] font-bold text-gray-700">Subtotal</span>
            <span className="text-lg font-extrabold text-gray-800">{formatRupiah(subtotal)}</span>
          </div>
          <p className="text-[11px] text-gray-400 mb-4">
            *Harga yang tertera belum termasuk biaya pajak, biaya admin, dan biaya platform pembayaran (jika ada)
          </p>

          <Button className="w-full bg-[#0072BC] hover:bg-[#005A96] text-white mb-2.5" onClick={onNext}>
            Lanjut
          </Button>
          <Button variant="outline" className="w-full" onClick={onClose}>
            Kembali
          </Button>
        </div>
      </div>
    </div>
  );
}
