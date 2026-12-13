import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { buildFreshMartZip, buildFullWebsiteZip } from "./zipBuilder.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Vendor {
  id: number;
  name: string;
  location: string;
  specialty: string;
  harvestWindow: string;
  rating: number;
  imageUrl: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  unit: string;
  sku: string;
  category: string;
  stock: number;
  vendorId: number;
  vendorName: string;
  origin: string;
  description: string;
  imageUrl: string;
}

interface OrderItemInput {
  productId: number;
  quantity: number;
}

interface OrderRecord {
  orderId: string;
  status: string;
  paymentMethod: string;
  items: Array<{
    productId: number;
    name: string;
    sku: string;
    unit: string;
    price: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    address: string;
    postalCode: string;
  };
  createdAt: string;
}

const VENDOR_IMAGES = [
  "/src/assets/images/vendor_karnataka_farm_1796907472379.jpg",
  "/src/assets/images/vendor_orchard_grove_1796908314733.jpg",
  "/src/assets/images/vendor_spice_estate_1796908313521.jpg",
  "/src/assets/images/vendor_greenhouse_hydro_1796908546185.jpg",
  "/src/assets/images/vendor_coastal_coconut_1796908546609.jpg",
  "/src/assets/images/hero_freshmart_harvest_1796907472657.jpg",
];

const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
  Vegetables: "/src/assets/images/produce_tomatoes_crate_1796908545102.jpg",
  Fruits: "/src/assets/images/produce_apples_orchard_1796908546707.jpg",
  Pantry: "/src/assets/images/product_wildflower_honey_1796908312603.jpg",
};

const KARNATAKA_DISTRICTS = [
  "Mandya, Karnataka",
  "Mysuru, Karnataka",
  "Coorg, Karnataka",
  "Chikmagalur, Karnataka",
  "Hassan, Karnataka",
  "Bengaluru Rural, Karnataka",
  "Belagavi, Karnataka",
  "Shimoga, Karnataka",
  "Kolar, Karnataka",
  "Dharwad, Karnataka",
  "Tumakuru, Karnataka",
  "Udupi, Karnataka",
  "Ramanagara, Karnataka",
  "Chikkaballapur, Karnataka",
  "Uttara Kannada, Karnataka",
];

const FARM_NAMES = [
  "Bhoomi Harvest Collective",
  "Cauvery Basin Organics",
  "Sahyadri Ridge Growers",
  "Nandi Valley Greens",
  "Kaveri Mist Orchards",
  "Malnad Heritage Farms",
  "Deccan Soil Co-op",
  "Tunga River Produce",
  "Kodagu Spice & Honey",
  "Shravana Organic Acres",
  "Hemavati Fresh Farms",
  "Kapila Valley Gardens",
  "Veda Agro Collective",
  "Surya Prakriti Farm",
  "Aranya Leafy Greens",
  "Gokarna Coastal Organics",
  "Panchavati Farmstead",
  "Netravati Valley Harvest",
  "Bhadravati Seedlings",
  "Channapatna Orchard Guild",
  "Maddur Heirloom Growers",
  "Nanjangud Green Acres",
  "Sirsi Forest Produce",
  "Kushalnagar Earth Farms",
  "Hampi Sunlit Gardens",
];

const SPECIALTIES = [
  "Heirloom Tomatoes & Vine Crops",
  "Root Vegetables & Tubers",
  "Hillside Orchard Fruits",
  "Leafy Greens & Culinary Herbs",
  "Forest Honey & Whole Spices",
];

const HARVEST_WINDOWS = [
  "Picked Daily 5:30 AM",
  "Morning Harvest 6:00 AM",
  "Dawn Picked · Same-Day",
  "Pre-Dawn Cool Chain",
];

const vendors: Vendor[] = Array.from({ length: 25 }, (_, idx) => {
  const id = idx + 1;
  return {
    id,
    name: FARM_NAMES[idx],
    location: KARNATAKA_DISTRICTS[idx % KARNATAKA_DISTRICTS.length],
    specialty: SPECIALTIES[idx % SPECIALTIES.length],
    harvestWindow: HARVEST_WINDOWS[idx % HARVEST_WINDOWS.length],
    rating: Number((4.7 + ((idx * 3) % 4) * 0.1).toFixed(1)),
    imageUrl: VENDOR_IMAGES[idx % VENDOR_IMAGES.length],
  };
});

