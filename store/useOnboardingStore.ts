import { create } from "zustand";
import type {
  CompanyData,
  DocumentsData,
  PicAdminData,
  ApprovalData,
} from "@/types/onboarding";

const defaultCompanyData: CompanyData = {
  namaPerusahaan: "",
  namaPlatform: "",
  alamat: "",
  provinsi: "",
  kota: "",
  kodePos: "",
  noTelp: "",
  emailPerusahaan: "",
  website: "",
  sektorBisnis: "",
  tampilkanLogo: "",
  logoFile: null,
  tipoKontrak: "",
};

const defaultDocumentsData: DocumentsData = {
  npwp: "",
  npwpFile: null,
  nibNomor: "",
  nibFile: null,
  nomorKontrak: "",
  kontrakFile: null,
  skbFile: null,
  eStampEnabled: false,
  eStampAhuFile: null,
  eStampSpbuFile: null,
  eStampSkBuFile: null,
  verifikasiBU: "",
};

const defaultPicAdminData: PicAdminData = {
  picNama: "",
  picEmail: "",
  bukanDirektur: false,
  suratKuasaFile: null,
  dirEStampNama: "",
  dirEStampNIK: "",
  dirEStampEmail: "",
  picIsDirektur: false,
  picEStampNama: "",
  picEStampNIK: "",
  picEStampEmail: "",
  adminKorporatNama: "",
  adminKorporatEmail: "",
  adminFinanceNama: "",
  adminFinanceEmail: "",
  tanggalKontrakBerakhir: "",
  domainEmail: "",
};

const defaultApprovalData: ApprovalData = {
  selectedPackages: {},
  tncAgreed: false,
  paymentMethod: "",
  kodeDiskon: "",
};

interface OnboardingState {
  currentStep: number;
  step1: CompanyData;
  step2: DocumentsData;
  step3: PicAdminData;
  step4: ApprovalData;
  registrationId: string;

  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  updateStep1: (data: Partial<CompanyData>) => void;
  updateStep2: (data: Partial<DocumentsData>) => void;
  updateStep3: (data: Partial<PicAdminData>) => void;
  updateStep4: (data: Partial<ApprovalData>) => void;

  setSelectedPackage: (pkgId: string, qty: number) => void;
  removeSelectedPackage: (pkgId: string) => void;

  resetStep3EStampFields: () => void;

  setRegistrationId: (id: string) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  currentStep: 1,
  step1: defaultCompanyData,
  step2: defaultDocumentsData,
  step3: defaultPicAdminData,
  step4: defaultApprovalData,
  registrationId: "",

  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((s) => ({ currentStep: Math.min(s.currentStep + 1, 4) })),
  prevStep: () => set((s) => ({ currentStep: Math.max(s.currentStep - 1, 1) })),

  updateStep1: (data) => set((s) => ({ step1: { ...s.step1, ...data } })),
  updateStep2: (data) => set((s) => ({ step2: { ...s.step2, ...data } })),
  updateStep3: (data) => set((s) => ({ step3: { ...s.step3, ...data } })),
  updateStep4: (data) => set((s) => ({ step4: { ...s.step4, ...data } })),

  setSelectedPackage: (pkgId, qty) =>
    set((s) => ({
      step4: {
        ...s.step4,
        selectedPackages: { ...s.step4.selectedPackages, [pkgId]: qty },
      },
    })),

  removeSelectedPackage: (pkgId) =>
    set((s) => {
      const next = { ...s.step4.selectedPackages };
      delete next[pkgId];
      return { step4: { ...s.step4, selectedPackages: next } };
    }),

  resetStep3EStampFields: () =>
    set((s) => ({
      step3: {
        ...s.step3,
        bukanDirektur: false,
        suratKuasaFile: null,
        dirEStampNama: "",
        dirEStampNIK: "",
        dirEStampEmail: "",
        picIsDirektur: false,
        picEStampNama: "",
        picEStampNIK: "",
        picEStampEmail: "",
      },
    })),

  setRegistrationId: (id) => set({ registrationId: id }),
  reset: () =>
    set({
      currentStep: 1,
      step1: defaultCompanyData,
      step2: defaultDocumentsData,
      step3: defaultPicAdminData,
      step4: defaultApprovalData,
      registrationId: "",
    }),
}));
