import { useState } from "react";
import { Layers, Minus, Plus, X } from "lucide-react";
import { Product } from "../types/freshmart";
import { ProductVisual } from "./ProductVisual";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onAdjustStock: (productId: number, delta: number) => Promise<void>;
  onDesignLabel: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onAdjustStock,
  onDesignLabel,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [stockBusy, setStockBusy] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);

  if (!product) return null;

  const handleStockChange = async (delta: number) => {
    setStockError(null);
    setStockBusy(true);
    try {
      await onAdjustStock(product.id, delta);
    } catch (err) {
      setStockError(
        err instanceof Error ? err.message : "Could not update stock"
      );
    } finally {
      setStockBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14331F]/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#DCE6D9] bg-[#FBFDF9] shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE6D9] bg-white text-[#14331F] transition-colors hover:bg-[#EEF4EC] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="aspect-[4/3] md:aspect-auto md:h-full bg-[#EEF4EC] overflow-hidden">
            <ProductVisual
              imageUrl={product.imageUrl}
              name={product.name}
              category={product.category}
            />
          </div>

          <div className="flex flex-col justify-between p-6 md:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E6B57]">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{product.sku}</span>
                <span aria-hidden="true">·</span>
                <span>{product.origin}</span>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 font-display text-3xl font-semibold text-[#14331F]"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-medium tabular-nums text-[#14331F]">
                  ₹{product.price}
                </span>
                <span className="text-sm text-[#4E6B57]">
                  per {product.unit}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#344E3D]">
                {product.description}
              </p>

              <div className="mt-5 border-t border-[#E4ECE1] pt-4 text-xs text-[#4E6B57]">
                Supplied by{" "}
                <span className="font-semibold text-[#14331F]">
                  {product.vendorName}
                </span>
                {" · "}
                <span
                  className={
                    product.stock > 0
                      ? "font-medium text-[#1B6B3A]"
                      : "font-medium text-red-700"
                  }
                >
                  {product.stock > 0
                    ? `${product.stock} packs available`
                    : "Out of stock"}
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-[#DCE6D9] bg-white p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#344E3D]">
                    Vendor Stock Adjustment
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={stockBusy || product.stock < 10}
                      onClick={() => handleStockChange(-10)}
                      className="rounded-md border border-[#DCE6D9] px-2 py-1 font-mono text-xs text-[#14331F] hover:bg-[#EEF4EC] disabled:opacity-40 cursor-pointer"
                    >
                      -10
                    </button>
                    <button
                      type="button"
                      disabled={stockBusy || product.stock < 1}
                      onClick={() => handleStockChange(-1)}
                      className="rounded-md border border-[#DCE6D9] px-2 py-1 font-mono text-xs text-[#14331F] hover:bg-[#EEF4EC] disabled:opacity-40 cursor-pointer"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      disabled={stockBusy}
                      onClick={() => handleStockChange(10)}
                      className="rounded-md border border-[#DCE6D9] px-2 py-1 font-mono text-xs text-[#1B6B3A] hover:bg-[#EEF4EC] disabled:opacity-40 cursor-pointer"
                    >
                      +10
                    </button>
                  </div>
                </div>
                {stockError && (
                  <p className="mt-2 text-xs text-red-700">{stockError}</p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#E4ECE1] pt-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-[#DCE6D9] bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center font-mono text-sm tabular-nums text-[#14331F]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                    }
                    className="flex h-10 w-10 items-center justify-center text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="flex-1 rounded-lg bg-[#1B6B3A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14532D] disabled:opacity-45 cursor-pointer"
                >
                  {product.stock === 0
                    ? "Out of Stock"
                    : `Add to Bag · ₹${product.price * quantity}`}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onDesignLabel(product);
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE6D9] bg-white px-4 py-2 text-xs font-medium text-[#14331F] transition-colors hover:bg-[#EEF4EC] cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5 text-[#1B6B3A]" />
                <span>Open in Crate Label Studio</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
