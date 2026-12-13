import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { User, onAuthStateChanged } from "firebase/auth";
import { Plus, Search } from "lucide-react";
import { AddProductModal } from "./components/AddProductModal";
import { AuthModal } from "./components/AuthModal";
import { CartDrawer } from "./components/CartDrawer";
import { DashboardView } from "./components/DashboardView";
import { LabelStudio } from "./components/LabelStudio";
import { ActiveTab, Navbar } from "./components/Navbar";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { ProductVisual } from "./components/ProductVisual";
import { VsCodeWorkspace } from "./components/VsCodeWorkspace";
import {
  auth,
  saveUserOrderToFirestore,
  syncUserProfile,
} from "./lib/firebase";
import { CartItem, OrderReceipt, Product, Vendor } from "./types/freshmart";

const HERO_IMAGE =
  "/src/assets/images/hero_freshmart_harvest_1796907472657.jpg";
const FARM_STORY_IMAGE =
  "/src/assets/images/vendor_karnataka_farm_1796907472379.jpg";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("marketplace");
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [orders, setOrders] = useState<OrderReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [vendorSearch, setVendorSearch] = useState<string>("");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [studioProduct, setStudioProduct] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [heroImgError, setHeroImgError] = useState(false);
  const [farmImgError, setFarmImgError] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (user && user.emailVerified) {
        syncUserProfile(user).catch((err) =>
          console.error("Profile sync failed:", err)
        );
      }
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [productsRes, vendorsRes, ordersRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/vendors"),
        fetch("/api/orders"),
      ]);
      if (!productsRes.ok || !vendorsRes.ok || !ordersRes.ok) {
        throw new Error("Could not connect to FreshMart server");
      }
      const [productsData, vendorsData, ordersData] = await Promise.all([
        productsRes.json(),
        vendorsRes.json(),
        ordersRes.json(),
      ]);
      setProducts(productsData as Product[]);
      setVendors(vendorsData as Vendor[]);
      setOrders(ordersData as OrderReceipt[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load marketplace data"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const p of products) {
      set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        categoryFilter === "All" || p.category === categoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.vendorName.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, categoryFilter, searchQuery]);

  const filteredVendors = useMemo(() => {
    const q = vendorSearch.trim().toLowerCase();
    if (!q) return vendors;
    return vendors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.specialty.toLowerCase().includes(q)
    );
  }, [vendors, vendorSearch]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
    showToast(`Added ${product.name} to bag`);
  };

  const handleUpdateCartQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return {
            ...item,
            quantity: Math.min(item.product.stock, next),
          };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleAdjustStock = async (productId: number, delta: number) => {
    const response = await fetch(`/api/products/${productId}/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: delta }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Could not update stock");
    }
    const updatedProduct = data.product as Product;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? updatedProduct : p))
    );
    setSelectedProduct((prev) =>
      prev && prev.id === productId ? updatedProduct : prev
    );
    showToast(`Stock updated for ${updatedProduct.name}`);
  };

  const handleProductCreated = (newProduct: Product) => {
    setProducts((prev) => [...prev, newProduct]);
    showToast(`Added ${newProduct.name} (${newProduct.sku})`);
  };

  const handleOrderComplete = (receipt: OrderReceipt) => {
    setCart([]);
    loadData();
    if (authUser && authUser.emailVerified) {
      const summary = receipt.items
        .map((i) => `${i.name} x${i.quantity}`)
        .join(", ");
      saveUserOrderToFirestore(authUser, {
        orderId: receipt.orderId,
        status: receipt.status,
        paymentMethod: receipt.paymentMethod,
        total: receipt.total,
        itemCount: receipt.items.reduce((s, i) => s + i.quantity, 0),
        summary,
      }).catch((err) => console.error("Order sync failed:", err));
    }
    showToast(`Order ${receipt.orderId} confirmed`);
  };

  const handleOpenInStudio = (product: Product) => {
    setStudioProduct(product);
    setActiveTab("studio");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FBFDF9] text-[#14331F]">
        <Navbar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          cartCount={cartCount}
          onOpenCart={() => setIsCartOpen(true)}
          user={authUser}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast"
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18 }}
              className="fixed bottom-5 right-5 z-40 rounded-lg border border-[#C6DEC9] bg-[#14331F] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeTab === "marketplace" && (
              <motion.div
                key="tab-marketplace"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <section className="mx-auto max-w-[1200px] px-6 pt-8 pb-10">
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:pr-6">
                      <p className="text-xs font-medium tracking-wider uppercase text-[#4E6B57]">
                        Fresh · Organic · Karnataka Farm Direct
                      </p>
                      <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] text-[#14331F] sm:text-5xl text-balance">
                        Freshness Delivered to Your Doorstep.
                      </h1>
                      <p className="mt-5 max-w-lg text-base leading-relaxed text-[#476350]">
                        Discover morning-picked vegetables, orchard fruits, and
                        raw pantry staples sourced directly from 25 verified
                        Indian growers with transparent INR pricing.
                      </p>
                      <div className="mt-7 flex flex-wrap items-center gap-4">
                        <a
                          href="#catalog"
                          className="inline-flex items-center justify-center rounded-lg bg-[#1B6B3A] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0"
                        >
                          Explore Catalog
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveTab("dashboard")}
                          className="inline-flex items-center justify-center rounded-lg border border-[#DCE6D9] bg-white px-5 py-3 text-sm font-medium text-[#14331F] transition-colors hover:bg-[#EEF4EC] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Open Live Dashboard
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#DCE6D9] bg-[#EEF4EC]">
                      {!heroImgError ? (
                        <img
                          src={HERO_IMAGE}
                          alt="Wooden crate of fresh organic Indian tomatoes, carrots, apples, and spinach"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgError(true)}
                          className="h-72 w-full object-cover lg:h-full"
                        />
                      ) : (
                        <div className="flex h-72 lg:h-full items-center justify-center p-8 text-center">
                          <p className="font-display text-xl text-[#14331F]">
                            FreshMart Morning Harvest Crate
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-10 grid grid-cols-2 gap-4 border-y border-[#DCE6D9] py-5 lg:grid-cols-4">
                    <div className="px-2">
                      <p className="text-sm font-semibold text-[#14331F]">
                        Harvested at Dawn
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E6B57]">
                        5:30 AM field dispatch
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-sm font-semibold text-[#14331F]">
                        25 Local Vendors
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E6B57]">
                        Verified Karnataka farms
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-sm font-semibold text-[#14331F]">
                        Free Delivery ₹299+
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E6B57]">
                        Zero cold-storage middlemen
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-sm font-semibold text-[#14331F]">
                        Cash or UPI on Arrival
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E6B57]">
                        Transparent INR receipts
                      </p>
                    </div>
                  </div>
                </section>

                <section
                  id="catalog"
                  className="mx-auto max-w-[1200px] px-6 py-8 md:py-12"
                >
                  <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                      <h2 className="font-display text-3xl font-semibold text-[#14331F]">
                        Our Fresh Products
                      </h2>
                      <p className="mt-1.5 text-sm text-[#476350]">
                        Quality produce with live SKU tracking and farm-direct
                        pricing in Indian Rupees.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#687C6B]"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search produce or SKU..."
                          aria-label="Search produce or SKU"
                          className="w-56 rounded-lg border border-[#DCE6D9] bg-white py-2 pr-3 pl-9 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsAddModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6D9] bg-white px-4 py-2 text-sm font-medium text-[#14331F] transition-colors hover:bg-[#EEF4EC] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-4 w-4 text-[#1B6B3A]" />
                        <span>Add Product</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-1.5 border-b border-[#E8EFE5] pb-4">
                    {categories.map((cat) => {
                      const active = categoryFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoryFilter(cat)}
                          className={`relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? "text-white"
                              : "bg-[#EEF4EC] text-[#344E3D] hover:bg-[#E1ECE0]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="catalog-cat-pill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-lg bg-[#14331F]"
                            />
                          )}
                          <span className="relative z-10">{cat}</span>
                        </button>
                      );
                    })}
                  </div>

                  {loading ? (
                    <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="h-80 animate-pulse rounded-2xl border border-[#E4ECE1] bg-[#EEF4EC]"
                        />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
                      <p className="font-semibold">Unable to load catalog</p>
                      <p className="mt-1">{error}</p>
                      <button
                        type="button"
                        onClick={loadData}
                        className="mt-4 rounded-lg bg-[#14331F] px-4 py-2 text-xs font-medium text-white cursor-pointer"
                      >
                        Retry Connection
                      </button>
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="mt-10 rounded-2xl border border-[#DCE6D9] bg-white p-10 text-center">
                      <p className="font-display text-lg text-[#14331F]">
                        No produce matches your filter
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryFilter("All");
                          setSearchQuery("");
                        }}
                        className="mt-3 text-xs font-medium text-[#1B6B3A] underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredProducts.map((product) => (
                        <motion.article
                          layout
                          key={product.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE6D9] bg-white transition-shadow duration-200 hover:shadow-md"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="aspect-[4/3] w-full overflow-hidden bg-[#F2F6EE] text-left cursor-pointer"
                          >
                            <ProductVisual
                              imageUrl={product.imageUrl}
                              name={product.name}
                              category={product.category}
                              className="transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </button>

                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <div className="flex items-center gap-1.5 text-xs text-[#5A7261]">
                                <span>{product.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{product.sku}</span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {product.stock} left
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                                className="mt-1.5 block text-left font-display text-xl font-semibold text-[#14331F] hover:text-[#1B6B3A] cursor-pointer"
                              >
                                {product.name}
                              </button>

                              <p className="mt-1 text-xs text-[#4E6B57]">
                                {product.vendorName} · {product.origin}
                              </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-[#EDF3EB] pt-4">
                              <div>
                                <span className="font-mono text-lg font-semibold tabular-nums text-[#14331F]">
                                  ₹{product.price}
                                </span>
                                <span className="ml-1.5 text-xs text-[#5A7261]">
                                  / {product.unit}
                                </span>
                              </div>

                              <button
                                type="button"
                                disabled={product.stock === 0}
                                onClick={() => handleAddToCart(product, 1)}
                                className="rounded-lg bg-[#1B6B3A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#14532D] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {product.stock === 0
                                  ? "Sold Out"
                                  : "Add to Bag"}
                              </button>
                            </div>
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  )}
                </section>

                <section className="border-t border-[#DCE6D9] bg-[#EEF4EC] py-14">
                  <div className="mx-auto max-w-[1200px] px-6">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
                      <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#D4E2D0] bg-white">
                        {!farmImgError ? (
                          <img
                            src={FARM_STORY_IMAGE}
                            alt="Organic farm rows in Karnataka during early morning harvest"
                            referrerPolicy="no-referrer"
                            onError={() => setFarmImgError(true)}
                            className="h-72 w-full object-cover lg:h-full"
                          />
                        ) : (
                          <div className="flex h-72 lg:h-full items-center justify-center p-8 text-center">
                            <p className="font-display text-xl text-[#14331F]">
                              Karnataka Farm Collective
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-6 flex flex-col justify-center lg:pl-6">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#4E6B57]">
                          Regional Grower Network
                        </p>
                        <h2 className="mt-2 font-display text-3xl font-semibold text-[#14331F] text-balance">
                          Direct from 25 Karnataka Organic Farms
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-[#344E3D]">
                          Every crate on FreshMart traces directly back to a
                          named farm collective across Mandya, Mysuru, Coorg,
                          and Chikmagalur. Track live stock movement on the
                          dashboard, restyle crate labels in our vector studio,
                          or run the entire stack locally in VS Code.
                        </p>

                        <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#D4E2D0] py-4">
                          <div>
                            <p className="font-mono text-2xl font-medium tabular-nums text-[#14331F]">
                              {vendors.length || 25}
                            </p>
                            <p className="text-xs text-[#4E6B57]">
                              Verified Farms
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-2xl font-medium tabular-nums text-[#14331F]">
                              4.8
                            </p>
                            <p className="text-xs text-[#4E6B57]">
                              Avg Quality
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-2xl font-medium tabular-nums text-[#14331F]">
                              5:30 AM
                            </p>
                            <p className="text-xs text-[#4E6B57]">
                              Daily Harvest
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("vendors");
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="rounded-lg bg-[#14331F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1B6B3A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Browse All Vendors
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("studio");
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="rounded-lg border border-[#C6D8C2] bg-white px-5 py-2.5 text-sm font-medium text-[#14331F] hover:bg-[#F7FAF5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Open Label Studio
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === "dashboard" && (
              <motion.div
                key="tab-dashboard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <DashboardView
                  products={products}
                  vendors={vendors}
                  orders={orders}
                  onSelectProduct={setSelectedProduct}
                  onAdjustStock={handleAdjustStock}
                  onOpenAddProduct={() => setIsAddModalOpen(true)}
                />
              </motion.div>
            )}

            {activeTab === "vendors" && (
              <motion.section
                key="tab-vendors"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mx-auto max-w-[1200px] px-6 py-10"
              >
                <div className="flex flex-col gap-4 border-b border-[#DCE6D9] pb-6 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#4E6B57]">
                      Partner Collective
                    </p>
                    <h1 className="mt-1 font-display text-3xl font-semibold text-[#14331F] md:text-4xl">
                      Our Local Vendors ({vendors.length})
                    </h1>
                    <p className="mt-2 text-sm text-[#476350]">
                      Verified Indian farms supplying FreshMart daily across
                      Karnataka districts.
                    </p>
                  </div>

                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#687C6B]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={vendorSearch}
                      onChange={(e) => setVendorSearch(e.target.value)}
                      placeholder="Filter by farm or district..."
                      aria-label="Filter vendors"
                      className="w-64 rounded-lg border border-[#DCE6D9] bg-white py-2 pr-3 pl-9 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-8 space-y-10">
                  {!vendorSearch.trim() && (
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#14331F]">
                        Featured Farm Estates
                      </h2>
                      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {vendors.slice(0, 6).map((vendor) => (
                          <div
                            key={vendor.id}
                            className="group overflow-hidden rounded-2xl border border-[#DCE6D9] bg-white transition-shadow hover:shadow-md"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF4EC]">
                              <ProductVisual
                                imageUrl={vendor.imageUrl}
                                name={`${vendor.name} in ${vendor.location}`}
                                category={vendor.specialty}
                                className="transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            </div>
                            <div className="p-5">
                              <div className="flex items-center justify-between text-xs text-[#5A7261]">
                                <span className="font-mono">
                                  FM-VND-{String(vendor.id).padStart(2, "0")}
                                </span>
                                <span className="font-mono tabular-nums text-[#1B6B3A]">
                                  {vendor.rating} / 5.0
                                </span>
                              </div>
                              <h3 className="mt-2 font-display text-xl font-semibold text-[#14331F]">
                                {vendor.name}
                              </h3>
                              <p className="mt-1 text-sm text-[#476350]">
                                {vendor.location}
                              </p>
                              <div className="mt-4 border-t border-[#EDF3EB] pt-3 text-xs text-[#4E6B57]">
                                <p>{vendor.specialty}</p>
                                <p className="mt-1 font-mono text-[11px] text-[#687C6B]">
                                  {vendor.harvestWindow}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="overflow-hidden rounded-2xl border border-[#DCE6D9] bg-white">
                    <div className="border-b border-[#E8EFE5] px-5 py-4">
                      <h2 className="font-display text-xl font-semibold text-[#14331F]">
                        Complete Grower Directory ({filteredVendors.length})
                      </h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#E8EFE5] bg-[#F7FAF5] text-xs font-medium text-[#4E6B57]">
                            <th className="py-3 px-5">Code</th>
                            <th className="py-3 px-4">Farm Name</th>
                            <th className="py-3 px-4">District</th>
                            <th className="py-3 px-4">Primary Crop</th>
                            <th className="py-3 px-4">Dispatch Window</th>
                            <th className="py-3 px-5 text-right">Rating</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EDF3EB]">
                          {filteredVendors.map((vendor) => (
                            <tr
                              key={vendor.id}
                              className="transition-colors hover:bg-[#F9FCF7]"
                            >
                              <td className="py-3 px-5 font-mono text-xs text-[#5A7261]">
                                FM-VND-{String(vendor.id).padStart(2, "0")}
                              </td>
                              <td className="py-3 px-4 font-medium text-[#14331F]">
                                {vendor.name}
                              </td>
                              <td className="py-3 px-4 text-[#476350]">
                                {vendor.location}
                              </td>
                              <td className="py-3 px-4 text-xs text-[#4E6B57]">
                                {vendor.specialty}
                              </td>
                              <td className="py-3 px-4 font-mono text-xs text-[#5A7261]">
                                {vendor.harvestWindow}
                              </td>
                              <td className="py-3 px-5 text-right font-mono text-xs font-semibold tabular-nums text-[#1B6B3A]">
                                {vendor.rating}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {activeTab === "studio" && (
              <motion.div
                key="tab-studio"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <LabelStudio
                  products={products}
                  selectedProduct={studioProduct}
                />
              </motion.div>
            )}

            {activeTab === "vscode" && (
              <motion.div
                key="tab-vscode"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <VsCodeWorkspace
                  user={authUser}
                  onOpenAuth={() => setIsAuthOpen(true)}
                  onOpenMarketplacePreview={() => setActiveTab("marketplace")}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="border-t border-[#DCE6D9] bg-[#14331F] text-[#E8F2EA]">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-display text-2xl font-semibold text-white">
                FreshMart
              </p>
              <p className="mt-1 text-sm text-[#B7D3BE]">
                Growing Local. Delivering Freshness.
              </p>
            </div>

            <div className="text-xs leading-relaxed text-[#B7D3BE] md:text-right space-y-1">
              <p>Customer Care: +91 90000 50000</p>
              <p>All prices displayed in Indian Rupees (₹)</p>
              <p>
                <a
                  href="/api/website/download-zip"
                  download="FreshMart_Full_Website.zip"
                  className="underline hover:text-white"
                >
                  Download Complete Website (.zip)
                </a>
              </p>
            </div>
          </div>
        </footer>

        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onAdjustStock={handleAdjustStock}
          onDesignLabel={handleOpenInStudio}
        />

        <AddProductModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          vendors={vendors}
          onProductCreated={handleProductCreated}
        />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cart}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onOrderComplete={handleOrderComplete}
        />

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          user={authUser}
        />
      </div>
    </MotionConfig>
  );
}
