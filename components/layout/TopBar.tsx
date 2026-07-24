"use client";

import { TilakaIcon } from "@/components/shared/TilakaIcon";

export function TopBar() {
  return (
    <header className="sticky top-0 z-50 shadow-lg" style={{ background: "linear-gradient(135deg, #0072BC, #005A96 50%, #004074)" }}>
      <div className="max-w-4xl mx-auto px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TilakaIcon fill="#fff" width={42} height={44} />
          <div>
            <div className="text-xl font-extrabold text-white tracking-widest leading-tight">TILAKA</div>
            <div className="text-[10px] font-medium text-white/75 tracking-[2px] uppercase">NUSA TEKNOLOGI</div>
          </div>
        </div>
        <span className="text-xs text-white/55 tracking-wide hidden sm:block">
          Registrasi Perusahaan · Starsign
        </span>
      </div>
    </header>
  );
}
