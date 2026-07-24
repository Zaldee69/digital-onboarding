"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STEPS } from "@/types/onboarding";

interface ProgressStepsProps {
  currentStep: number;
  onStepClick: (step: number) => void;
}

export function ProgressSteps({ currentStep, onStepClick }: ProgressStepsProps) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-4xl mx-auto px-8 py-5 flex items-center gap-2">
        {STEPS.map((step, index) => {
          const isActive = step.id === currentStep;
          const isDone = step.id < currentStep;

          return (
            <div key={step.id} className="flex items-center gap-2 flex-1">
              <button
                onClick={() => onStepClick(step.id)}
                className={cn(
                  "flex items-center gap-2.5 px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer flex-1",
                  isActive && "bg-blue-50",
                  !isActive && !isDone && "hover:bg-blue-50/50",
                  isDone && "hover:bg-blue-50/50"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all duration-200",
                    isActive && "bg-[#0072BC] text-white shadow-[0_0_0_4px_rgba(0,114,188,0.15)]",
                    isDone && "bg-emerald-500 text-white",
                    !isActive && !isDone && "bg-white border-2 border-gray-300 text-gray-400"
                  )}
                >
                  {isDone ? <Check size={14} /> : step.id}
                </div>
                <span
                  className={cn(
                    "text-sm font-medium whitespace-nowrap hidden md:block",
                    (isActive || isDone) ? "text-gray-700" : "text-gray-400"
                  )}
                >
                  {step.label}
                </span>
              </button>

              {index < STEPS.length - 1 && (
                <div className="w-6 h-0.5 bg-gray-200 flex-shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
