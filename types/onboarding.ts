export interface CompanyData {
  namaPerusahaan: string;
  namaPlatform: string;
  alamat: string;
  provinsi: string;
  kota: string;
  kodePos: string;
  noTelp: string;
  emailPerusahaan: string;
  website: string;
  sektorBisnis: string;
  tampilkanLogo: "ya" | "tidak" | "";
  logoFile: File | null;
  tipoKontrak: "trial" | "permanen" | "";
}

export interface DocumentsData {
  npwp: string;
  npwpFile: File | null;
  nibNomor: string;
  nibFile: File | null;
  nomorKontrak: string;
  kontrakFile: File | null;
  skbFile: File | null;
  eStampEnabled: boolean;
  eStampAhuFile: File | null;
  eStampSpbuFile: File | null;
  eStampSkBuFile: File | null;
  verifikasiBU: "tilaka" | "client" | "";
}

export interface PicAdminData {
  picNama: string;
  picEmail: string;
  bukanDirektur: boolean;
  suratKuasaFile: File | null;
  dirEStampNama: string;
  dirEStampNIK: string;
  dirEStampEmail: string;
  picIsDirektur: boolean;
  picEStampNama: string;
  picEStampNIK: string;
  picEStampEmail: string;
  adminKorporatNama: string;
  adminKorporatEmail: string;
  adminFinanceNama: string;
  adminFinanceEmail: string;
  tanggalKontrakBerakhir: string;
  domainEmail: string;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  features: string[];
}

export interface SelectedPackage {
  id: string;
  qty: number;
}

export interface ApprovalData {
  selectedPackages: Record<string, number>;
  tncAgreed: boolean;
  paymentMethod: string;
  kodeDiskon: string;
}

export interface OnboardingFormData {
  step1: CompanyData;
  step2: DocumentsData;
  step3: PicAdminData;
  step4: ApprovalData;
}

export const PACKAGES: Package[] = [
  {
    id: "essential",
    name: "Essential",
    price: 115000,
    features: ["🔐 Sertifikat: 3", "✍️ Tanda Tangan: 35"],
  },
  {
    id: "growth",
    name: "Growth",
    price: 430000,
    features: ["🔐 Sertifikat: 7", "✍️ Tanda Tangan: 50", "📑 E-Meterai: 25"],
  },
  {
    id: "advanced",
    name: "Advanced",
    price: 765000,
    features: ["🔐 Sertifikat: 10", "✍️ Tanda Tangan: 75", "📑 E-Meterai: 50"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 1175000,
    features: [
      "🔐 Sertifikat: 15",
      "✍️ Tanda Tangan: 100",
      "📑 E-Meterai: 75",
      "💬 OTP WA: 100",
    ],
  },
];

export const PROVINCES = [
  "Aceh",
  "Sumatera Utara",
  "Sumatera Barat",
  "Riau",
  "Jambi",
  "Sumatera Selatan",
  "Bengkulu",
  "Lampung",
  "Kep. Bangka Belitung",
  "Kep. Riau",
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Banten",
  "Bali",
  "NTB",
  "NTT",
  "Kalimantan Barat",
  "Kalimantan Tengah",
  "Kalimantan Selatan",
  "Kalimantan Timur",
  "Kalimantan Utara",
  "Sulawesi Utara",
  "Sulawesi Tengah",
  "Sulawesi Selatan",
  "Sulawesi Tenggara",
  "Gorontalo",
  "Sulawesi Barat",
  "Maluku",
  "Maluku Utara",
  "Papua",
  "Papua Barat",
];

export const SECTORS = [
  "Kesehatan",
  "Keuangan / Perbankan",
  "Teknologi",
  "Pendidikan",
  "Retail / E-Commerce",
  "Properti",
  "Manufaktur",
  "Asuransi",
  "Logistik",
  "Telekomunikasi",
  "Pemerintahan",
  "Lainnya",
];

export const STEPS = [
  { id: 1, label: "Data Perusahaan" },
  { id: 2, label: "Dokumen Pendukung" },
  { id: 3, label: "PIC & Admin" },
  { id: 4, label: "Persetujuan" },
];
