"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavigationButtonsProps {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextIcon?: React.ReactNode;
  nextVariant?: "primary" | "success";
  hideBack?: boolean;
  nextDisabled?: boolean;
}

export function NavigationButtons({
  onBack,
  onNext,
  nextLabel = "Lanjutkan",
  nextIcon,
  nextVariant = "primary",
  hideBack = false,
  nextDisabled = false,
}: NavigationButtonsProps) {
  const nextClass =
    nextVariant === "success"
      ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-200"
      : "bg-[#0072BC] hover:bg-[#005A96] text-white shadow-md shadow-blue-200";

  return (
    <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
      {!hideBack && onBack ? (
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-2 h-12"
        >
          <ChevronLeft size={16} />
          Kembali
        </Button>
      ) : (
        <div />
      )}

      <Button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className={`flex items-center gap-2 px-6 h-11 ${nextClass}`}
      >
        {nextLabel}
        {nextIcon ?? <ChevronRight size={16} />}
      </Button>
    </div>
  );
}
