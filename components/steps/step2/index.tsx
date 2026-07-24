"use client";

import { useEffect } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FileText, Link2, Stamp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/shared/SectionCard";
import { FormField } from "@/components/shared/FormField";
import { FileUpload } from "@/components/shared/FileUpload";
import { InfoBox } from "@/components/shared/InfoBox";
import { RadioPill } from "@/components/shared/RadioPill";
import { NavigationButtons } from "@/components/shared/NavigationButtons";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { formatRupiah, TILAKA_VERIFICATION_FEE } from "@/lib/utils";
import { numbersOnly, scrollToFirstError } from "@/lib/validations";
import { step2Schema, STEP2_FIELD_ORDER } from "@/lib/schemas";
import type { DocumentsData } from "@/types/onboarding";

type Step2FormValues = z.infer<typeof step2Schema>;

export function Step2Documents() {
  const { step2, updateStep2, resetStep3EStampFields, nextStep, prevStep } = useOnboardingStore();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: step2,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    const subscription = watch((value) => updateStep2(value as DocumentsData));
    return () => subscription.unsubscribe();
  }, [watch, updateStep2]);

  const values = watch();

  const toggleEStamp = () => {
    const next = !values.eStampEnabled;
    setValue("eStampEnabled", next, { shouldValidate: true });
    if (!next) {
      setValue("eStampAhuFile", null);
      setValue("eStampSpbuFile", null);
      setValue("eStampSkBuFile", null);
      setValue("verifikasiBU", "");
      clearErrors(["eStampAhuFile", "eStampSkBuFile", "verifikasiBU"]);
      // Step 3's e-Stamp-dependent fields (Direktur/PIC identity, Surat Kuasa) were
      // only ever required while e-Stamp was on; clear them too so stale data can't
      // silently resurface and pass validation if e-Stamp is re-enabled later.
      resetStep3EStampFields();
    }
  };

  const npwpField = register("npwp");
  const nibNomorField = register("nibNomor");

  const onValid = (data: Step2FormValues) => {
    updateStep2(data as DocumentsData);
    nextStep();
  };

  const onInvalid = (formErrors: FieldErrors<Step2FormValues>) => {
    const ordered: Record<string, string> = {};
    for (const key of STEP2_FIELD_ORDER) {
      const msg = formErrors[key]?.message;
      if (msg) ordered[key] = msg;
    }
    scrollToFirstError(ordered);
  };

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-extrabold text-gray-800 mb-1.5">Upload Dokumen Pendukung</h2>
        <p className="text-sm text-gray-500">Upload dokumen legalitas: NIB, NPWP, Akta. Dokumen diverifikasi pada proses KYB.</p>
      </div>

      {/* NPWP */}
      <SectionCard icon={<FileText size={18} />} title="NPWP Perusahaan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          <FormField label="Nomor NPWP" required hint="Minimal 15 digit, maksimal 16 digit" error={errors.npwp?.message}>
            <Input
              id="npwp"
              placeholder="Masukkan 15-16 digit NPWP"
              maxLength={16}
              {...npwpField}
              onChange={(e) => {
                e.target.value = numbersOnly(e.target.value);
                npwpField.onChange(e);
              }}
              className={errors.npwp ? "border-red-500" : (values.npwp?.length ?? 0) >= 15 ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Dokumen NPWP" required error={errors.npwpFile?.message}>
            <div id="npwpFile">
              <Controller
                control={control}
                name="npwpFile"
                render={({ field }) => (
                  <FileUpload
                    id="npwp-file"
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
      </SectionCard>

      {/* NIB/Akta */}
      <SectionCard icon={<Link2 size={18} />} title="NIB / Akta Perusahaan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          <FormField label="Nomor NIB" required error={errors.nibNomor?.message}>
            <Input
              id="nibNomor"
              placeholder="02XXXXXXXXXXX"
              {...nibNomorField}
              onChange={(e) => {
                e.target.value = numbersOnly(e.target.value);
                nibNomorField.onChange(e);
              }}
              className={errors.nibNomor ? "border-red-500" : values.nibNomor ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Dokumen NIB / Akta" required error={errors.nibFile?.message}>
            <div id="nibFile">
              <Controller
                control={control}
                name="nibFile"
                render={({ field }) => (
                  <FileUpload
                    id="nib-file"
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
      </SectionCard>

      {/* Dokumen Lainnya */}
      <SectionCard icon={<FileText size={18} />} title={<>Dokumen Lainnya <span className="text-gray-400 text-xs font-normal ml-1">(opsional)</span></>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 mb-4.5">
          <FormField label="Nomor Kontrak" optional error={errors.nomorKontrak?.message}>
            <Input
              id="nomorKontrak"
              placeholder="Masukkan nomor kontrak"
              maxLength={50}
              {...register("nomorKontrak")}
              className={errors.nomorKontrak ? "border-red-500" : values.nomorKontrak ? "border-emerald-500" : ""}
            />
          </FormField>
          <FormField label="Upload Dokumen Kontrak" optional>
            <Controller
              control={control}
              name="kontrakFile"
              render={({ field }) => (
                <FileUpload
                  id="kontrak-file"
                  accept=".pdf"
                  allowedTypes={["pdf"]}
                  maxSizeMB={2}
                  label="Upload Dokumen Kontrak"
                  file={field.value}
                  onChange={(f) => field.onChange(f)}
                />
              )}
            />
          </FormField>
        </div>
        <FormField label="Upload Dokumen SKB" optional>
          <Controller
            control={control}
            name="skbFile"
            render={({ field }) => (
              <FileUpload
                id="skb-file"
                accept=".pdf"
                allowedTypes={["pdf"]}
                maxSizeMB={2}
                label="Upload Surat Keterangan Bebas Pajak"
                file={field.value}
                onChange={(f) => field.onChange(f)}
              />
            )}
          />
        </FormField>
      </SectionCard>

      {/* e-Stamp Toggle */}
      <SectionCard
        icon={<Stamp size={18} />}
        iconBg="bg-violet-100"
        iconColor="text-violet-700"
        title={<>Layanan e-Stamp <span className="text-gray-400 text-xs font-normal ml-1">(opsional)</span></>}
      >
        <button
          type="button"
          onClick={toggleEStamp}
          className={`w-full flex items-start gap-3 px-4 py-3.5 border-[1.5px] rounded-xl cursor-pointer transition-all text-left ${
            values.eStampEnabled ? "border-[#0072BC] bg-blue-50" : "border-gray-200 hover:border-[#00A3E0]"
          }`}
        >
          <div className={`w-5 h-5 border-2 rounded flex items-center justify-center shrink-0 mt-0.5 transition-all ${values.eStampEnabled ? "bg-[#0072BC] border-[#0072BC]" : "border-gray-300"}`}>
            {values.eStampEnabled && <span className="text-white text-xs font-bold">✓</span>}
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-700">Include e-Stamp</div>
            <div className="text-xs text-gray-500 mt-0.5">
              Aktifkan jika perusahaan memerlukan layanan <strong>e-Stamp</strong>.{" "}
              <strong>SK Pengesahan Badan Usaha</strong> dan <strong>Bukti Verifikasi Badan Usaha</strong> akan diminta sebagai syarat wajib.
            </div>
          </div>
        </button>
      </SectionCard>

      {/* e-Stamp Docs */}
      {values.eStampEnabled && (
        <SectionCard
          icon={<FileText size={18} />}
          iconBg="bg-violet-100"
          iconColor="text-violet-700"
          title="Dokumen e-Stamp"
        >
          <InfoBox className="mb-5">
            Dokumen berikut <strong>wajib dilengkapi</strong> untuk aktivasi layanan e-Stamp perusahaan Anda.
          </InfoBox>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 mb-4.5">
            <FormField label="SK Pengesahan Badan Usaha" required error={errors.eStampAhuFile?.message}>
              <div id="eStampAhuFile">
                <Controller
                  control={control}
                  name="eStampAhuFile"
                  render={({ field }) => (
                    <FileUpload
                      id="ahu-file"
                      allowedTypes={["pdf", "jpg", "jpeg", "png"]}
                      maxSizeMB={5}
                      file={field.value}
                      onChange={(f) => field.onChange(f)}
                    />
                  )}
                />
              </div>
            </FormField>
            <FormField label="Surat Penunjukan Perwakilan Badan Usaha" optional>
              <Controller
                control={control}
                name="eStampSpbuFile"
                render={({ field }) => (
                  <FileUpload
                    id="spbu-file"
                    allowedTypes={["pdf", "jpg", "jpeg", "png"]}
                    maxSizeMB={5}
                    file={field.value}
                    onChange={(f) => field.onChange(f)}
                  />
                )}
              />
            </FormField>
          </div>

          <FormField label="Bukti Verifikasi Badan Usaha" required className="mb-5" error={errors.eStampSkBuFile?.message}>
            <div id="eStampSkBuFile">
              <Controller
                control={control}
                name="eStampSkBuFile"
                render={({ field }) => (
                  <FileUpload
                    id="skbu-file"
                    allowedTypes={["pdf", "jpg", "jpeg", "png"]}
                    maxSizeMB={5}
                    file={field.value}
                    onChange={(f) => field.onChange(f)}
                  />
                )}
              />
            </div>
          </FormField>

          <FormField label="Verifikasi Badan Usaha dilakukan oleh" required error={errors.verifikasiBU?.message}>
            <Controller
              control={control}
              name="verifikasiBU"
              render={({ field }) => (
                <div id="verifikasiBU" className="flex gap-3 flex-wrap">
                  {(["tilaka", "client"] as const).map((val) => (
                    <RadioPill
                      key={val}
                      label={val === "tilaka" ? "Tilaka" : "Client"}
                      selected={field.value === val}
                      onClick={() => field.onChange(val)}
                    />
                  ))}
                </div>
              )}
            />
            {values.verifikasiBU === "tilaka" && (
              <InfoBox variant="warning" className="mt-3">
                Akan dikenakan biaya tambahan <strong>{formatRupiah(TILAKA_VERIFICATION_FEE)}</strong> untuk verifikasi oleh Tilaka.
                Biaya ini akan <strong>diikutsertakan pada saat payment</strong>.
              </InfoBox>
            )}
          </FormField>
        </SectionCard>
      )}

      <NavigationButtons onBack={prevStep} onNext={handleSubmit(onValid, onInvalid)} />
    </div>
  );
}
