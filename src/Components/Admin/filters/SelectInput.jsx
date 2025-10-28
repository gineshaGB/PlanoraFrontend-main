import { ChevronDown } from "lucide-react";

export default function SelectInput({
  label = "Select",
  value,
  onChange,
  options = [],
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-border-blue bg-light-blue px-3 py-2.5 pr-9 text-sm text-blue-gray outline-none"
      >
        <option value="">{label}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-blue-gray"
      />
    </div>
  );
}
