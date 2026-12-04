import { ProductData } from "@/types";

// Calculate the live price: base price + the extra price of each chosen option (+ assembly).
// "selected" looks like { Colour: "Cream Naples", Size: "Double 4FT6", ... }.
// This is for display only. The server calculates the real price again.
export function calcPrice(product: ProductData, selected: Record<string, string>, assembly: boolean): number {
  let total = product.basePrice;

  for (const group of product.optionGroups) {
    const value = group.values.find((v) => v.label === selected[group.name]);
    if (value) total += value.priceDelta;
  }
  // The first add-on is the "Professional Assembly" tick box
  if (assembly && product.addons.length > 0) total += product.addons[0].price;

  return Math.round(total * 100) / 100;
}

// Show a number as pounds, for example 269.99 -> "£269.99"
export function formatPrice(amount: number): string {
  return `£${amount.toFixed(2)}`;
}

// The discount in percent between the base price and the compare-at price (0 if no discount)
export function discountPercent(basePrice: number, compareAtPrice: number): number {
  if (compareAtPrice <= basePrice) return 0;
  return Math.round(((compareAtPrice - basePrice) / compareAtPrice) * 100);
}

// Turn the chosen options into text lines for the cart and orders,
// for example ["Colour: Cream Naples", "Size: Double 4FT6", "Assembly: Yes"]
export function describeOptions(selectedOptions: Record<string, string>, assembly: boolean): string[] {
  const lines = Object.entries(selectedOptions ?? {}).map(([group, label]) => `${group}: ${label}`);
  if (assembly) lines.push("Assembly: Yes");
  return lines;
}
