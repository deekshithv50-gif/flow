import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Pause, Play, Plus } from "lucide-react";
import { OrderReceipt, Product, Vendor } from "../types/freshmart";
import { ProductVisual } from "./ProductVisual";

interface DashboardViewProps {
  products: Product[];
  vendors: Vendor[];
  orders: OrderReceipt[];
  onSelectProduct: (product: Product) => void;
  onAdjustStock: (productId: number, delta: number) => Promise<void>;
  onOpenAddProduct: () => void;
}

export function DashboardView({
  products,
  vendors,
  orders,
  onSelectProduct,
  onAdjustStock,
  onOpenAddProduct,
}: DashboardViewProps) {
  const [streamPaused, setStreamPaused] = useState(false);
  const [categoryFocus, setCategoryFocus] = useState<string>("All");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [stockError, setStockError] = useState<string | null>(null);

  const totalUnits = useMemo(
    () => products.reduce((sum, p) => sum + p.stock, 0),
    [products]
  );

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const categoryStats = useMemo(() => {
    const map = new Map<string, { count: number; stock: number }>();
    for (const p of products) {
      const curr = map.get(p.category) ?? { count: 0, stock: 0 };
      map.set(p.category, {
        count: curr.count + 1,
        stock: curr.stock + p.stock,
      });
    }
    const maxStock = Math.max(
      1,
      ...Array.from(map.values()).map((v) => v.stock)
    );
    return Array.from(map.entries()).map(([category, info]) => ({
      category,
      count: info.count,
      stock: info.stock,
      ratio: info.stock / maxStock,
    }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (categoryFocus === "All") return products;
    return products.filter((p) => p.category === categoryFocus);
  }, [products, categoryFocus]);

  const marqueeProducts = useMemo(
    () => (products.length > 0 ? [...products, ...products] : []),
    [products]
  );

  const handleStockStep = async (productId: number, delta: number) => {
    setStockError(null);
    setBusyId(productId);
    try {
      await onAdjustStock(productId, delta);
    } catch (err) {
      setStockError(
        err instanceof Error ? err.message : "Could not adjust stock"
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 space-y-10">
      <div className="flex flex-col gap-4 border-b border-[#DCE6D9] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#4E6B57]">
            Operations & Live Inventory
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14331F] md:text-4xl">
            FreshMart Harvest Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#476350]">
            Real-time stock velocity, active morning dispatches, and interactive
            catalog inventory controls across all Karnataka farms.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStreamPaused((p) => !p)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DCE6D9] bg-white px-4 py-2 text-xs font-medium text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer whitespace-nowrap shrink-0"
          >
            {streamPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-[#1B6B3A]" />
                <span>Resume Ticker</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-[#1B6B3A]" />
                <span>Pause Ticker</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#14532D] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add SKU</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#DCE6D9] bg-white p-5 lg:grid-cols-4 lg:divide-x lg:divide-[#E8EFE5]">
        <div className="px-3">
          <p className="text-xs text-[#4E6B57]">Active SKUs</p>
          <motion.p
            key={products.length}
            initial={{ opacity: 0.5, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#14331F]"
          >
            {products.length}
          </motion.p>
          <p className="mt-0.5 text-xs text-[#5A7261]">Fresh catalog items</p>
        </div>

        <div className="px-3">
          <p className="text-xs text-[#4E6B57]">Total Stock Units</p>
          <motion.p
            key={totalUnits}
            initial={{ opacity: 0.5, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#14331F]"
          >
            {totalUnits}
          </motion.p>
          <p className="mt-0.5 text-xs text-[#5A7261]">Packs ready to ship</p>
        </div>

        <div className="px-3">
          <p className="text-xs text-[#4E6B57]">Morning Revenue</p>
          <motion.p
            key={totalRevenue}
            initial={{ opacity: 0.5, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#1B6B3A]"
          >
            ₹{totalRevenue}
          </motion.p>
          <p className="mt-0.5 text-xs text-[#5A7261]">
            Across {orders.length} orders
          </p>
        </div>

        <div className="px-3">
          <p className="text-xs text-[#4E6B57]">Partner Farms</p>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#14331F]">
            {vendors.length}
          </p>
          <p className="mt-0.5 text-xs text-[#5A7261]">Karnataka growers</p>
        </div>
      </div>

      {/* Moving Harvest Showcase Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#14331F]">
            Live Moving Produce Stream
          </h2>
          <span className="text-xs text-[#4E6B57]">
            Hover or click any crate to inspect stock
          </span>
        </div>

        <div
          className="relative overflow-hidden rounded-2xl border border-[#DCE6D9] bg-[#EEF4EC] py-5"
          onMouseEnter={() => setStreamPaused(true)}
          onMouseLeave={() => setStreamPaused(false)}
        >
          <motion.div
            className="flex w-max gap-5 px-5"
            animate={
              streamPaused || marqueeProducts.length === 0
                ? undefined
                : { x: ["0%", "-50%"] }
            }
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 28,
                ease: "linear",
              },
            }}
          >
            {marqueeProducts.map((product, idx) => (
              <button
                key={`${product.id}-${idx}`}
                type="button"
                onClick={() => onSelectProduct(product)}
                className="flex w-64 shrink-0 items-center gap-3.5 rounded-xl border border-[#DCE6D9] bg-white p-3 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F2F6EE]">
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    name={product.name}
                    category={product.category}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold text-[#14331F]">
                    {product.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#5A7261]">
                    {product.sku}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold tabular-nums text-[#1B6B3A]">
                      ₹{product.price}
                    </span>
                    <span className="font-mono tabular-nums text-[#4E6B57]">
                      {product.stock} left
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Category Velocity + Inventory Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-[#DCE6D9] bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EFE5] px-5 py-4">
            <h2 className="font-display text-xl font-semibold text-[#14331F]">
              Live Inventory Controls
            </h2>
            <div className="flex items-center gap-1.5">
              {["All", ...categoryStats.map((c) => c.category)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFocus(cat)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    categoryFocus === cat
                      ? "bg-[#14331F] text-white"
                      : "bg-[#EEF4EC] text-[#344E3D] hover:bg-[#E1ECE0]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {stockError && (
            <div className="border-b border-red-200 bg-red-50 px-5 py-2.5 text-xs text-red-700">
              {stockError}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8EFE5] bg-[#F7FAF5] text-xs font-medium text-[#4E6B57]">
                  <th className="py-3 px-5">Produce</th>
                  <th className="py-3 px-3">SKU</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-3 text-right">Stock</th>
                  <th className="py-3 px-5 text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EB]">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-[#F9FCF7]"
                  >
                    <td className="py-2.5 px-5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="flex items-center gap-3 text-left cursor-pointer"
                      >
                        <div className="h-10 w-12 shrink-0 overflow-hidden rounded-md bg-[#EEF4EC]">
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            name={product.name}
                            category={product.category}
                          />
                        </div>
                        <div>
                          <p className="font-medium text-[#14331F] hover:text-[#1B6B3A]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#5A7261]">
                            {product.vendorName}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-[#4E6B57]">
                      {product.sku}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#14331F]">
                      ₹{product.price}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      <span
                        className={
                          product.stock > 20
                            ? "text-[#16A34A] font-medium"
                            : product.stock > 0
                              ? "text-[#D97706] font-medium"
                              : "text-[#DC2626] font-medium"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-2.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busyId === product.id || product.stock < 1}
                          onClick={() => handleStockStep(product.id, -1)}
                          aria-label={`Decrease ${product.name} stock`}
                          className="flex h-7 w-7 items-center justify-center rounded border border-[#DCE6D9] bg-white text-[#14331F] hover:bg-[#EEF4EC] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => handleStockStep(product.id, 10)}
                          aria-label={`Restock ${product.name} by 10`}
                          className="inline-flex h-7 items-center gap-0.5 rounded border border-[#DCE6D9] bg-white px-2 font-mono text-xs text-[#1B6B3A] hover:bg-[#EEF4EC] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>10</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Category Stock Bars & Recent Orders */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#DCE6D9] bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-[#14331F]">
              Stock by Category
            </h2>
            <div className="mt-4 space-y-4">
              {categoryStats.map((cat) => (
                <div key={cat.category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#14331F]">
                      {cat.category} ({cat.count})
                    </span>
                    <span className="font-mono tabular-nums text-[#4E6B57]">
                      {cat.stock} packs
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EEF4EC]">
                    <motion.div
                      className="h-full origin-left rounded-full bg-[#1B6B3A]"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: cat.ratio }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE6D9] bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-[#14331F]">
              Recent Dispatches
            </h2>
            <div className="mt-4 divide-y divide-[#EDF3EB]">
              <AnimatePresence initial={false}>
                {orders.slice(0, 4).map((order) => (
                  <motion.div
                    key={order.orderId}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-medium text-[#14331F]">
                        {order.orderId}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#1B6B3A]">
                        ₹{order.total}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#476350]">
                      {order.customer.name} · {order.items.length} item(s)
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5A7261]">
                      {order.status}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
