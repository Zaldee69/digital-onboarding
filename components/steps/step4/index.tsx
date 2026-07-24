"use client";

import { LayoutGrid, Shield, CheckCircle2 } from "lucide-react";
import { SectionCard } from "@/components/shared/SectionCard";
import { NavigationButtons } from "@/components/shared/NavigationButtons";
import { SummaryCards } from "./SummaryCard";
import { PackageSelector } from "./PackageSelector";
import { useOnboardingStore } from "@/store/useOnboardingStore";

interface Step4ApprovalProps {
  onSubmit: () => void;
}

export function Step4Approval({ onSubmit }: Step4ApprovalProps) {
  const { step4, updateStep4, prevStep, setStep } = useOnboardingStore();
  const tncAgreed = step4.tncAgreed;
  const hasPackage = Object.keys(step4.selectedPackages).length > 0;
  const canSubmit = hasPackage && tncAgreed;

  const toggleTnc = () => updateStep4({ tncAgreed: !tncAgreed });

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-extrabold text-gray-800 mb-1.5">Persetujuan & Ringkasan</h2>
        <p className="text-sm text-gray-500">Periksa data, pilih paket, dan setujui Syarat & Ketentuan.</p>
      </div>

      <SummaryCards onGoToStep={setStep} />

      {/* Package Selector */}
      <SectionCard
        icon={<LayoutGrid size={18} />}
        iconBg="bg-blue-100"
        iconColor="text-blue-700"
        title={<>Pilih Paket <span className="text-red-500 ml-1">*</span></>}
      >
        <p className="text-sm text-gray-400 mb-4">Pilih satu atau lebih paket sesuai kebutuhan perusahaan Anda.</p>
        <PackageSelector />
      </SectionCard>

      {/* TnC Checkbox — controls submit button state */}
      <SectionCard
        icon={<Shield size={18} />}
        iconBg="bg-red-50"
        iconColor="text-red-700"
        title={<>Syarat & Ketentuan <span className="text-red-500 ml-1">*</span></>}
      >
        <button
          type="button"
          onClick={toggleTnc}
          className={`w-full flex items-start gap-3 px-4 py-3.5 border-[1.5px] rounded-xl cursor-pointer transition-all text-left ${
            tncAgreed ? "border-[#0072BC] bg-blue-50" : "border-gray-200 hover:border-[#00A3E0]"
          }`}
        >
          <div
            className={`w-5 h-5 border-2 rounded flex items-center justify-center shrink-0 mt-0.5 ${
              tncAgreed ? "bg-[#0072BC] border-[#0072BC]" : "border-gray-300"
            }`}
          >
            {tncAgreed && <CheckCircle2 size={12} className="text-white" />}
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-700">
              Saya menyetujui{" "}
              <span className="text-[#0072BC]">
                Ketentuan Penggunaan, Pemberitahuan Privasi, Kebijakan Jaminan, Perjanjian Pemegang Sertifikat
              </span>
              , serta Penandatanganan PKS dan NDA
            </div>
            <div className="text-xs text-gray-500 mt-1">Centang untuk menyetujui Syarat & Ketentuan layanan Tilaka.</div>
          </div>
        </button>
      </SectionCard>

      {/* Lanjutkan → membuka TnC Modal untuk konfirmasi scroll */}
      <NavigationButtons
        onBack={prevStep}
        onNext={onSubmit}
        nextLabel="Lanjutkan"
        nextVariant="success"
        nextDisabled={!canSubmit}
      />
    </div>
  );
}
