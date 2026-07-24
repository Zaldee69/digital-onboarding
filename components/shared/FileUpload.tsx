"use client";

import { useRef } from "react";
import { Paperclip, X, CheckCircle, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { validateFileType, validateFileSize } from "@/lib/validations";
import { toast } from "sonner";

interface FileUploadProps {
  id: string;
  accept?: string;
  allowedTypes?: string[];
  maxSizeMB?: number;
  label?: string;
  subLabel?: string;
  file: File | null;
  onChange: (file: File | null) => void;
  className?: string;
}

const TYPE_ERROR_MAP: Record<string, string> = {
  "jpg,jpeg,png": "File harus berupa jpg, jpeg atau png",
  "pdf,jpg,jpeg,png": "File harus berupa jpg, jpeg, png atau pdf",
  "pdf": "File harus berupa pdf",
};

export function FileUpload({
  id,
  accept = ".pdf,.jpg,.jpeg,.png",
  allowedTypes = ["pdf", "jpg", "jpeg", "png"],
  maxSizeMB = 2,
  label = "Klik untuk upload atau drag & drop",
  subLabel,
  file,
  onChange,
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const defaultSubLabel = subLabel ?? `${allowedTypes.map((t) => t.toUpperCase()).join(" / ")} (maks ${maxSizeMB}MB)`;

  const typeErrorMsg =
    TYPE_ERROR_MAP[allowedTypes.join(",")] ??
    `File harus berupa ${allowedTypes.join(", ")}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    if (!validateFileType(f, allowedTypes)) {
      toast.error(typeErrorMsg);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (!validateFileSize(f, maxSizeMB)) {
      toast.error(`Ukuran file maksimal ${maxSizeMB}MB`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    onChange(f);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  if (file) {
    return (
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-blue-50 rounded-lg text-sm text-gray-700">
        <Paperclip size={16} className="text-[#0072BC] shrink-0" />
        <span className="flex-1 font-medium break-all">{file.name}</span>
        <CheckCircle size={16} className="text-emerald-500 shrink-0" />
        <button
          type="button"
          onClick={handleRemove}
          className="text-red-500 hover:text-red-700 transition-colors shrink-0"
          title="Hapus file"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      className={cn(
        "border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer transition-all duration-200",
        "hover:border-[#00A3E0] hover:bg-blue-50/30",
        className
      )}
    >
      <div className="flex items-center justify-center gap-2.5 text-gray-400">
        <Upload size={20} />
        <div className="text-left">
          <p className="text-sm text-gray-500 m-0">{label}</p>
          <p className="text-xs text-gray-400 mt-0.5">{defaultSubLabel}</p>
        </div>
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
