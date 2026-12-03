import Link from "next/link";
import { Product } from "@/types";
import { discountPercent, formatPrice } from "@/lib/price";
import { Badge } from "@/components/ui/badge";

// One product in the list: picture, title, "from" price, crossed-out price and discount badge
export default function ProductCard({ product }: { product: Product }) {
  const percent = discountPercent(product.basePrice, product.compareAtPrice);
  const price = product.fromPrice ?? product.basePrice;

  return (
    <Link href={`/products/${product._id}`} className="block overflow-hidden rounded-lg border bg-white">
      <div className="relative">
        {/* Plain img tag: the pictures come from different websites. A grey box is shown if there is no picture. */}
        {product.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.images[0]} alt={product.title} className="aspect-square w-full object-cover" />
        ) : (
          <div className="aspect-square w-full bg-gray-100" />
        )}
        {percent > 0 && <Badge className="absolute top-2 left-2 bg-red-600 text-white">{percent}% OFF</Badge>}
      </div>
      <div className="space-y-1 p-3">
        <p className="line-clamp-2 text-sm font-medium">{product.title}</p>
        <p>
          <span className="text-xs text-gray-500">From </span>
          <span className="font-bold">{formatPrice(price)}</span>
          {product.compareAtPrice > 0 && (
            <span className="ml-2 text-sm text-gray-500 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </p>
      </div>
    </Link>
  );
}
