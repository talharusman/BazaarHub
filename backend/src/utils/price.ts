import { ProductData, SelectedOptions } from "../types";

// The lowest possible price: base price plus the cheapest value of every option group.
// Used for the "From £..." price in the product list and for the price filter.
export function lowestPrice(product: ProductData): number {
  let total = product.basePrice;
  for (const group of product.optionGroups) {
    if (group.values.length > 0) {
      total += Math.min(...group.values.map((v) => v.priceDelta));
    }
  }
  return Math.round(total * 100) / 100;
}

// THE pricing function. The server uses it for the cart and for checkout.
// Base price + the extra price of each chosen option + assembly (if ticked), rounded to 2 decimals.
// It throws an error if a group has no valid choice, so a wrong or made-up option is refused.
export function calcPrice(product: ProductData, selected: SelectedOptions, assembly: boolean): number {
  let total = product.basePrice;

  for (const group of product.optionGroups) {
    const value = group.values.find((v) => v.label === selected[group.name]);
    if (!value) throw new Error(`Please choose a valid ${group.name}`);
    total += value.priceDelta;
  }
  if (assembly) {
    // The first add-on is the "Professional Assembly" tick box
    if (product.addons.length === 0) throw new Error("This product has no assembly option");
    total += product.addons[0].price;
  }
  return Math.round(total * 100) / 100;
}

// Copy only the chosen options of the product's groups, always in the same order.
// This way two identical choices always look identical (needed to find the same cart line).
export function pickOptions(product: ProductData, selected: SelectedOptions): SelectedOptions {
  const options: SelectedOptions = {};
  for (const group of product.optionGroups) {
    options[group.name] = selected[group.name];
  }
  return options;
}