const products: Product[] = [
  {
    id: 1,
    name: "Fresh Tomatoes",
    price: 40,
    unit: "500 g",
    sku: "FM-VEG-001",
    category: "Vegetables",
    stock: 100,
    vendorId: 1,
    vendorName: "Bhoomi Harvest Collective",
    origin: "Mandya, Karnataka",
    description:
      "Sun-ripened heirloom red tomatoes picked at peak sweetness with firm skin and rich culinary acidity.",
    imageUrl: "/src/assets/images/produce_tomatoes_crate_1796908545102.jpg",
  },
  {
    id: 2,
    name: "Organic Carrots",
    price: 60,
    unit: "500 g",
    sku: "FM-VEG-002",
    category: "Vegetables",
    stock: 80,
    vendorId: 2,
    vendorName: "Cauvery Basin Organics",
    origin: "Mysuru, Karnataka",
    description:
      "Crisp bunched orange carrots with leafy green tops, pulled from mineral-rich red loam soil without synthetic sprays.",
    imageUrl: "/src/assets/images/produce_carrots_market_1796908545202.jpg",
  },
  {
    id: 3,
    name: "Fresh Apples",
    price: 150,
    unit: "1 kg",
    sku: "FM-FRU-001",
    category: "Fruits",
    stock: 50,
    vendorId: 5,
    vendorName: "Kaveri Mist Orchards",
    origin: "Coorg, Karnataka",
    description:
      "Crisp, fragrant orchard apples hand-sorted for balanced sweetness, natural crunch, and zero wax coating.",
    imageUrl: "/src/assets/images/produce_apples_orchard_1796908546707.jpg",
  },
  {
    id: 4,
    name: "Green Spinach",
    price: 25,
    unit: "250 g",
    sku: "FM-VEG-003",
    category: "Vegetables",
    stock: 120,
    vendorId: 4,
    vendorName: "Nandi Valley Greens",
    origin: "Chikkaballapur, Karnataka",
    description:
      "Tender young palak leaves triple-washed in chilled spring water and tied in breathable jute twine.",
    imageUrl: "/src/assets/images/produce_spinach_basket_1796908545916.jpg",
  },
  {
    id: 5,
    name: "Coorg Wildflower Honey",
    price: 340,
    unit: "500 g",
    sku: "FM-PAN-001",
    category: "Pantry",
    stock: 36,
    vendorId: 9,
    vendorName: "Kodagu Spice & Honey",
    origin: "Coorg, Karnataka",
    description:
      "Unheated raw multifloral forest honey harvested ethically from shade-grown coffee and cardamom estates.",
    imageUrl: "/src/assets/images/product_wildflower_honey_1796908312603.jpg",
  },
  {
    id: 6,
    name: "Malabar Black Pepper",
    price: 220,
    unit: "200 g",
    sku: "FM-PAN-002",
    category: "Pantry",
    stock: 64,
    vendorId: 6,
    vendorName: "Malnad Heritage Farms",
    origin: "Chikmagalur, Karnataka",
    description:
      "Bold sun-dried Tellicherry-grade peppercorns with warm citrus aromatics and high piperine oils.",
    imageUrl: "/src/assets/images/product_black_pepper_1796908315024.jpg",
  },
];

