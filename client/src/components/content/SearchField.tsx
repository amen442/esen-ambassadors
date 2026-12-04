import { Search, X } from "lucide-react";

type Props = { value: string; onChange: (v: string) => void; label: string; placeholder?: string };

export default function SearchField({ value, onChange, label, placeholder = "Search" }: Props) {
  return (
    <label className="group relative flex items-center">
      <span className="sr-only">{label}</span>
      <Search aria-hidden className="pointer-events-none absolute left-0 size-4 text-ice/50 group-focus-within:text-cyan" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border-b border-line bg-transparent py-3 pl-7 pr-8 font-display text-lg text-stellar placeholder:text-ice/35 focus:border-cyan focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} className="absolute right-0 p-1 text-ice/50 hover:text-stellar" aria-label="Clear search">
          <X className="size-4" aria-hidden />
        </button>
      )}
    </label>
  );
}
