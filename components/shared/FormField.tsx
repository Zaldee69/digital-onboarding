import { type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  children: ReactNode;
  className?: string;
  error?: string;
}

export function FormField({
  label,
  required,
  optional,
  hint,
  children,
  className,
  error,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label className="text-[13px] font-semibold text-gray-600 flex items-center gap-1">
        {label}
        {required && <span className="text-red-500 font-bold">*</span>}
        {optional && (
          <span className="text-gray-400 text-xs font-normal">(opsional)</span>
        )}
      </Label>
      {children}
      {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
      {error && <p className="text-[11px] text-red-500">{error}</p>}
    </div>
  );
}
