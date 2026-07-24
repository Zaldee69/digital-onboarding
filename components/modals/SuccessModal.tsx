"use client";

import { CheckCircle, Mail, Shield, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";

interface SuccessModalProps {
  open: boolean;
  onClose: () => void;
}

export function SuccessModal({ open, onClose }: SuccessModalProps) {
  const { step3, registrationId } = useOnboardingStore();

  const copyId = async () => {
    const ok = await copyToClipboard(registrationId);
    if (ok) toast.success("ID registrasi disalin!");
    else toast.error("Gagal menyalin ID registrasi");
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-[480px] max-w-[95vw] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200 p-8">
        {/* Icon */}
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle size={32} className="text-emerald-600" />
        </div>

        <h3 className="text-xl font-extrabold text-gray-800 text-center mb-2">
          Registrasi Berhasil Dikirim!
        </h3>
        <p className="text-sm text-gray-400 text-center mb-6">
          Berikut informasi tindak lanjut registrasi perusahaan Anda.
        </p>

        {/* Info: link pembayaran */}
        <div className="flex gap-3.5 items-start p-3.5 bg-blue-50 rounded-xl mb-3">
          <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Mail size={18} className="text-blue-700" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700 mb-1">Link Pembayaran Telah Dikirim</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Link pembayaran telah dikirimkan ke email Admin Finance:{" "}
              <strong className="text-[#0072BC]">{step3.adminFinanceEmail || "—"}</strong>.
              Silakan lakukan pembayaran sesuai instruksi.
            </p>
          </div>
        </div>

        {/* Info: verifikasi */}
        <div className="flex gap-3.5 items-start p-3.5 bg-amber-50 rounded-xl mb-3">
          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Shield size={18} className="text-amber-700" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700 mb-1">Status: Proses Verifikasi oleh Tilaka</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Perusahaan Anda sedang dalam proses verifikasi dokumen (KYB) oleh tim Tilaka.
              Proses ini membutuhkan beberapa hari kerja.
            </p>
          </div>
        </div>

        {/* Info: notifikasi PIC */}
        <div className="flex gap-3.5 items-start p-3.5 bg-emerald-50 rounded-xl mb-6">
          <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Mail size={18} className="text-emerald-700" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700 mb-1">Notifikasi via Email PIC</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Anda akan diberitahu melalui email PIC Perusahaan:{" "}
              <strong className="text-[#0072BC]">{step3.picEmail || "—"}</strong> apabila
              verifikasi telah selesai. Mohon <strong>cek email secara berkala</strong>.
            </p>
          </div>
        </div>

        {/* Reg ID */}
        <div className="flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-3 mb-5">
          <span className="text-sm text-gray-500">ID Registrasi:</span>
          <code className="font-extrabold text-gray-800 text-sm">{registrationId}</code>
          <button onClick={copyId} className="text-[#0072BC] hover:text-[#005A96] transition-colors">
            <Copy size={15} />
          </button>
        </div>

        <Button className="w-full bg-[#0072BC] hover:bg-[#005A96] text-white" onClick={onClose}>
          Tutup
        </Button>
      </div>
    </div>
  );
}
