export default function CapacityInput({
  label = "Capacity",
  icon: Icon,
  value,
  onChange,
  placeholder = "Capacity",
}) {
  return (
    <div className="relative">
      <input
        type="number"
        inputMode="numeric"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label || placeholder}
        className="w-full rounded-xl border border-border-blue bg-light-blue px-3 py-2.5 pr-10 text-sm text-blue-gray outline-none placeholder:text-blue-gray/70"
      />
      {Icon && (
        <Icon
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-blue-gray"
        />
      )}
    </div>
  );
}
