"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TnCModalProps {
  open: boolean;
  onClose: () => void;
  onAgree: () => void;
}

const TNC_SECTIONS = [
  {
    title: "1. Definisi",
    body: "Layanan tanda tangan elektronik tersertifikasi oleh PT Tilaka Nusa Teknologi sebagai PSrE terdaftar di Kementerian Komunikasi dan Informatika.",
  },
  {
    title: "2. Keabsahan",
    body: "TTE tersertifikasi memiliki kekuatan hukum sesuai UU No. 11/2008 tentang ITE dan perubahannya.",
  },
  {
    title: "3. Data Pribadi",
    body: "Data diproses sesuai UU No. 27/2022 tentang Pelindungan Data Pribadi. Tilaka berkomitmen melindungi kerahasiaan data dan tidak akan membagikan data kepada pihak ketiga tanpa persetujuan.",
  },
  {
    title: "4. KYB",
    body: "Pelanggan bersedia menjalani proses Know Your Business (KYB) dan menyediakan dokumen verifikasi yang diperlukan. Tilaka melakukan verifikasi otomatis maupun manual sesuai standar yang berlaku.",
  },
  {
    title: "5. Keamanan",
    body: "Pelanggan bertanggung jawab menjaga keamanan kredensial akses akun dan sertifikat. Tilaka menerapkan standar keamanan ISO 27001 dalam operasional layanannya.",
  },
  {
    title: "6. Kewajiban Pelanggan",
    body: "Pelanggan wajib memberikan data yang benar, akurat, dan terkini. Segala kerugian yang timbul akibat data yang tidak benar sepenuhnya menjadi tanggung jawab Pelanggan.",
  },
  {
    title: "7. PKS & NDA",
    body: "Setelah proses KYB berhasil, Pelanggan akan menandatangani Perjanjian Kerja Sama (PKS) dan Non-Disclosure Agreement (NDA) secara digital. Penandatangan wajib merupakan Direktur yang tercantum dalam Akta atau pihak yang memiliki Surat Kuasa yang sah.",
  },
  {
    title: "8. Pembatalan & Refund",
    body: "Tilaka berhak menolak registrasi apabila dokumen yang diberikan tidak memenuhi persyaratan yang ditetapkan. Proses refund dilakukan sesuai ketentuan yang berlaku dan diinformasikan kepada Pelanggan.",
  },
  {
    title: "9. Penyelesaian Sengketa",
    body: "Perjanjian ini diatur berdasarkan hukum Republik Indonesia. Sengketa diselesaikan melalui musyawarah dalam 30 hari, dan apabila tidak tercapai kesepakatan, akan diselesaikan melalui Badan Arbitrase Nasional Indonesia (BANI).",
  },
  {
    title: "10. Privasi",
    body: "Data pribadi diproses sesuai Pemberitahuan Privasi yang tersedia di situs resmi Tilaka. Pelanggan memiliki hak untuk mengakses, mengoreksi, dan meminta penghapusan data pribadinya sesuai peraturan yang berlaku.",
  },
];

export function TnCModal({ open, onClose, onAgree }: TnCModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canAgree, setCanAgree] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);

  // Reset canAgree the moment `open` flips to true, synchronously during render
  // (React's sanctioned pattern for resetting state on a prop change) rather than
  // from an effect, since the modal is always mounted and never remounts on open.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setCanAgree(false);
  }

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 32;
    if (atBottom) setCanAgree(true);
  };

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      const el = scrollRef.current;
      if (!el) return;
      el.scrollTop = 0;
      if (el.scrollHeight <= el.clientHeight + 32) setCanAgree(true);
    }, 80);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/45 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-[640px] max-w-[95vw] max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-8 pt-7 pb-4 text-center border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-800">Syarat & Ketentuan Layanan Tilaka</h3>
          <p className="text-sm text-gray-400 mt-1">Tanggal Efektif: 1 Januari 2025</p>
        </div>

        {/* Scrollable body */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-8 py-6 text-sm text-gray-600 leading-relaxed"
          style={{ maxHeight: "50vh" }}
        >
          {TNC_SECTIONS.map((s) => (
            <div key={s.title} className="mb-4">
              <h4 className="font-bold text-gray-800 mb-1.5">{s.title}</h4>
              <p>{s.body}</p>
            </div>
          ))}
        </div>

        {/* Scroll hint */}
        {!canAgree && (
          <p className="text-right px-8 py-2 text-xs text-red-500 italic border-t border-gray-100">
            Scroll ke bawah untuk melanjutkan ↓
          </p>
        )}

        {/* Footer */}
        <div className="px-8 pb-6 pt-4 flex justify-end gap-3 border-t border-gray-200">
          <Button variant="outline" onClick={onClose} className="flex items-center gap-1.5">
            <X size={14} /> Batal
          </Button>
          <Button
            disabled={!canAgree}
            onClick={onAgree}
            className="bg-[#0072BC] hover:bg-[#005A96] text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Setuju & Lanjutkan Pembayaran
          </Button>
        </div>
      </div>
    </div>
  );
}
