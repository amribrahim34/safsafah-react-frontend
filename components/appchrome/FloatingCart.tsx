import { ShoppingCart } from "lucide-react";
import type { BrandColors } from "@/types/models/brand";

interface FloatingCartProps {
  brand: Pick<BrandColors, "primary">;
}

// Kept hidden: other code looks it up by id="cart" (e.g. as a scroll or focus target).
export default function FloatingCart({ brand }: FloatingCartProps) {
  return (
    <button
      id="cart"
      type="button"
      className="fixed bottom-20 right-4 md:right-6 z-50 rounded-full text-white p-4 shadow-lg hidden"
      style={{ background: brand.primary }}
      aria-label="Cart"
    >
      <ShoppingCart className="w-6 h-6" />
    </button>
  );
}
