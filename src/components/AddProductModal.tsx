import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import { Product, Vendor } from "../types/freshmart";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendors: Vendor[];
  onProductCreated: (product: Product) => void;
}

export function AddProductModal({
  isOpen,
  onClose,
  vendors,
  onProductCreated,
}: AddProductModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("500 g");
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState("50");
  const [vendorId, setVendorId] = useState<number>(vendors[0]?.id ?? 1);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          price: Number(price),
          unit,
          sku,
          stock: Number(stock),
          vendorId: Number(vendorId),
          description,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Could not add product");
      }
      onProductCreated(data.product as Product);
      setName("");
      setPrice("");
      setSku("");
      setDescription("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14331F]/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#DCE6D9] bg-[#FBFDF9] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E4ECE1] pb-4">
          <h2
            id="add-product-title"
            className="font-display text-xl font-semibold text-[#14331F]"
          >
            Add Farm Product
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add product modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE6D9] bg-white text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                Product Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alphonso Mangoes"
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                SKU Code
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="FM-FRU-009"
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 font-mono text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Pantry">Pantry</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                Price (₹)
              </label>
              <input
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="180"
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 font-mono text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                Stock
              </label>
              <input
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 font-mono text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                Pack Unit
              </label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="1 kg"
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#344E3D]">
                Farm Vendor
              </label>
              <select
                value={vendorId}
                onChange={(e) => setVendorId(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
              >
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.location})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#344E3D]">
              Harvest Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Sun-ripened produce harvested at dawn."
              className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DCE6D9] bg-white px-4 py-2 text-sm font-medium text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#1B6B3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#14532D] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
