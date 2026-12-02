import { ProductData } from "../types";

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