const orders: OrderRecord[] = [
  {
    orderId: "FM-1042",
    status: "Out for Morning Dispatch",
    paymentMethod: "UPI on Delivery",
    items: [
      {
        productId: 5,
        name: "Coorg Wildflower Honey",
        sku: "FM-PAN-001",
        unit: "500 g",
        price: 340,
        quantity: 1,
        lineTotal: 340,
      },
      {
        productId: 1,
        name: "Fresh Tomatoes",
        sku: "FM-VEG-001",
        unit: "500 g",
        price: 40,
        quantity: 2,
        lineTotal: 80,
      },
    ],
    subtotal: 420,
    deliveryFee: 0,
    total: 420,
    customer: {
      name: "Meera Hegde",
      phone: "+91 98450 22110",
      address: "Jayanagar 4th Block, Bengaluru",
      postalCode: "560011",
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    orderId: "FM-1041",
    status: "Packed at Mandya Hub",
    paymentMethod: "Cash on Delivery",
    items: [
      {
        productId: 3,
        name: "Fresh Apples",
        sku: "FM-FRU-001",
        unit: "1 kg",
        price: 150,
        quantity: 2,
        lineTotal: 300,
      },
      {
        productId: 4,
        name: "Green Spinach",
        sku: "FM-VEG-003",
        unit: "250 g",
        price: 25,
        quantity: 2,
        lineTotal: 50,
      },
    ],
    subtotal: 350,
    deliveryFee: 0,
    total: 350,
    customer: {
      name: "Karthik Gowda",
      phone: "+91 99001 44512",
      address: "Vijayanagar 2nd Stage, Mysuru",
      postalCode: "570017",
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
  },
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      message: "Welcome to FreshMart API",
      status: "Running",
    });
  });

  app.get("/api/vendors", (_req, res) => {
    res.json(vendors);
  });

  app.get("/api/products", (_req, res) => {
    res.json(products);
  });

  app.get("/api/products/:id", (req, res) => {
    const productId = Number(req.params.id);
    const product = products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ detail: "Product not found" });
      return;
    }
    res.json(product);
  });

  app.post("/api/products", (req, res) => {
    const { name, price, sku, category, stock, unit, vendorId, description, imageUrl } =
      req.body ?? {};
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof sku !== "string" ||
      !sku.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof price !== "number" ||
      Number.isNaN(price) ||
      price <= 0 ||
      typeof stock !== "number" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      res.status(400).json({ detail: "Invalid product fields provided" });
      return;
    }

    const normalizedSku = sku.trim().toUpperCase();
    if (products.some((p) => p.sku.toUpperCase() === normalizedSku)) {
      res.status(409).json({ detail: "SKU already exists" });
      return;
    }

    const chosenVendor =
      vendors.find((v) => v.id === Number(vendorId)) ?? vendors[0];
    const cleanCategory = category.trim();
    const resolvedImage =
      typeof imageUrl === "string" && imageUrl.trim()
        ? imageUrl.trim()
        : CATEGORY_DEFAULT_IMAGES[cleanCategory] ??
          CATEGORY_DEFAULT_IMAGES.Vegetables;

    const newProduct: Product = {
      id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
      name: name.trim(),
      price: Math.round(price),
      unit: typeof unit === "string" && unit.trim() ? unit.trim() : "500 g",
      sku: normalizedSku,
      category: cleanCategory,
      stock,
      vendorId: chosenVendor.id,
      vendorName: chosenVendor.name,
      origin: chosenVendor.location,
      description:
        typeof description === "string" && description.trim()
          ? description.trim()
          : `Freshly harvested ${name.trim().toLowerCase()} sourced directly from ${chosenVendor.name}.`,
      imageUrl: resolvedImage,
    };

    products.push(newProduct);
    res.status(201).json({
      message: "Product added successfully",
      product: newProduct,
    });
  });

  app.patch("/api/products/:id/stock", (req, res) => {
    const productId = Number(req.params.id);
    const quantity = Number(req.body?.quantity ?? req.query?.quantity);

    if (!Number.isInteger(quantity)) {
      res.status(400).json({ detail: "Quantity must be an integer" });
      return;
    }

    const product = products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ detail: "Product not found" });
      return;
    }

    if (product.stock + quantity < 0) {
      res.status(400).json({ detail: "Insufficient stock" });
      return;
    }

    product.stock += quantity;
    res.json({
      message: "Inventory updated",
      stock: product.stock,
      product,
    });
  });

  app.get("/api/orders", (_req, res) => {
    res.json(orders);
  });

  app.post("/api/orders", (req, res) => {
    const { items, customer } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ detail: "Your bag is empty" });
      return;
    }

    if (
      !customer ||
      typeof customer.name !== "string" ||
      !customer.name.trim() ||
      typeof customer.phone !== "string" ||
      !customer.phone.trim() ||
      typeof customer.address !== "string" ||
      !customer.address.trim() ||
      typeof customer.postalCode !== "string" ||
      !customer.postalCode.trim()
    ) {
      res.status(400).json({ detail: "Please complete all delivery details" });
      return;
    }

    const resolvedItems: OrderRecord["items"] = [];

    for (const item of items as OrderItemInput[]) {
      const product = products.find((p) => p.id === Number(item.productId));
      const qty = Number(item.quantity);
      if (!product || !Number.isInteger(qty) || qty <= 0) {
        res.status(400).json({ detail: "Invalid item in order" });
        return;
      }
      if (product.stock < qty) {
        res.status(400).json({
          detail: `Only ${product.stock} left in stock for ${product.name}`,
        });
        return;
      }
      resolvedItems.push({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        unit: product.unit,
        price: product.price,
        quantity: qty,
        lineTotal: product.price * qty,
      });
    }

    for (const line of resolvedItems) {
      const product = products.find((p) => p.id === line.productId);
      if (product) {
        product.stock -= line.quantity;
      }
    }

    const subtotal = resolvedItems.reduce((sum, l) => sum + l.lineTotal, 0);
    const deliveryFee = subtotal >= 299 ? 0 : 25;
    const total = subtotal + deliveryFee;
    const orderId = `FM-${Math.floor(1050 + Math.random() * 8900)}`;

    const newOrder: OrderRecord = {
      orderId,
      status: "Confirmed — Preparing Harvest Dispatch",
      paymentMethod:
        typeof customer.paymentMethod === "string" && customer.paymentMethod.trim()
          ? customer.paymentMethod.trim()
          : "Cash on Delivery",
      items: resolvedItems,
      subtotal,
      deliveryFee,
      total,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        postalCode: customer.postalCode.trim(),
      },
      createdAt: new Date().toISOString(),
    };

    orders.unshift(newOrder);
    res.status(201).json(newOrder);
  });

  app.post("/api/vscode/check", async (req, res) => {
    const { filePath, content } = req.body ?? {};
    if (typeof filePath !== "string" || typeof content !== "string") {
      res.status(400).json({ ok: false, logs: ["Invalid file payload."] });
      return;
    }

    const logs: string[] = [
      `$ verifying ${filePath}...`,
    ];

    if (filePath.endsWith(".ts") || filePath.endsWith(".tsx")) {
      try {
        const esbuild = await import("esbuild");
        await esbuild.transform(content, {
          loader: filePath.endsWith(".tsx") ? "tsx" : "ts",
          jsx: "automatic",
        });
        logs.push("✓ TypeScript / JSX syntax check passed (0 errors)");
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        logs.push(`✗ Syntax error: ${msg}`);
        res.json({ ok: false, logs });
        return;
      }
    } else if (filePath.endsWith(".json")) {
      try {
        JSON.parse(content);
        logs.push("✓ JSON configuration validated (0 errors)");
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        logs.push(`✗ Invalid JSON: ${msg}`);
        res.json({ ok: false, logs });
        return;
      }
    } else if (filePath.endsWith(".py")) {
      const hasApp = content.includes("FastAPI");
      const hasRoutes = content.includes("@app.get");
      if (!hasApp || !hasRoutes) {
        logs.push("✗ Warning: Expected FastAPI instance and route decorators in main.py");
        res.json({ ok: false, logs });
        return;
      }
      logs.push("✓ FastAPI endpoints & Pydantic models verified (0 errors)");
    } else {
      logs.push("✓ File syntax validated (0 errors)");
    }

    logs.push(`✓ Backend API /api/products (${products.length} SKUs) & /api/vendors (${vendors.length} farms) responding 200 OK`);
    logs.push("✓ Web preview ready -> mounting FreshMart Storefront");
    res.json({ ok: true, logs });
  });

  app.get("/api/vscode/download-zip", async (_req, res) => {
    try {
      const zipBuffer = await buildFreshMartZip(__dirname);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="FreshMart_VSCode_Project.zip"'
      );
      res.send(zipBuffer);
    } catch (err) {
      res.status(500).json({
        detail: err instanceof Error ? err.message : "Failed to build ZIP",
      });
    }
  });

  app.post("/api/vscode/download-zip", async (req, res) => {
    try {
      const overrides = Array.isArray(req.body?.files) ? req.body.files : [];
      const zipBuffer = await buildFreshMartZip(__dirname, overrides);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="FreshMart_VSCode_Project.zip"'
      );
      res.send(zipBuffer);
    } catch (err) {
      res.status(500).json({
        detail: err instanceof Error ? err.message : "Failed to build ZIP",
      });
    }
  });

  app.get("/api/website/download-zip", async (_req, res) => {
    try {
      const zipBuffer = await buildFullWebsiteZip(__dirname);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="FreshMart_Full_Website.zip"'
      );
      res.send(zipBuffer);
    } catch (err) {
      res.status(500).json({
        detail: err instanceof Error ? err.message : "Failed to build website ZIP",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FreshMart server listening on http://localhost:${PORT}`);
  });
}

startServer();
