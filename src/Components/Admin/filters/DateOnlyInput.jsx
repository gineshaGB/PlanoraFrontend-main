export default function DateOnlyInput({
  label = "Date",
  icon: Icon,
  value,
  onChange,
}) {
  return (
    <div className="relative">
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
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
