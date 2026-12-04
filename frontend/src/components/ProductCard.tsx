import Link from "next/link";
import { Product } from "@/types";
import { discountPercent, formatPrice } from "@/lib/price";
import { Badge } from "@/components/ui/badge";

// One product in the list: picture, title, "from" price, crossed-out price and discount badge
export default function ProductCard({ product }: { product: Product }) {
  const percent = discountPercent(product.basePrice, product.compareAtPrice);
  const price = product.fromPrice ?? product.basePrice;

  return (
    <Link href={`/products/${product._id}`} className="group block overflow-hidden rounded-xl border border-[#E6DACB] bg-white transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative overflow-hidden">
        {/* Plain img tag: the pictures come from different websites. A grey box is shown if there is no picture. */}
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.images[0]} alt={product.title} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="aspect-[4/3] w-full bg-[#F1E9DF]" />
        )}
        {percent > 0 && <Badge className="absolute top-2 left-2 bg-[#C96F4A] text-white">{percent}% OFF</Badge>}
      </div>
      <div className="space-y-3 p-4">
        <p className="line-clamp-2 font-display text-lg leading-snug">{product.title}</p>
        <p className="border-t border-[#E6DACB] pt-3">
          <span className="text-xs text-gray-500">From </span>
          <span className="font-display text-xl">{formatPrice(price)}</span>
          {product.compareAtPrice > 0 && (
            <span className="ml-2 text-sm text-gray-500 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
