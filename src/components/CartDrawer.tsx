import { FormEvent, useState } from "react";
import { CheckCircle2, Minus, Plus, Trash2, X } from "lucide-react";
import { CartItem, OrderReceipt } from "../types/freshmart";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  onOrderComplete: (receipt: OrderReceipt) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onOrderComplete,
}: CartDrawerProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = subtotal === 0 || subtotal >= 299 ? 0 : 25;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
          customer: {
            name,
            phone,
            address,
            postalCode,
            paymentMethod,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Order failed");
      }
      setReceipt(data as OrderReceipt);
      onOrderComplete(data as OrderReceipt);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#14331F]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#DCE6D9] bg-[#FBFDF9] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DCE6D9] px-6 py-4">
          <h2 className="font-display text-xl font-semibold text-[#14331F]">
            {receipt ? "Order Confirmed" : "Your Harvest Bag"}
          </h2>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE6D9] bg-white text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {receipt ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#C6DEC9] bg-[#EEF4EC] p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B6B3A]" />
                  <div>
                    <p className="font-mono text-xs text-[#476350]">
                      Order {receipt.orderId}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#14331F]">
                      {receipt.status}
                    </h3>
                    <p className="mt-1 text-xs text-[#476350]">
                      {receipt.paymentMethod} · Dispatched to{" "}
                      {receipt.customer.name} ({receipt.customer.postalCode})
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-[#DCE6D9] pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4E6B57]">
                  Itemized Receipt
                </h4>
                {receipt.items.map((line) => (
                  <div
                    key={line.productId}
                    className="flex items-center justify-between text-sm text-[#14331F]"
                  >
                    <div>
                      <span className="font-medium">{line.name}</span>
                      <span className="ml-2 font-mono text-xs text-[#4E6B57]">
                        × {line.quantity}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums">
                      ₹{line.lineTotal}
                    </span>
                  </div>
                ))}
                <div className="border-t border-[#E4ECE1] pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#4E6B57]">
                    <span>Delivery</span>
                    <span className="font-mono tabular-nums">
                      {receipt.deliveryFee === 0
                        ? "Free"
                        : `₹${receipt.deliveryFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#14331F]">
                    <span>Total Paid / Due</span>
                    <span className="font-mono tabular-nums">
                      ₹{receipt.total}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="w-full rounded-lg bg-[#1B6B3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="font-display text-lg text-[#14331F]">
                Your bag is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#4E6B57]">
                Select fresh vegetables, orchard fruits, or pantry staples from
                our Karnataka farm collective.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="divide-y divide-[#E4ECE1]">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#14331F]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E6B57]">
                        <span className="font-mono tabular-nums">
                          ₹{product.price}
                        </span>{" "}
                        · {product.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center rounded-md border border-[#DCE6D9] bg-white">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name}`}
                          onClick={() => onUpdateQty(product.id, -1)}
                          className="flex h-8 w-8 items-center justify-center text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name}`}
                          onClick={() => onUpdateQty(product.id, 1)}
                          className="flex h-8 w-8 items-center justify-center text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => onRemoveItem(product.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#687C6B] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#DCE6D9] bg-white p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#4E6B57]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#4E6B57]">
                  <span>Farm Delivery (Free ₹299+)</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E4ECE1] pt-2 font-semibold text-[#14331F]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">₹{total}</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4E6B57]">
                  Delivery Verification
                </h3>

                <div>
                  <label className="block text-xs font-medium text-[#344E3D]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Rao"
                    className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#344E3D]">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98450 12345"
                      className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#344E3D]">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="560001"
                      className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#344E3D]">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Indiranagar 12th Main, Bengaluru"
                    className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#344E3D]">
                    Payment Option
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#DCE6D9] bg-white px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                  >
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="UPI on Delivery">UPI on Delivery</option>
                  </select>
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#1B6B3A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14532D] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Placing Order..." : `Confirm Order · ₹${total}`}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
