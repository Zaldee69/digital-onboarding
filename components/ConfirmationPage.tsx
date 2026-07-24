"use client";

import { CheckCircle2, Copy } from "lucide-react";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";

export function ConfirmationPage() {
  const { registrationId } = useOnboardingStore();

  const copyId = async () => {
    const ok = await copyToClipboard(registrationId);
    if (ok) toast.success("ID registrasi disalin!");
    else toast.error("Gagal menyalin ID registrasi");
  };

  const steps = [
    {
      num: "1",
      text: "Admin Finance perusahaan Anda akan menerima email berisi link pembayaran. Silakan periksa kotak masuk email secara berkala.",
    },
    {
      num: "2",
      text: "Lakukan penyelesaian pembayaran sesuai instruksi yang tertera pada link pembayaran yang diterima.",
    },
    {
      num: "3",
      text: "Setelah pembayaran berhasil dikonfirmasi, tim Tilaka akan memproses pendaftaran perusahaan Anda, termasuk verifikasi dokumen (KYB).",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-6 pb-16 pt-2">
      {/* Icon + Heading */}
      <div className="text-center mb-8">
        <div className="w-[90px] h-[90px] bg-blue-100 rounded-full inline-flex items-center justify-center mb-5">
          <div className="w-[60px] h-[60px] bg-blue-50 rounded-full flex items-center justify-center">
            <CheckCircle2 size={30} className="text-[#0072BC]" />
          </div>
        </div>
        <h2 className="text-2xl font-extrabold text-gray-800 mb-2.5">
          Terima Kasih Telah Mendaftar di Tilaka!
        </h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Kami dengan senang hati menyambut Anda. Registrasi perusahaan Anda telah berhasil
          dikirimkan dan sedang kami proses.
        </p>
      </div>

      {/* ID Card */}
      <div className="bg-white border-[1.5px] border-gray-200 rounded-2xl p-5.5 text-center mb-4">
        <p className="text-sm text-gray-400 mb-2.5">ID Registrasi Anda</p>
        <div className="flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 inline-flex">
          <code className="text-[15px] font-extrabold text-gray-800">{registrationId}</code>
          <button onClick={copyId} className="text-[#0072BC] hover:text-[#005A96] ml-2">
            <Copy size={16} />
          </button>
        </div>
      </div>

      {/* Langkah Selanjutnya */}
      <div className="bg-white border-[1.5px] border-gray-200 rounded-2xl p-7 mb-6">
        <h3 className="text-[15px] font-extrabold text-[#0072BC] mb-5">Langkah Selanjutnya:</h3>

        {steps.map((step) => (
          <div key={step.num} className="flex gap-3.5 mb-4 last:mb-0">
            <div className="w-7 h-7 rounded-full bg-[#0072BC] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
              {step.num}
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mt-1">{step.text}</p>
          </div>
        ))}

        {/* Step 4 with sub-items */}
        <div className="flex gap-3.5">
          <div className="w-7 h-7 rounded-full bg-[#0072BC] text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
            4
          </div>
          <div>
            <p className="text-sm text-gray-600 leading-relaxed mt-1 mb-3">
              Apabila pendaftaran perusahaan telah disetujui dan diterima oleh Tilaka, maka:
            </p>
            {[
              {
                letter: "a",
                text: "PIC Perusahaan akan menerima email notifikasi yang menyatakan bahwa pendaftaran perusahaan telah berhasil.",
              },
              {
                letter: "b",
                text: "Admin Korporat akan menerima email berisi link pendaftaran akun Admin, yang nantinya akun Admin tersebut dapat digunakan untuk mendaftarkan dan mengelola akun pengguna korporat.",
              },
            ].map(({ letter, text }) => (
              <div key={letter} className="flex gap-2.5 mb-2.5 last:mb-0 pl-1">
                <div className="w-[22px] h-[22px] rounded-full bg-blue-50 text-[#0072BC] text-[11px] font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {letter}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mt-0.5">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center text-sm text-gray-400">
        Mengalami masalah?{" "}
        <a href="#" className="text-[#0072BC] font-semibold hover:underline">
          Hubungi kami
        </a>
      </div>
    </div>
  );
}
