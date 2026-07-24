interface RadioPillProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export function RadioPill({ label, selected, onClick }: RadioPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 border-[1.5px] rounded-lg cursor-pointer transition-all text-sm font-medium ${
        selected
          ? "border-[#0072BC] bg-blue-50 text-[#0072BC]"
          : "border-gray-200 text-gray-600 hover:border-[#00A3E0] hover:bg-blue-50/30"
      }`}
    >
      <span
        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
          selected ? "border-[#0072BC] bg-[#0072BC]" : "border-gray-300"
        }`}
      >
        {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
      </span>
      {label}
    </button>
  );
}
