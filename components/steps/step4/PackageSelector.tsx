"use client";

import { Minus, Plus } from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { PACKAGES } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";

export function PackageSelector() {
  const { step4, setSelectedPackage, removeSelectedPackage } = useOnboardingStore();
  const selected = step4.selectedPackages;

  const togglePackage = (pkgId: string) => {
    if (selected[pkgId]) {
      removeSelectedPackage(pkgId);
    } else {
      setSelectedPackage(pkgId, 1);
    }
  };

  const adjustQty = (pkgId: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const current = selected[pkgId] ?? 1;
    const next = current + delta;
    if (next <= 0) {
      removeSelectedPackage(pkgId);
    } else {
      setSelectedPackage(pkgId, next);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {PACKAGES.map((pkg) => {
        const isSelected = !!selected[pkg.id];
        const qty = selected[pkg.id] ?? 1;

        return (
          <div
            key={pkg.id}
            onClick={() => togglePackage(pkg.id)}
            className={`border-2 rounded-xl p-4 cursor-pointer transition-all text-center select-none ${
              isSelected
                ? "border-[#0072BC] bg-blue-50 shadow-[0_0_0_3px_rgba(0,114,188,0.12)]"
                : "border-gray-200 hover:border-[#00A3E0] hover:shadow-md hover:-translate-y-0.5"
            }`}
          >
            <div className="text-base font-bold text-gray-800 mb-2.5">{pkg.name}</div>
            <div className="flex flex-col gap-1 mb-3.5 text-xs text-gray-600 text-left">
              {pkg.features.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>

            <div
              className={`inline-block text-white text-sm font-bold px-3.5 py-1.5 rounded-md mb-2.5 ${
                isSelected ? "bg-[#004074]" : "bg-[#0072BC]"
              }`}
            >
              {formatRupiah(pkg.price)}
            </div>

            {!isSelected ? (
              <div className="inline-block border-[1.5px] border-gray-300 rounded-md px-5 py-1.5 text-sm font-semibold text-gray-600">
                Tambah
              </div>
            ) : (
              <div
                className="flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={(e) => adjustQty(pkg.id, -1, e)}
                  className="w-8 h-8 border-[1.5px] border-gray-300 bg-white text-gray-700 text-lg font-bold flex items-center justify-center rounded-l-md hover:bg-gray-50"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 h-8 border-t-[1.5px] border-b-[1.5px] border-gray-300 flex items-center justify-center text-sm font-bold text-gray-800">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={(e) => adjustQty(pkg.id, 1, e)}
                  className="w-8 h-8 border-[1.5px] border-gray-300 bg-white text-gray-700 text-lg font-bold flex items-center justify-center rounded-r-md hover:bg-gray-50"
                >
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
