"use client";
import { OptionGroup } from "@/types";
import { formatPrice } from "@/lib/price";

type Props = {
  groups: OptionGroup[];
  selected: Record<string, string>; // chosen label for each group name
  onChange: (groupName: string, label: string) => void;
};

// Shows every option group of the product. Colour swatches are round buttons, other groups are dropdowns.
// All groups come from the database, nothing is fixed here.
export default function OptionPicker({ groups, selected, onChange }: Props) {
  // Swatch groups go first (above the other options)
  const sorted = [...groups].sort((a, b) => Number(b.type === "swatch") - Number(a.type === "swatch"));

  return (
    <div className="space-y-4">
      {sorted.map((group) => (
        <div key={group.name} className="space-y-2">
          <p className="text-sm font-medium">
            {group.name}: <span className="font-normal">{group.type === "swatch" ? selected[group.name] : ""}</span>
          </p>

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
                    className={`size-11 rounded-full border-2 ${isSelected ? "ring-2 ring-black ring-offset-2" : "border-gray-300"}`}
                  />
                );
              })}
            </div>
          ) : (
            <select
              className="h-11 w-full rounded-md border bg-white px-2 text-sm"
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
