"use client";

import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { maskNIK, formatRupiah, TILAKA_VERIFICATION_FEE } from "@/lib/utils";
import { useOnboardingStore } from "@/store/useOnboardingStore";

interface SummaryRow {
  label: string;
  value: string;
}

function SummaryTable({ rows }: { rows: SummaryRow[] }) {
  return (
    <table className="w-full border-collapse">
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-gray-100 last:border-0">
            <td className="py-3 pr-4 text-sm text-gray-500 font-medium w-48 align-top">{row.label}</td>
            <td className="py-3 text-sm text-gray-800 font-semibold align-top">{row.value || "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface SummarySectionProps {
  title: string;
  icon: ReactNode;
  rows: SummaryRow[];
  onEdit: () => void;
}

function SummarySection({ title, icon, rows, onEdit }: SummarySectionProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-7 mb-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5 text-[15px] font-bold text-gray-800">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-[#0072BC]">
            {icon}
          </div>
          {title}
        </div>
        <Button variant="outline" size="sm" onClick={onEdit} className="text-xs">
          Edit
        </Button>
      </div>
      <SummaryTable rows={rows} />
    </div>
  );
}

function SubSection({ label, rows }: { label: string; rows: SummaryRow[] }) {
  return (
    <div className="mb-4">
      <div className="text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-2 pb-1.5 border-b border-gray-100">
        {label}
      </div>
      <SummaryTable rows={rows} />
    </div>
  );
}

interface SummaryCardsProps {
  onGoToStep: (step: number) => void;
}

export function SummaryCards({ onGoToStep }: SummaryCardsProps) {
  const { step1, step2, step3 } = useOnboardingStore();
  const eStampEnabled = step2.eStampEnabled;

  const company1Rows: SummaryRow[] = [
    { label: "Nama Perusahaan", value: step1.namaPerusahaan },
    { label: "Nama Platform", value: step1.namaPlatform },
    { label: "Alamat", value: step1.alamat },
    { label: "Provinsi", value: step1.provinsi },
    { label: "Kota/Kabupaten", value: step1.kota },
    { label: "Kode Pos", value: step1.kodePos },
    { label: "Telepon", value: step1.noTelp },
    { label: "Email Resmi", value: step1.emailPerusahaan },
    { label: "Website", value: step1.website },
    { label: "Sektor Bisnis", value: step1.sektorBisnis },
    { label: "Tipe Kontrak", value: step1.tipoKontrak ? (step1.tipoKontrak === "trial" ? "Trial" : "Permanen") : "—" },
    { label: "Logo", value: step1.tampilkanLogo === "ya" ? "Ya" : step1.tampilkanLogo === "tidak" ? "Tidak" : "—" },
  ];

  const docRows: SummaryRow[] = [
    { label: "NPWP", value: step2.npwp },
    { label: "File NPWP", value: step2.npwpFile?.name ?? "" },
    { label: "NIB/Akta", value: step2.nibNomor },
    { label: "File NIB/Akta", value: step2.nibFile?.name ?? "" },
    { label: "Nomor Kontrak", value: step2.nomorKontrak },
    { label: "Dokumen Kontrak", value: step2.kontrakFile?.name ?? "" },
    { label: "Dokumen SKB", value: step2.skbFile?.name ?? "" },
    ...(eStampEnabled
      ? [
          { label: "e-Stamp", value: "Aktif" },
          { label: "SK Pengesahan BU", value: step2.eStampAhuFile?.name ?? "" },
          { label: "Bukti Verifikasi BU", value: step2.eStampSkBuFile?.name ?? "" },
          {
            label: "Verifikasi BU oleh",
            value: step2.verifikasiBU === "tilaka" ? `Tilaka (+ ${formatRupiah(TILAKA_VERIFICATION_FEE)})` : "Client",
          },
        ]
      : []),
  ];

  const picRows: SummaryRow[] = [
    { label: "Nama", value: step3.picNama },
    { label: "Email", value: step3.picEmail },
  ];

  const dirRows: SummaryRow[] = [
    { label: "Nama", value: step3.dirEStampNama },
    { label: "NIK", value: maskNIK(step3.dirEStampNIK) },
    { label: "Email", value: step3.dirEStampEmail },
  ];

  const picEStampRows: SummaryRow[] = [
    { label: "Nama", value: step3.picEStampNama },
    { label: "NIK", value: maskNIK(step3.picEStampNIK) },
    { label: "Email", value: step3.picEStampEmail },
  ];

  const adminKorRows: SummaryRow[] = [
    { label: "Nama", value: step3.adminKorporatNama },
    { label: "Email", value: step3.adminKorporatEmail },
  ];

  const adminFinRows: SummaryRow[] = [
    { label: "Nama", value: step3.adminFinanceNama },
    { label: "Email", value: step3.adminFinanceEmail },
    { label: "Tgl. Kontrak Berakhir", value: step3.tanggalKontrakBerakhir },
    { label: "Domain Email", value: step3.domainEmail },
  ];

  return (
    <>
      <SummarySection
        title="Data Perusahaan"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4.5 h-4.5"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/></svg>}
        rows={company1Rows}
        onEdit={() => onGoToStep(1)}
      />

      <SummarySection
        title="Dokumen"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4.5 h-4.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}
        rows={docRows}
        onEdit={() => onGoToStep(2)}
      />

      {/* PIC & Admin combined */}
      <div className="bg-white rounded-2xl border border-gray-200 p-7 mb-5 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5 text-[15px] font-bold text-gray-800">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-[#0072BC]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4.5 h-4.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            PIC & Admin
          </div>
          <Button variant="outline" size="sm" onClick={() => onGoToStep(3)} className="text-xs">Edit</Button>
        </div>
        <SubSection label="PIC Perusahaan" rows={picRows} />
        {eStampEnabled && <SubSection label="Direktur e-Stamp" rows={dirRows} />}
        {eStampEnabled && <SubSection label="PIC e-Stamp" rows={picEStampRows} />}
        <SubSection label="Admin Korporat" rows={adminKorRows} />
        <SubSection label="Admin Finance" rows={adminFinRows} />
      </div>
    </>
  );
}
