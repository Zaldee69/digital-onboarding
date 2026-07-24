import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  icon: ReactNode;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  iconBg?: string;
  iconColor?: string;
}

export function SectionCard({
  icon,
  title,
  children,
  className,
  iconBg = "bg-blue-50",
  iconColor = "text-[#0072BC]",
}: SectionCardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-gray-200 p-7 mb-5 shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-center gap-2.5 mb-5 text-[15px] font-bold text-gray-800">
        <div
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
            iconBg,
            iconColor
          )}
        >
          {icon}
        </div>
        {title}
      </div>
      {children}
    </div>
  );
}
