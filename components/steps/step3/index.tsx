"use client";

import { useEffect, useMemo } from "react";
import { useForm, useWatch, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Users, CreditCard, Stamp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/shared/SectionCard";
import { FormField } from "@/components/shared/FormField";
import { FileUpload } from "@/components/shared/FileUpload";
import { InfoBox } from "@/components/shared/InfoBox";
import { NavigationButtons } from "@/components/shared/NavigationButtons";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { numbersOnly, validateEmail, scrollToFirstError } from "@/lib/validations";
import { makeStep3Schema, STEP3_FIELD_ORDER } from "@/lib/schemas";
import type { PicAdminData } from "@/types/onboarding";

type Step3FormValues = z.infer<ReturnType<typeof makeStep3Schema>>;

export function Step3PicAdmin() {
  const { step2, step3, updateStep3, nextStep, prevStep } = useOnboardingStore();
  const eStampEnabled = step2.eStampEnabled;

  // step2.eStampEnabled can only ever change *before* step3 mounts (steps mount
  // exclusively, one at a time), so this effectively resolves once per step3 visit.
  const step3Schema = useMemo(() => makeStep3Schema(eStampEnabled), [eStampEnabled]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm<Step3FormValues>({
    resolver: zodResolver(step3Schema),
    defaultValues: step3,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const picIsDirektur = useWatch({ control, name: "picIsDirektur" });
  const bukanDirektur = useWatch({ control, name: "bukanDirektur" });

  useEffect(() => {
    const subscription = watch((value) => updateStep3(value as PicAdminData));
    return () => subscription.unsubscribe();
  }, [watch, updateStep3]);

  const values = watch();

  const handleTogglePicIsDirektur = () => {
    const next = !picIsDirektur;
    const dirNama = next ? getValues("picNama") : "";
    const dirEmail = next ? getValues("picEmail") : "";
    setValue("dirEStampNama", dirNama);
    setValue("dirEStampNIK", "");
    setValue("dirEStampEmail", dirEmail);
    setValue("picIsDirektur", next, { shouldValidate: true });
  };

  const handleToggleBukanDirektur = () => {
    const next = !bukanDirektur;
    if (!next) {
      setValue("suratKuasaFile", null);
      clearErrors("suratKuasaFile");
    }
    setValue("bukanDirektur", next, { shouldValidate: true });
  };

  /* ── today's LOCAL date string for min attr (toISOString() would use UTC,
     shifting the minimum by a day for timezones ahead of UTC like WIB/WITA/WIT) ── */
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const picNamaField = register("picNama");
  const picEmailField = register("picEmail");
  const dirEStampNIKField = register("dirEStampNIK");
  const picEStampNIKField = register("picEStampNIK");

  const onValid = (data: Step3FormValues) => {
    updateStep3(data as PicAdminData);
    nextStep();
  };

  const onInvalid = (formErrors: FieldErrors<Step3FormValues>) => {
    const ordered: Record<string, string> = {};
    for (const key of STEP3_FIELD_ORDER) {
      const msg = formErrors[key]?.message;
      if (msg) ordered[key] = msg;
    }
    scrollToFirstError(ordered);
  };

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-extrabold text-gray-800 mb-1.5">PIC & Admin Perusahaan</h2>
        <p className="text-sm text-gray-500">Tentukan Person In Charge dan admin pengelola akun perusahaan.</p>
      </div>

      {/* PIC Perusahaan */}
      <SectionCard icon={<User size={18} />} title="PIC Perusahaan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          <FormField label="Nama Lengkap" required className="md:col-span-2" error={errors.picNama?.message}>
            <Input
              id="picNama"
              placeholder="Masukkan Nama Lengkap"
              maxLength={100}
              {...picNamaField}
              onChange={(e) => {
                picNamaField.onChange(e);
                // Keep Direktur e-Stamp Nama in sync while it's mirroring the PIC,
                // instead of leaving it stuck at whatever it was when the toggle flipped on.
                if (picIsDirektur) setValue("dirEStampNama", e.target.value);
              }}
              className={errors.picNama ? "border-red-500" : values.picNama ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Email" required className="md:col-span-2" error={errors.picEmail?.message}>
            <Input
              id="picEmail"
              type="email"
              placeholder="Masukkan Email"
              {...picEmailField}
              onChange={(e) => {
                picEmailField.onChange(e);
                if (picIsDirektur) setValue("dirEStampEmail", e.target.value);
              }}
              className={errors.picEmail ? "border-red-500" : values.picEmail && validateEmail(values.picEmail) ? "border-emerald-500" : ""}
            />
          </FormField>
        </div>

        {eStampEnabled && (
          <div className="mt-4">
            <button
              type="button"
              onClick={handleToggleBukanDirektur}
              className={`w-full flex items-start gap-3 px-4 py-3.5 border-[1.5px] rounded-xl cursor-pointer transition-all text-left ${bukanDirektur ? "border-[#0072BC] bg-blue-50" : "border-gray-200 hover:border-[#00A3E0]"}`}
            >
              <div className={`w-5 h-5 border-2 rounded flex items-center justify-center shrink-0 mt-0.5 ${bukanDirektur ? "bg-[#0072BC] border-[#0072BC]" : "border-gray-300"}`}>
                {bukanDirektur && <span className="text-white text-xs font-bold">✓</span>}
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-700">Saya bukan Direktur</div>
                <div className="text-xs text-gray-500 mt-0.5">Dokumen Surat Kuasa wajib disertakan jika Anda bukan Direktur Utama perusahaan.</div>
              </div>
            </button>
            {bukanDirektur && (
              <div className="mt-4">
                <FormField label="Upload Surat Kuasa" required error={errors.suratKuasaFile?.message}>
                  <div id="suratKuasaFile">
                    <Controller
                      control={control}
                      name="suratKuasaFile"
                      render={({ field }) => (
                        <FileUpload
                          id="sk-file"
                          label="Upload Surat Kuasa dari Direktur"
                          allowedTypes={["pdf", "jpg", "jpeg", "png"]}
                          maxSizeMB={2}
                          file={field.value}
                          onChange={(f) => field.onChange(f)}
                        />
                      )}
                    />
                  </div>
                </FormField>
              </div>
            )}
          </div>
        )}
      </SectionCard>

      {/* Direktur e-Stamp */}
      {eStampEnabled && (
        <SectionCard icon={<Stamp size={18} />} iconBg="bg-violet-100" iconColor="text-violet-700" title="Direktur e-Stamp">
          <div onClick={handleTogglePicIsDirektur} className="flex items-center gap-3 mb-3 cursor-pointer select-none">
            <div className={`w-11 h-6 rounded-full relative transition-all ${picIsDirektur ? "bg-[#0072BC]" : "bg-gray-300"}`}>
              <div className={`w-4.5 h-4.5 rounded-full bg-white absolute top-0.75 transition-all shadow-sm ${picIsDirektur ? "left-5.75" : "left-0.75"}`} />
            </div>
            <span className="text-[15px] font-semibold text-gray-700">PIC Perusahaan adalah Direktur e-Stamp</span>
          </div>
          <p className="text-sm text-gray-400 mb-4.5">Data Direktur e-Stamp akan terisi otomatis dari PIC Perusahaan.</p>
          <InfoBox className="mb-4.5">
            Pastikan <strong>Nama</strong> dan <strong>NIK</strong> sesuai dengan KTP. User ini akan menerima link pendaftaran akun sertifikat melalui email.
          </InfoBox>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
            <FormField label="Nama Lengkap" required error={errors.dirEStampNama?.message}>
              <Input
                id="dirEStampNama"
                placeholder="Masukkan Nama Lengkap"
                disabled={picIsDirektur}
                {...register("dirEStampNama")}
                className={errors.dirEStampNama ? "border-red-500" : values.dirEStampNama ? "border-emerald-500" : ""}
              />
            </FormField>
            <FormField label="NIK" required hint="Tepat 16 digit" error={errors.dirEStampNIK?.message}>
              <Input
                id="dirEStampNIK"
                placeholder="Masukkan NIK (16 digit)"
                maxLength={16}
                disabled={picIsDirektur}
                {...dirEStampNIKField}
                onChange={(e) => {
                  e.target.value = numbersOnly(e.target.value);
                  dirEStampNIKField.onChange(e);
                }}
                className={errors.dirEStampNIK ? "border-red-500" : values.dirEStampNIK?.length === 16 ? "border-emerald-500" : ""}
              />
            </FormField>
            <FormField label="Email" required className="md:col-span-2" error={errors.dirEStampEmail?.message}>
              <Input
                id="dirEStampEmail"
                type="email"
                placeholder="Masukkan Email"
                disabled={picIsDirektur}
                {...register("dirEStampEmail")}
                className={errors.dirEStampEmail ? "border-red-500" : values.dirEStampEmail && validateEmail(values.dirEStampEmail) ? "border-emerald-500" : ""}
              />
            </FormField>
          </div>
        </SectionCard>
      )}

      {/* PIC e-Stamp */}
      {eStampEnabled && (
        <SectionCard icon={<Users size={18} />} iconBg="bg-violet-100" iconColor="text-violet-700" title="PIC e-Stamp">
          <InfoBox className="mb-4.5">
            Pastikan <strong>Nama</strong> dan <strong>NIK</strong> sesuai dengan KTP. User ini akan menerima link pendaftaran akun sertifikat melalui email.
          </InfoBox>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
            <FormField label="Nama Lengkap" required error={errors.picEStampNama?.message}>
              <Input
                id="picEStampNama"
                placeholder="Masukkan Nama Lengkap"
                {...register("picEStampNama")}
                className={errors.picEStampNama ? "border-red-500" : values.picEStampNama ? "border-emerald-500" : ""}
              />
            </FormField>
            <FormField label="NIK" required hint="Tepat 16 digit" error={errors.picEStampNIK?.message}>
              <Input
                id="picEStampNIK"
                placeholder="Masukkan NIK (16 digit)"
                maxLength={16}
                {...picEStampNIKField}
                onChange={(e) => {
                  e.target.value = numbersOnly(e.target.value);
                  picEStampNIKField.onChange(e);
                }}
                className={errors.picEStampNIK ? "border-red-500" : values.picEStampNIK?.length === 16 ? "border-emerald-500" : ""}
              />
            </FormField>
            <FormField label="Email" required className="md:col-span-2" error={errors.picEStampEmail?.message}>
              <Input
                id="picEStampEmail"
                type="email"
                placeholder="Masukkan Email"
                {...register("picEStampEmail")}
                className={errors.picEStampEmail ? "border-red-500" : values.picEStampEmail && validateEmail(values.picEStampEmail) ? "border-emerald-500" : ""}
              />
            </FormField>
          </div>
        </SectionCard>
      )}

      {/* Admin Korporat */}
      <SectionCard icon={<User size={18} />} iconBg="bg-emerald-50" iconColor="text-emerald-700" title="Admin Korporat">
        <p className="text-sm text-gray-500 mb-4.5">Admin pengelola akun di Starsign: registrasi user, assign dokumen, monitoring.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          <FormField label="Nama" required error={errors.adminKorporatNama?.message}>
            <Input
              id="adminKorporatNama"
              placeholder="Nama admin korporat"
              maxLength={100}
              {...register("adminKorporatNama")}
              className={errors.adminKorporatNama ? "border-red-500" : values.adminKorporatNama ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Email" optional hint="Link aktivasi dikirim ke email ini" error={errors.adminKorporatEmail?.message}>
            <Input
              id="adminKorporatEmail"
              type="email"
              placeholder="admin@perusahaan.com"
              {...register("adminKorporatEmail")}
              className={errors.adminKorporatEmail ? "border-red-500" : values.adminKorporatEmail && validateEmail(values.adminKorporatEmail) ? "border-emerald-500" : ""}
            />
          </FormField>
        </div>
      </SectionCard>

      {/* Admin Finance */}
      <SectionCard icon={<CreditCard size={18} />} iconBg="bg-amber-50" iconColor="text-amber-700" title="Admin Finance">
        <p className="text-sm text-gray-500 mb-4.5">Kontak pembayaran, invoice, dan keuangan.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          <FormField label="Nama" required error={errors.adminFinanceNama?.message}>
            <Input
              id="adminFinanceNama"
              placeholder="Nama admin finance"
              {...register("adminFinanceNama")}
              className={errors.adminFinanceNama ? "border-red-500" : values.adminFinanceNama ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Email" required error={errors.adminFinanceEmail?.message}>
            <Input
              id="adminFinanceEmail"
              type="email"
              placeholder="finance@perusahaan.com"
              {...register("adminFinanceEmail")}
              className={errors.adminFinanceEmail ? "border-red-500" : values.adminFinanceEmail && validateEmail(values.adminFinanceEmail) ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Tanggal Kontrak Berakhir" required error={errors.tanggalKontrakBerakhir?.message}>
            <Input
              id="tanggalKontrakBerakhir"
              type="date"
              min={todayStr}
              readOnly
              onFocus={(e) => e.target.removeAttribute("readonly")}
              {...register("tanggalKontrakBerakhir")}
              className={errors.tanggalKontrakBerakhir ? "border-red-500" : values.tanggalKontrakBerakhir ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Domain Email" required hint="Domain email yang diizinkan untuk user perusahaan" error={errors.domainEmail?.message}>
            <Input
              id="domainEmail"
              placeholder="@tilaka.id;@gmail.com;"
              {...register("domainEmail")}
              className={errors.domainEmail ? "border-red-500" : values.domainEmail ? "border-emerald-500" : ""}
            />
          </FormField>
        </div>
      </SectionCard>

      <NavigationButtons onBack={prevStep} onNext={handleSubmit(onValid, onInvalid)} nextLabel="Lanjutkan ke Persetujuan" />
    </div>
  );
}
