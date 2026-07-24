import { Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

interface InfoBoxProps {
  children: ReactNode;
  variant?: "info" | "warning";
  className?: string;
}

export function InfoBox({ children, variant = "info", className }: InfoBoxProps) {
  const isWarning = variant === "warning";
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 px-4 py-3.5 rounded-lg text-sm",
        isWarning
          ? "bg-amber-50 border border-amber-300 text-amber-800"
          : "bg-blue-50 border border-blue-200 text-blue-800",
        className
      )}
    >
      {isWarning ? (
        <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
      ) : (
        <Info size={14} className="flex-shrink-0 mt-0.5" />
      )}
      <span>{children}</span>
    </div>
  );
}
