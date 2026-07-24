"use client";

import { useEffect, useState } from "react";
import { useForm, Controller, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionCard } from "@/components/shared/SectionCard";
import { FormField } from "@/components/shared/FormField";
import { FileUpload } from "@/components/shared/FileUpload";
import { NavigationButtons } from "@/components/shared/NavigationButtons";
import { RadioPill } from "@/components/shared/RadioPill";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { PROVINCES, SECTORS, type CompanyData } from "@/types/onboarding";
import { textCharsOnly, numbersOnly, validateEmail, validateURL, scrollToFirstError } from "@/lib/validations";
import { step1Schema, STEP1_FIELD_ORDER } from "@/lib/schemas";
import { toast } from "sonner";

type Step1FormValues = z.infer<typeof step1Schema>;

export function Step1CompanyData() {
  const { step1, updateStep1, nextStep } = useOnboardingStore();
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: step1,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  // Live-sync every change back into the store: other components (Step 4's summary,
  // ProgressSteps back-navigation) read step1 directly, and must see in-progress edits
  // even before this step is submitted.
  useEffect(() => {
    const subscription = watch((value) => updateStep1(value as CompanyData));
    return () => subscription.unsubscribe();
  }, [watch, updateStep1]);

  useEffect(() => {
    if (!step1.logoFile) {
      setLogoPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(step1.logoFile);
    setLogoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [step1.logoFile]);

  const values = watch();

  const namaPerusahaanField = register("namaPerusahaan");
  const namaPlatformField = register("namaPlatform");
  const kodePosField = register("kodePos");
  const noTelpField = register("noTelp");
  const websiteField = register("website");

  const onValid = (data: Step1FormValues) => {
    updateStep1(data as CompanyData);
    nextStep();
  };

  const onInvalid = (formErrors: FieldErrors<Step1FormValues>) => {
    const ordered: Record<string, string> = {};
    for (const key of STEP1_FIELD_ORDER) {
      const msg = formErrors[key]?.message;
      if (msg) ordered[key] = msg;
    }
    scrollToFirstError(ordered);
  };

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-extrabold text-gray-800 mb-1.5">Data Perusahaan</h2>
        <p className="text-sm text-gray-500">Lengkapi informasi perusahaan Anda untuk proses registrasi di Starsign.</p>
      </div>

      <SectionCard icon={<Building2 size={18} />} title="Informasi Perusahaan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">

          <FormField label="Nama Perusahaan" required className="md:col-span-2" error={errors.namaPerusahaan?.message}>
            <Input
              id="namaPerusahaan"
              placeholder="PT Contoh Perusahaan Indonesia"
              maxLength={100}
              {...namaPerusahaanField}
              onChange={(e) => {
                e.target.value = textCharsOnly(e.target.value);
                namaPerusahaanField.onChange(e);
              }}
              className={errors.namaPerusahaan ? "border-red-500" : values.namaPerusahaan ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Nama Platform" optional className="md:col-span-2" error={errors.namaPlatform?.message}>
            <Input
              id="namaPlatform"
              placeholder="Nama platform / produk"
              maxLength={100}
              {...namaPlatformField}
              onChange={(e) => {
                e.target.value = textCharsOnly(e.target.value);
                namaPlatformField.onChange(e);
              }}
              className={errors.namaPlatform ? "border-red-500" : values.namaPlatform ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Alamat Lengkap" required className="md:col-span-2" error={errors.alamat?.message}>
            <Textarea
              id="alamat"
              placeholder="Jl. Contoh No. 1, RT/RW, Kelurahan, Kecamatan"
              rows={3}
              maxLength={100}
              {...register("alamat")}
              className={errors.alamat ? "border-red-500" : values.alamat ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Provinsi" required error={errors.provinsi?.message}>
            <Controller
              control={control}
              name="provinsi"
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v)}>
                  <SelectTrigger id="provinsi" className={`w-full ${errors.provinsi ? "border-red-500" : field.value ? "border-emerald-500" : ""}`}>
                    <SelectValue placeholder="Pilih Provinsi" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROVINCES.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Kota / Kabupaten" required error={errors.kota?.message}>
            <Input
              id="kota"
              placeholder="Jakarta Utara"
              {...register("kota")}
              className={errors.kota ? "border-red-500" : values.kota ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Kode Pos" required error={errors.kodePos?.message}>
            <Input
              id="kodePos"
              placeholder="14260"
              maxLength={5}
              {...kodePosField}
              onChange={(e) => {
                e.target.value = numbersOnly(e.target.value);
                kodePosField.onChange(e);
              }}
              className={errors.kodePos ? "border-red-500" : values.kodePos?.length === 5 ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Nomor Telepon" required error={errors.noTelp?.message}>
            <Input
              id="noTelp"
              placeholder="08xxxxxxxxxx"
              maxLength={13}
              {...noTelpField}
              onChange={(e) => {
                e.target.value = numbersOnly(e.target.value);
                noTelpField.onChange(e);
              }}
              className={errors.noTelp ? "border-red-500" : values.noTelp ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Email Resmi Perusahaan" required error={errors.emailPerusahaan?.message}>
            <Input
              id="emailPerusahaan"
              type="email"
              placeholder="info@perusahaan.com"
              {...register("emailPerusahaan")}
              className={errors.emailPerusahaan ? "border-red-500" : values.emailPerusahaan && validateEmail(values.emailPerusahaan) ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Website" optional>
            <Input
              id="website"
              placeholder="https://www.perusahaan.com"
              {...websiteField}
              onBlur={(e) => {
                websiteField.onBlur(e);
                const v = e.target.value;
                if (!v.trim()) return;
                if (!validateURL(v)) {
                  toast.error("Format website tidak sesuai");
                  setValue("website", "");
                }
              }}
              className={values.website ? "border-emerald-500" : ""}
            />
          </FormField>

          <FormField label="Sektor Bisnis" required error={errors.sektorBisnis?.message}>
            <Controller
              control={control}
              name="sektorBisnis"
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => field.onChange(v)}>
                  <SelectTrigger id="sektorBisnis" className={`w-full ${errors.sektorBisnis ? "border-red-500" : field.value ? "border-emerald-500" : ""}`}>
                    <SelectValue placeholder="Pilih Sektor" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Tampilkan Logo" required className="md:col-span-2" error={errors.tampilkanLogo?.message}>
            <Controller
              control={control}
              name="tampilkanLogo"
              render={({ field }) => (
                <div id="tampilkanLogo" className="flex gap-3 flex-wrap">
                  {(["ya", "tidak"] as const).map((val) => (
                    <RadioPill
                      key={val}
                      label={val === "ya" ? "Ya" : "Tidak"}
                      selected={field.value === val}
                      onClick={() => {
                        field.onChange(val);
                        if (val === "tidak") setValue("logoFile", null);
                      }}
                    />
                  ))}
                </div>
              )}
            />
          </FormField>

          <FormField label="Tipe Kontrak" required className="md:col-span-2" error={errors.tipoKontrak?.message}>
            <Controller
              control={control}
              name="tipoKontrak"
              render={({ field }) => (
                <div id="tipoKontrak" className="flex gap-3 flex-wrap">
                  {(["trial", "permanen"] as const).map((val) => (
                    <RadioPill
                      key={val}
                      label={val === "trial" ? "Trial" : "Permanen"}
                      selected={field.value === val}
                      onClick={() => field.onChange(val)}
                    />
                  ))}
                </div>
              )}
            />
          </FormField>

        </div>
      </SectionCard>

      {values.tampilkanLogo === "ya" && (
        <SectionCard
          icon={<ImageIcon size={18} />}
          title={<>Upload Logo <span className="text-red-500 ml-1">*</span></>}
        >
          <Controller
            control={control}
            name="logoFile"
            render={({ field }) => (
              <div id="logoFile">
                <FileUpload
                  id="logo-file"
                  accept=".jpg,.jpeg,.png"
                  allowedTypes={["jpg", "jpeg", "png"]}
                  maxSizeMB={2}
                  label="Upload logo perusahaan"
                  file={field.value}
                  onChange={(f) => field.onChange(f)}
                />
              </div>
            )}
          />
          {errors.logoFile?.message && (
            <p className="text-[11px] text-red-500 mt-1">{errors.logoFile.message}</p>
          )}
          {logoPreviewUrl && (
            <div className="mt-3 text-center">
              <img
                src={logoPreviewUrl}
                alt="Logo preview"
                className="max-h-20 rounded-lg border border-gray-200 inline-block"
              />
            </div>
          )}
        </SectionCard>
      )}

      <NavigationButtons onNext={handleSubmit(onValid, onInvalid)} hideBack />
    </div>
  );
}
