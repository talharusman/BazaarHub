"use client";
import { OptionGroup } from "@/types";
import { formatPrice } from "@/lib/price";

type Props = {
  groups: OptionGroup[];
  selected: Record<string, string>; // chosen label for each group name
  onChange: (groupName: string, label: string) => void;
};

// The text next to a group name, for example "(+£125.00)" or "(included)"
function extraText(group: OptionGroup, label: string): string {
  const extra = group.values.find((v) => v.label === label)?.priceDelta ?? 0;
  return extra > 0 ? `(+${formatPrice(extra)})` : "(included)";
}

// Shows every option group of the product. Colour swatches are round buttons, other groups are dropdowns.
// All groups come from the database, nothing is fixed here.
export default function OptionPicker({ groups, selected, onChange }: Props) {
  // Swatch groups go first (above the other options)
  const sorted = [...groups].sort((a, b) => Number(b.type === "swatch") - Number(a.type === "swatch"));

  return (
    <div className="space-y-6">
      {sorted.map((group) => (
        <div key={group.name} className="space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold tracking-widest text-[#7C7267] uppercase">{group.name}:</p>
            <p className="text-sm font-semibold">
              {selected[group.name]}
              {group.type === "select" && <span className="ml-2 text-xs font-normal text-[#A8522F]">{extraText(group, selected[group.name])}</span>}
            </p>
          </div>

          {group.type === "swatch" ? (
            <div className="flex flex-wrap gap-2">
              {group.values.map((value) => {
                const isSelected = selected[group.name] === value.label;
                return (
                  <button
                    key={value.label}
                    type="button"
                    title={value.label}
                    aria-label={value.label}
                    aria-pressed={isSelected}
                    onClick={() => onChange(group.name, value.label)}
                    style={{ backgroundColor: value.hex }}
                    className={`size-11 rounded-full border-4 border-white outline ${isSelected ? "outline-2 outline-[#23201D]" : "outline-1 outline-[#E6DACB]"}`}
                  />
                );
              })}
            </div>
          ) : (
            <select
              className="h-13 w-full rounded-xl border border-[#E6DACB] bg-white px-4"
              value={selected[group.name] ?? ""}
              onChange={(e) => onChange(group.name, e.target.value)}
            >
              {group.values.map((value) => (
                <option key={value.label} value={value.label}>
                  {value.label}
                  {value.priceDelta > 0 ? ` (+${formatPrice(value.priceDelta)})` : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      ))}
    </div>
  );
}
