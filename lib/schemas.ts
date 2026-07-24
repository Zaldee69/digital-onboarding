import { z } from "zod";
import { validateEmail } from "./validations";

function requiredMax(message: string, maxMessage: string, max: number) {
  return z.string().superRefine((v, ctx) => {
    if (!v.trim()) {
      ctx.addIssue({ code: "custom", message });
      return;
    }
    if (v.length > max) ctx.addIssue({ code: "custom", message: maxMessage });
  });
}

function requiredEmail(requiredMessage: string, formatMessage: string) {
  return z.string().superRefine((v, ctx) => {
    if (!v.trim()) {
      ctx.addIssue({ code: "custom", message: requiredMessage });
      return;
    }
    if (!validateEmail(v)) ctx.addIssue({ code: "custom", message: formatMessage });
  });
}

export const step1Schema = z
  .object({
    namaPerusahaan: requiredMax("Nama Perusahaan harus diisi", "Nama Perusahaan maksimal 100 karakter", 100),
    namaPlatform: z.string().superRefine((v, ctx) => {
      if (v.length > 100) ctx.addIssue({ code: "custom", message: "Nama Platform maksimal 100 karakter" });
    }),
    alamat: requiredMax("Alamat harus diisi", "Alamat Perusahaan maksimal 100 karakter", 100),
    provinsi: z.string().min(1, "Provinsi harus diisi"),
    kota: z.string().superRefine((v, ctx) => {
      if (!v.trim()) ctx.addIssue({ code: "custom", message: "Kota harus diisi" });
    }),
    noTelp: requiredMax("Nomor Telepon harus diisi", "Nomor telepon maksimal 13 digit", 13),
    kodePos: z.string().superRefine((v, ctx) => {
      if (!v.trim()) {
        ctx.addIssue({ code: "custom", message: "Kode Pos harus diisi" });
        return;
      }
      if (v.length !== 5) ctx.addIssue({ code: "custom", message: "Kode Pos harus 5 digit" });
    }),
    emailPerusahaan: requiredEmail("Email harus diisi", "Format email tidak valid"),
    website: z.string(),
    sektorBisnis: z.string().min(1, "Sektor Bisnis harus diisi"),
    tampilkanLogo: z.string().min(1, "Tampilkan Logo harus diisi"),
    logoFile: z.instanceof(File).nullable(),
    tipoKontrak: z.string().min(1, "Tipe Kontrak harus diisi"),
  })
  .superRefine((data, ctx) => {
    if (data.tampilkanLogo === "ya" && !data.logoFile) {
      ctx.addIssue({ code: "custom", message: "Logo harus diisi", path: ["logoFile"] });
    }
  });

export const STEP1_FIELD_ORDER = [
  "namaPerusahaan",
  "namaPlatform",
  "alamat",
  "provinsi",
  "kota",
  "noTelp",
  "kodePos",
  "emailPerusahaan",
  "sektorBisnis",
  "tampilkanLogo",
  "logoFile",
  "tipoKontrak",
] as const;

export const step2Schema = z
  .object({
    npwp: z.string().superRefine((v, ctx) => {
      if (!v.trim()) {
        ctx.addIssue({ code: "custom", message: "NPWP harus diisi" });
        return;
      }
      if (v.length < 15 || v.length > 16) ctx.addIssue({ code: "custom", message: "NPWP harus antara 15 - 16 karakter" });
    }),
    npwpFile: z.instanceof(File).nullable().superRefine((v, ctx) => {
      if (!v) ctx.addIssue({ code: "custom", message: "NPWP harus diisi" });
    }),
    nibNomor: z.string().superRefine((v, ctx) => {
      if (!v.trim()) ctx.addIssue({ code: "custom", message: "NIB / Akta Perusahaan harus diisi" });
    }),
    nibFile: z.instanceof(File).nullable().superRefine((v, ctx) => {
      if (!v) ctx.addIssue({ code: "custom", message: "Unggah NIB / Akta Perusahaan harus diisi" });
    }),
    nomorKontrak: z.string().superRefine((v, ctx) => {
      if (v.length > 50) ctx.addIssue({ code: "custom", message: "Nomor Kontrak maksimal 50 karakter" });
    }),
    kontrakFile: z.instanceof(File).nullable(),
    skbFile: z.instanceof(File).nullable(),
    eStampEnabled: z.boolean(),
    eStampAhuFile: z.instanceof(File).nullable(),
    eStampSpbuFile: z.instanceof(File).nullable(),
    eStampSkBuFile: z.instanceof(File).nullable(),
    verifikasiBU: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.eStampEnabled) return;
    if (!data.eStampAhuFile) {
      ctx.addIssue({ code: "custom", message: "SK Pengesahan Badan Usaha harus diupload", path: ["eStampAhuFile"] });
    }
    if (!data.eStampSkBuFile) {
      ctx.addIssue({ code: "custom", message: "Bukti Verifikasi Badan Usaha harus diupload", path: ["eStampSkBuFile"] });
    }
    if (!data.verifikasiBU) {
      ctx.addIssue({ code: "custom", message: "Pilih pihak yang melakukan verifikasi", path: ["verifikasiBU"] });
    }
  });

export const STEP2_FIELD_ORDER = [
  "npwp",
  "npwpFile",
  "nibNomor",
  "nibFile",
  "nomorKontrak",
  "eStampAhuFile",
  "eStampSkBuFile",
  "verifikasiBU",
] as const;

export function makeStep3Schema(eStampEnabled: boolean) {
  return z
    .object({
      picNama: requiredMax("PIC Korporat harus diisi", "PIC Korporat maksimal 100 karakter", 100),
      picEmail: requiredEmail("Email PIC harus diisi", "Format email tidak valid"),
      bukanDirektur: z.boolean(),
      suratKuasaFile: z.instanceof(File).nullable(),
      dirEStampNama: z.string(),
      dirEStampNIK: z.string(),
      dirEStampEmail: z.string(),
      picIsDirektur: z.boolean(),
      picEStampNama: z.string(),
      picEStampNIK: z.string(),
      picEStampEmail: z.string(),
      adminKorporatNama: requiredMax("Admin Korporat harus diisi", "Admin Korporat maksimal 100 karakter", 100),
      adminKorporatEmail: z.string().superRefine((v, ctx) => {
        if (v && !validateEmail(v)) ctx.addIssue({ code: "custom", message: "Format email tidak valid" });
      }),
      adminFinanceNama: z.string().superRefine((v, ctx) => {
        if (!v.trim()) ctx.addIssue({ code: "custom", message: "Nama Admin Finance harus diisi" });
      }),
      adminFinanceEmail: requiredEmail("Email Admin Finance harus diisi", "Format email tidak valid"),
      tanggalKontrakBerakhir: z.string().min(1, "Tanggal kontrak berakhir perusahaan harus diisi"),
      domainEmail: z.string().superRefine((v, ctx) => {
        if (!v.trim()) ctx.addIssue({ code: "custom", message: "Domain email yang diizinkan harus diisi" });
      }),
    })
    .superRefine((data, ctx) => {
      if (eStampEnabled && data.bukanDirektur && !data.suratKuasaFile) {
        ctx.addIssue({ code: "custom", message: "Surat Kuasa wajib diupload", path: ["suratKuasaFile"] });
      }
      if (eStampEnabled && !data.picIsDirektur) {
        if (!data.dirEStampNama.trim()) {
          ctx.addIssue({ code: "custom", message: "Nama Direktur e-Stamp harus diisi", path: ["dirEStampNama"] });
        }
        if (!data.dirEStampNIK.trim()) {
          ctx.addIssue({ code: "custom", message: "NIK Direktur e-Stamp harus diisi", path: ["dirEStampNIK"] });
        } else if (data.dirEStampNIK.length !== 16) {
          ctx.addIssue({ code: "custom", message: "NIK harus 16 digit", path: ["dirEStampNIK"] });
        }
        if (!data.dirEStampEmail.trim()) {
          ctx.addIssue({ code: "custom", message: "Email Direktur e-Stamp harus diisi", path: ["dirEStampEmail"] });
        } else if (!validateEmail(data.dirEStampEmail)) {
          ctx.addIssue({ code: "custom", message: "Format email tidak valid", path: ["dirEStampEmail"] });
        }
      }
      if (eStampEnabled) {
        if (!data.picEStampNama.trim()) {
          ctx.addIssue({ code: "custom", message: "Nama PIC e-Stamp harus diisi", path: ["picEStampNama"] });
        }
        if (!data.picEStampNIK.trim()) {
          ctx.addIssue({ code: "custom", message: "NIK PIC e-Stamp harus diisi", path: ["picEStampNIK"] });
        } else if (data.picEStampNIK.length !== 16) {
          ctx.addIssue({ code: "custom", message: "NIK harus 16 digit", path: ["picEStampNIK"] });
        }
        if (!data.picEStampEmail.trim()) {
          ctx.addIssue({ code: "custom", message: "Email PIC e-Stamp harus diisi", path: ["picEStampEmail"] });
        } else if (!validateEmail(data.picEStampEmail)) {
          ctx.addIssue({ code: "custom", message: "Format email tidak valid", path: ["picEStampEmail"] });
        }
      }
    });
}

export const STEP3_FIELD_ORDER = [
  "picNama",
  "picEmail",
  "suratKuasaFile",
  "dirEStampNama",
  "dirEStampNIK",
  "dirEStampEmail",
  "picEStampNama",
  "picEStampNIK",
  "picEStampEmail",
  "adminKorporatNama",
  "adminKorporatEmail",
  "adminFinanceNama",
  "adminFinanceEmail",
  "tanggalKontrakBerakhir",
  "domainEmail",
] as const;
