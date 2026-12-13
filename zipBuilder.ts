import fs from "fs";
import path from "path";
import JSZip from "jszip";

interface CustomFileOverride {
  path: string;
  content: string;
}

const IMAGE_FILES: Array<{ source: string; targetName: string }> = [
  {
    source: "hero_freshmart_harvest_1796907472657.jpg",
    targetName: "hero_harvest.jpg",
  },
  {
    source: "produce_tomatoes_crate_1796908545102.jpg",
    targetName: "tomatoes.jpg",
  },
  {
    source: "produce_carrots_market_1796908545202.jpg",
    targetName: "carrots.jpg",
  },
  {
    source: "produce_apples_orchard_1796908546707.jpg",
    targetName: "apples.jpg",
  },
  {
    source: "produce_spinach_basket_1796908545916.jpg",
    targetName: "spinach.jpg",
  },
  {
    source: "product_wildflower_honey_1796908312603.jpg",
    targetName: "honey.jpg",
  },
  {
    source: "product_black_pepper_1796908315024.jpg",
    targetName: "pepper.jpg",
  },
  {
    source: "vendor_karnataka_farm_1796907472379.jpg",
    targetName: "farm_1.jpg",
  },
  {
    source: "vendor_orchard_grove_1796908314733.jpg",
    targetName: "farm_2.jpg",
  },
  {
    source: "vendor_spice_estate_1796908313521.jpg",
    targetName: "farm_3.jpg",
  },
  {
    source: "vendor_greenhouse_hydro_1796908546185.jpg",
    targetName: "farm_4.jpg",
  },
  {
    source: "vendor_coastal_coconut_1796908546609.jpg",
    targetName: "farm_5.jpg",
  },
];

function buildOfflineFallbackScript(opts: {
  mode: "website" | "vscode";
  launcherFile: string;
}): string {
  const imgPaths =
    opts.mode === "website"
      ? {
          hero: "./src/assets/images/hero_freshmart_harvest_1796907472657.jpg",
          tomatoes: "./src/assets/images/produce_tomatoes_crate_1796908545102.jpg",
          carrots: "./src/assets/images/produce_carrots_market_1796908545202.jpg",
          apples: "./src/assets/images/produce_apples_orchard_1796908546707.jpg",
          spinach: "./src/assets/images/produce_spinach_basket_1796908545916.jpg",
          honey: "./src/assets/images/product_wildflower_honey_1796908312603.jpg",
          pepper: "./src/assets/images/product_black_pepper_1796908315024.jpg",
          farm1: "./src/assets/images/vendor_karnataka_farm_1796907472379.jpg",
          farm2: "./src/assets/images/vendor_orchard_grove_1796908314733.jpg",
          farm3: "./src/assets/images/vendor_spice_estate_1796908313521.jpg",
          farm4: "./src/assets/images/vendor_greenhouse_hydro_1796908546185.jpg",
          farm5: "./src/assets/images/vendor_coastal_coconut_1796908546609.jpg",
          farm6: "./src/assets/images/hero_freshmart_harvest_1796907472657.jpg",
        }
      : {
          hero: "./public/images/hero_harvest.jpg",
          tomatoes: "./public/images/tomatoes.jpg",
          carrots: "./public/images/carrots.jpg",
          apples: "./public/images/apples.jpg",
          spinach: "./public/images/spinach.jpg",
          honey: "./public/images/honey.jpg",
          pepper: "./public/images/pepper.jpg",
          farm1: "./public/images/farm_1.jpg",
          farm2: "./public/images/farm_2.jpg",
          farm3: "./public/images/farm_3.jpg",
          farm4: "./public/images/farm_4.jpg",
          farm5: "./public/images/farm_5.jpg",
          farm6: "./public/images/hero_harvest.jpg",
        };

  const serverUrl =
    opts.mode === "website" ? "http://localhost:3000" : "http://localhost:5173";

  return `<script>
(function () {
  var IMAGES = ${JSON.stringify(imgPaths)};
  var LAUNCHER = ${JSON.stringify(opts.launcherFile)};
  var SERVER_URL = ${JSON.stringify(serverUrl)};
  var fallbackStarted = false;

  var PRODUCTS = [
    { id: 1, name: "Fresh Tomatoes", price: 40, unit: "500 g", sku: "FM-VEG-001", category: "Vegetables", stock: 100, vendor: "Bhoomi Harvest Collective", origin: "Mandya, Karnataka", image: IMAGES.tomatoes, desc: "Sun-ripened heirloom red tomatoes picked at peak sweetness with firm skin." },
    { id: 2, name: "Organic Carrots", price: 60, unit: "500 g", sku: "FM-VEG-002", category: "Vegetables", stock: 80, vendor: "Cauvery Basin Organics", origin: "Mysuru, Karnataka", image: IMAGES.carrots, desc: "Crisp bunched orange carrots with leafy green tops, grown in red loam soil." },
    { id: 3, name: "Fresh Apples", price: 150, unit: "1 kg", sku: "FM-FRU-001", category: "Fruits", stock: 50, vendor: "Kaveri Mist Orchards", origin: "Coorg, Karnataka", image: IMAGES.apples, desc: "Crisp, fragrant orchard apples hand-sorted for balanced sweetness and zero wax." },
    { id: 4, name: "Green Spinach", price: 25, unit: "250 g", sku: "FM-VEG-003", category: "Vegetables", stock: 120, vendor: "Nandi Valley Greens", origin: "Chikkaballapur, Karnataka", image: IMAGES.spinach, desc: "Tender young palak leaves triple-washed in chilled spring water." },
    { id: 5, name: "Coorg Wildflower Honey", price: 340, unit: "500 g", sku: "FM-PAN-001", category: "Pantry", stock: 36, vendor: "Kodagu Spice & Honey", origin: "Coorg, Karnataka", image: IMAGES.honey, desc: "Unheated raw multifloral forest honey harvested ethically from shade-grown estates." },
    { id: 6, name: "Malabar Black Pepper", price: 220, unit: "200 g", sku: "FM-PAN-002", category: "Pantry", stock: 64, vendor: "Malnad Heritage Farms", origin: "Chikmagalur, Karnataka", image: IMAGES.pepper, desc: "Bold sun-dried peppercorns with warm citrus aromatics and high piperine oils." }
  ];

  var DISTRICTS = ["Mandya, Karnataka", "Mysuru, Karnataka", "Coorg, Karnataka", "Chikmagalur, Karnataka", "Hassan, Karnataka", "Bengaluru Rural, Karnataka", "Belagavi, Karnataka", "Shimoga, Karnataka", "Kolar, Karnataka", "Dharwad, Karnataka", "Tumakuru, Karnataka", "Udupi, Karnataka", "Ramanagara, Karnataka", "Chikkaballapur, Karnataka", "Uttara Kannada, Karnataka"];
  var FARM_NAMES = ["Bhoomi Harvest Collective", "Cauvery Basin Organics", "Sahyadri Ridge Growers", "Nandi Valley Greens", "Kaveri Mist Orchards", "Malnad Heritage Farms", "Deccan Soil Co-op", "Tunga River Produce", "Kodagu Spice & Honey", "Shravana Organic Acres", "Hemavati Fresh Farms", "Kapila Valley Gardens", "Veda Agro Collective", "Surya Prakriti Farm", "Aranya Leafy Greens", "Gokarna Coastal Organics", "Panchavati Farmstead", "Netravati Valley Harvest", "Bhadravati Seedlings", "Channapatna Orchard Guild", "Maddur Heirloom Growers", "Nanjangud Green Acres", "Sirsi Forest Produce", "Kushalnagar Earth Farms", "Hampi Sunlit Gardens"];
  var SPECIALTIES = ["Heirloom Tomatoes & Vine Crops", "Root Vegetables & Tubers", "Hillside Orchard Fruits", "Leafy Greens & Culinary Herbs", "Forest Honey & Whole Spices"];
  var FARM_IMGS = [IMAGES.farm1, IMAGES.farm2, IMAGES.farm3, IMAGES.farm4, IMAGES.farm5, IMAGES.farm6];

  var VENDORS = FARM_NAMES.map(function (name, i) {
    return {
      id: i + 1,
      name: name,
      location: DISTRICTS[i % DISTRICTS.length],
      specialty: SPECIALTIES[i % SPECIALTIES.length],
      rating: (4.7 + ((i * 3) % 4) * 0.1).toFixed(1),
      image: FARM_IMGS[i % FARM_IMGS.length]
    };
  });

  var state = {
    tab: "catalog",
    category: "All",
    query: "",
    vendorQuery: "",
    cart: [],
    bagOpen: false,
    orderPlaced: null
  };

  function esc(v) {
    return String(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var style = document.createElement("style");
  style.textContent = [
    "* { box-sizing: border-box; margin: 0; padding: 0; }",
    "body { font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; background: #FBFDF9; color: #14331F; line-height: 1.5; }",
    ".fm-notice { background: #14331F; color: #E8F2EA; font-size: 12px; padding: 9px 20px; text-align: center; }",
    ".fm-notice code { background: #224B30; padding: 2px 6px; border-radius: 4px; font-family: monospace; color: #fff; }",
    ".fm-nav { position: sticky; top: 0; z-index: 20; background: rgba(251,253,249,0.95); backdrop-filter: blur(8px); border-bottom: 1px solid #DCE6D9; }",
    ".fm-nav-inner { max-width: 1200px; margin: 0 auto; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }",
    ".fm-brand { font-family: 'Fraunces', Georgia, serif; font-size: 24px; font-weight: 700; color: #1B6B3A; }",
    ".fm-tabs { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
    ".fm-tab { border: 1px solid transparent; background: transparent; color: #344E3D; padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }",
    ".fm-tab.active { background: #EEF4EC; border-color: #C6DEC9; color: #14331F; }",
    ".fm-bag-btn { background: #1B6B3A; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }",
    ".fm-wrap { max-width: 1200px; margin: 0 auto; padding: 28px 24px 60px; }",
    ".fm-hero { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 28px; align-items: center; background: #EEF4EC; border: 1px solid #DCE6D9; border-radius: 20px; padding: 32px; margin-bottom: 28px; }",
    ".fm-kicker { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #4E6B57; }",
    ".fm-hero h1 { font-family: 'Fraunces', Georgia, serif; font-size: 38px; line-height: 1.12; margin: 10px 0 12px; color: #14331F; }",
    ".fm-hero p { color: #476350; font-size: 15px; margin-bottom: 18px; }",
    ".fm-hero img { width: 100%; height: 280px; object-fit: cover; border-radius: 14px; border: 1px solid #DCE6D9; }",
    ".fm-controls { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }",
    ".fm-filters { display: flex; gap: 8px; flex-wrap: wrap; }",
    ".fm-chip { border: 1px solid #DCE6D9; background: #fff; color: #344E3D; padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }",
    ".fm-chip.active { background: #1B6B3A; color: #fff; border-color: #1B6B3A; }",
    ".fm-input { border: 1px solid #DCE6D9; background: #fff; padding: 8px 14px; border-radius: 8px; font-size: 13px; min-width: 220px; color: #14331F; }",
    ".fm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }",
    ".fm-card { background: #fff; border: 1px solid #DCE6D9; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }",
    ".fm-card img { width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; }",
    ".fm-card-body { padding: 16px; display: flex; flex-direction: column; flex: 1; gap: 6px; }",
    ".fm-meta { font-size: 11px; color: #4E6B57; font-weight: 600; }",
    ".fm-card h3 { font-size: 17px; color: #14331F; }",
    ".fm-desc { font-size: 12.5px; color: #476350; flex: 1; }",
    ".fm-price-row { display: flex; align-items: baseline; justify-content: space-between; margin-top: 6px; }",
    ".fm-price { font-size: 19px; font-weight: 700; color: #14331F; }",
    ".fm-btn { background: #1B6B3A; color: #fff; border: none; border-radius: 8px; padding: 9px 14px; font-size: 13px; font-weight: 600; cursor: pointer; width: 100%; margin-top: 8px; }",
    ".fm-btn:hover { background: #14532D; }",
    ".fm-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }",
    ".fm-kpi { background: #fff; border: 1px solid #DCE6D9; border-radius: 14px; padding: 18px; }",
    ".fm-kpi strong { display: block; font-size: 28px; color: #14331F; margin-top: 4px; }",
    ".fm-marquee-wrap { overflow: hidden; border: 1px solid #DCE6D9; border-radius: 16px; background: #EEF4EC; padding: 14px; margin-bottom: 24px; }",
    ".fm-marquee { display: flex; gap: 16px; width: max-content; animation: fmSlide 26s linear infinite; }",
    ".fm-marquee-item { background: #fff; border: 1px solid #DCE6D9; border-radius: 12px; padding: 10px; width: 210px; flex-shrink: 0; }",
    ".fm-marquee-item img { width: 100%; height: 110px; object-fit: cover; border-radius: 8px; margin-bottom: 6px; }",
    "@keyframes fmSlide { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }",
    ".fm-bar-row { margin-bottom: 12px; }",
    ".fm-bar-track { height: 10px; background: #EEF4EC; border-radius: 999px; overflow: hidden; margin-top: 4px; }",
    ".fm-bar-fill { height: 100%; background: #1B6B3A; border-radius: 999px; }",
    ".fm-table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #DCE6D9; border-radius: 14px; overflow: hidden; margin-top: 24px; font-size: 13px; }",
    ".fm-table th, .fm-table td { padding: 10px 14px; border-bottom: 1px solid #EDF3EB; text-align: left; }",
    ".fm-table th { background: #EEF4EC; color: #14331F; font-weight: 600; }",
    ".fm-drawer-bg { position: fixed; inset: 0; background: rgba(20,51,31,0.45); z-index: 50; display: flex; justify-content: flex-end; }",
    ".fm-drawer { background: #FBFDF9; width: 100%; max-width: 420px; height: 100%; padding: 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }",
    ".fm-footer { background: #14331F; color: #E8F2EA; text-align: center; padding: 28px 24px; font-size: 13px; }",
    "@media (max-width: 780px) { .fm-hero { grid-template-columns: 1fr; } }"
  ].join("\\n");
  document.head.appendChild(style);

  function addToCart(productId) {
    var prod = PRODUCTS.find(function (p) { return p.id === productId; });
    if (!prod) return;
    var existing = state.cart.find(function (c) { return c.id === productId; });
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: prod.id, name: prod.name, price: prod.price, unit: prod.unit, qty: 1 });
    }
    state.orderPlaced = null;
    render();
  }

  function updateQty(productId, delta) {
    state.cart = state.cart
      .map(function (c) { return c.id === productId ? { id: c.id, name: c.name, price: c.price, unit: c.unit, qty: c.qty + delta } : c; })
      .filter(function (c) { return c.qty > 0; });
    render();
  }

  function render() {
    var root = document.getElementById("root");
    if (!root) return;

    var bagCount = state.cart.reduce(function (s, c) { return s + c.qty; }, 0);
    var subtotal = state.cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
    var delivery = subtotal === 0 || subtotal >= 299 ? 0 : 25;
    var total = subtotal + delivery;

    var filteredProducts = PRODUCTS.filter(function (p) {
      var catOk = state.category === "All" || p.category === state.category;
      var q = state.query.trim().toLowerCase();
      var qOk = !q || p.name.toLowerCase().indexOf(q) !== -1 || p.vendor.toLowerCase().indexOf(q) !== -1;
      return catOk && qOk;
    });

    var filteredVendors = VENDORS.filter(function (v) {
      var q = state.vendorQuery.trim().toLowerCase();
      return !q || v.name.toLowerCase().indexOf(q) !== -1 || v.location.toLowerCase().indexOf(q) !== -1;
    });

    var mainHtml = "";

    if (state.tab === "catalog") {
      mainHtml =
        '<div class="fm-hero">' +
          '<div>' +
            '<span class="fm-kicker">Fresh &bull; Organic &bull; Karnataka Direct</span>' +
            '<h1>Harvested at Dawn, Delivered Today.</h1>' +
            '<p>Shop farm-direct vegetables, orchard fruits, and pantry staples across 25 Karnataka organic collectives in Indian Rupees.</p>' +
          '</div>' +
          '<img src="' + esc(IMAGES.hero) + '" alt="FreshMart Morning Harvest">' +
        '</div>' +
        '<div class="fm-controls">' +
          '<div class="fm-filters">' +
            ["All", "Vegetables", "Fruits", "Pantry"].map(function (cat) {
              return '<button type="button" class="fm-chip ' + (state.category === cat ? "active" : "") + '" data-cat="' + esc(cat) + '">' + esc(cat) + '</button>';
            }).join("") +
          '</div>' +
          '<input class="fm-input" id="fm-search" placeholder="Search produce or farm..." value="' + esc(state.query) + '">' +
        '</div>' +
        '<div class="fm-grid">' +
          filteredProducts.map(function (p) {
            return '<div class="fm-card">' +
              '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' +
              '<div class="fm-card-body">' +
                '<div class="fm-meta">' + esc(p.category) + ' &middot; ' + esc(p.sku) + '</div>' +
                '<h3>' + esc(p.name) + '</h3>' +
                '<div class="fm-desc">' + esc(p.desc) + '</div>' +
                '<div class="fm-meta">' + esc(p.vendor) + ' &middot; ' + esc(p.origin) + '</div>' +
                '<div class="fm-price-row">' +
                  '<span class="fm-price">&#8377;' + p.price + ' <small style="font-weight:400;color:#4E6B57;font-size:12px">/ ' + esc(p.unit) + '</small></span>' +
                  '<span class="fm-meta">Stock: ' + p.stock + '</span>' +
                '</div>' +
                '<button type="button" class="fm-btn" data-add="' + p.id + '">Add to Bag</button>' +
              '</div>' +
            '</div>';
          }).join("") +
        '</div>';
    } else if (state.tab === "dashboard") {
      var totalStock = PRODUCTS.reduce(function (s, p) { return s + p.stock; }, 0);
      var totalVal = PRODUCTS.reduce(function (s, p) { return s + p.stock * p.price; }, 0);
      var vegStock = PRODUCTS.filter(function (p) { return p.category === "Vegetables"; }).reduce(function (s, p) { return s + p.stock; }, 0);
      var fruStock = PRODUCTS.filter(function (p) { return p.category === "Fruits"; }).reduce(function (s, p) { return s + p.stock; }, 0);
      var panStock = PRODUCTS.filter(function (p) { return p.category === "Pantry"; }).reduce(function (s, p) { return s + p.stock; }, 0);
      var marqueeItems = PRODUCTS.concat(PRODUCTS);

      mainHtml =
        '<h2 style="font-family:Fraunces,Georgia,serif;font-size:30px;margin-bottom:16px">Live Harvest &amp; Inventory Dashboard</h2>' +
        '<div class="fm-kpis">' +
          '<div class="fm-kpi"><span class="fm-meta">Catalog SKUs</span><strong>' + PRODUCTS.length + '</strong></div>' +
          '<div class="fm-kpi"><span class="fm-meta">Total Units Ready</span><strong>' + totalStock + '</strong></div>' +
          '<div class="fm-kpi"><span class="fm-meta">Inventory Value</span><strong>&#8377;' + totalVal.toLocaleString("en-IN") + '</strong></div>' +
          '<div class="fm-kpi"><span class="fm-meta">Karnataka Farms</span><strong>' + VENDORS.length + '</strong></div>' +
        '</div>' +
        '<div class="fm-marquee-wrap">' +
          '<div class="fm-meta" style="margin-bottom:10px">LIVE MOVING PRODUCE FEED</div>' +
          '<div class="fm-marquee">' +
            marqueeItems.map(function (p) {
              return '<div class="fm-marquee-item">' +
                '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' +
                '<div style="font-weight:700;font-size:13px">' + esc(p.name) + '</div>' +
                '<div class="fm-meta">&#8377;' + p.price + ' &middot; ' + p.stock + ' in stock</div>' +
              '</div>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="fm-kpi">' +
          '<h3 style="margin-bottom:14px">Stock Distribution by Category</h3>' +
          [
            { label: "Vegetables", val: vegStock },
            { label: "Fruits", val: fruStock },
            { label: "Pantry", val: panStock }
          ].map(function (b) {
            var pct = Math.round((b.val / totalStock) * 100);
            return '<div class="fm-bar-row">' +
              '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>' + b.label + '</span><span>' + b.val + ' units (' + pct + '%)</span></div>' +
              '<div class="fm-bar-track"><div class="fm-bar-fill" style="width:' + pct + '%"></div></div>' +
            '</div>';
          }).join("") +
        '</div>';
    } else {
      mainHtml =
        '<div class="fm-controls">' +
          '<h2 style="font-family:Fraunces,Georgia,serif;font-size:30px">25 Verified Karnataka Farm Collectives</h2>' +
          '<input class="fm-input" id="fm-vendor-search" placeholder="Filter farms or districts..." value="' + esc(state.vendorQuery) + '">' +
        '</div>' +
        '<div class="fm-grid">' +
          VENDORS.slice(0, 6).map(function (v) {
            return '<div class="fm-card">' +
              '<img src="' + esc(v.image) + '" alt="' + esc(v.name) + '">' +
              '<div class="fm-card-body">' +
                '<div class="fm-meta">' + esc(v.location) + ' &middot; Rating ' + v.rating + '</div>' +
                '<h3>' + esc(v.name) + '</h3>' +
                '<div class="fm-desc">' + esc(v.specialty) + '</div>' +
              '</div>' +
            '</div>';
          }).join("") +
        '</div>' +
        '<table class="fm-table">' +
          '<thead><tr><th>#</th><th>Farm Collective</th><th>District</th><th>Specialty</th><th>Rating</th></tr></thead>' +
          '<tbody>' +
            filteredVendors.map(function (v) {
              return '<tr><td>' + v.id + '</td><td><strong>' + esc(v.name) + '</strong></td><td>' + esc(v.location) + '</td><td>' + esc(v.specialty) + '</td><td>' + v.rating + '</td></tr>';
            }).join("") +
          '</tbody>' +
        '</table>';
    }

    var bagDrawerHtml = "";
    if (state.bagOpen) {
      bagDrawerHtml =
        '<div class="fm-drawer-bg" id="fm-drawer-bg">' +
          '<div class="fm-drawer">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #DCE6D9;padding-bottom:12px">' +
              '<h3 style="font-size:20px">Your Harvest Bag</h3>' +
              '<button type="button" class="fm-chip" id="fm-close-bag">Close</button>' +
            '</div>' +
            (state.orderPlaced
              ? '<div style="background:#EEF4EC;border:1px solid #C6DEC9;padding:16px;border-radius:12px">' +
                  '<strong>Order Confirmed (' + esc(state.orderPlaced.id) + ')</strong>' +
                  '<p style="font-size:13px;margin-top:6px">Thank you, ' + esc(state.orderPlaced.name) + '! Total: &#8377;' + state.orderPlaced.total + ' (' + esc(state.orderPlaced.payment) + ').</p>' +
                '</div>'
              : (state.cart.length === 0
                  ? '<p style="color:#476350;font-size:14px">Your bag is empty. Add fresh produce from the catalog.</p>'
                  : state.cart.map(function (c) {
                      return '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #EDF3EB;padding-bottom:10px">' +
                        '<div><strong>' + esc(c.name) + '</strong><div class="fm-meta">&#8377;' + c.price + ' / ' + esc(c.unit) + '</div></div>' +
                        '<div style="display:flex;align-items:center;gap:8px">' +
                          '<button type="button" class="fm-chip" data-qty="' + c.id + ':-1">-</button>' +
                          '<strong>' + c.qty + '</strong>' +
                          '<button type="button" class="fm-chip" data-qty="' + c.id + ':1">+</button>' +
                        '</div>' +
                      '</div>';
                    }).join("") +
                    '<div style="background:#EEF4EC;padding:12px;border-radius:10px;font-size:13px">' +
                      '<div style="display:flex;justify-content:space-between"><span>Subtotal</span><strong>&#8377;' + subtotal + '</strong></div>' +
                      '<div style="display:flex;justify-content:space-between;margin-top:4px"><span>Delivery</span><strong>' + (delivery === 0 ? "FREE" : "&#8377;" + delivery) + '</strong></div>' +
                      '<div style="display:flex;justify-content:space-between;margin-top:8px;font-size:16px"><span>Total</span><strong>&#8377;' + total + '</strong></div>' +
                    '</div>' +
                    '<form id="fm-checkout-form" style="display:flex;flex-direction:column;gap:8px">' +
                      '<input required class="fm-input" name="name" placeholder="Full Name">' +
                      '<input required class="fm-input" name="phone" placeholder="Mobile (+91...)">' +
                      '<input required class="fm-input" name="address" placeholder="Delivery Address">' +
                      '<select class="fm-input" name="payment"><option>UPI on Delivery</option><option>Cash on Delivery</option></select>' +
                      '<button type="submit" class="fm-btn">Place Order (&#8377;' + total + ')</button>' +
                    '</form>'
                )
            ) +
          '</div>' +
        '</div>';
    }

    var modeBadge = window.location.protocol === "file:"
      ? "Offline Preview (<code>file://</code>)"
      : "Live Server Preview (<code>" + esc(window.location.host) + "</code>)";

    root.innerHTML =
      '<div class="fm-notice">' + modeBadge + ' &bull; For full Express/FastAPI backend, Firebase Login, Label Studio &amp; Cloud IDE, double-click <code>' + esc(LAUNCHER) + '</code> or press <code>F5</code> in VS Code to open <code>' + esc(SERVER_URL) + '</code>.</div>' +
      '<nav class="fm-nav"><div class="fm-nav-inner">' +
        '<div class="fm-brand">FreshMart</div>' +
        '<div class="fm-tabs">' +
          '<button type="button" class="fm-tab ' + (state.tab === "catalog" ? "active" : "") + '" data-tab="catalog">Catalog</button>' +
          '<button type="button" class="fm-tab ' + (state.tab === "dashboard" ? "active" : "") + '" data-tab="dashboard">Dashboard</button>' +
          '<button type="button" class="fm-tab ' + (state.tab === "vendors" ? "active" : "") + '" data-tab="vendors">Vendors (25)</button>' +
          '<button type="button" class="fm-bag-btn" id="fm-open-bag">Bag (' + bagCount + ') &middot; &#8377;' + total + '</button>' +
        '</div>' +
      '</div></nav>' +
      '<main class="fm-wrap">' + mainHtml + '</main>' +
      '<footer class="fm-footer"><strong>FreshMart</strong> &mdash; Growing Local. Delivering Freshness. &middot; Customer Care: +91 90000 50000 &middot; All prices in Indian Rupees (&#8377;)</footer>' +
      bagDrawerHtml;

    root.querySelectorAll("[data-tab]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.tab = el.getAttribute("data-tab") || "catalog";
        render();
      });
    });
    root.querySelectorAll("[data-cat]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.category = el.getAttribute("data-cat") || "All";
        render();
      });
    });
    root.querySelectorAll("[data-add]").forEach(function (el) {
      el.addEventListener("click", function () {
        addToCart(Number(el.getAttribute("data-add")));
      });
    });
    root.querySelectorAll("[data-qty]").forEach(function (el) {
      el.addEventListener("click", function () {
        var parts = (el.getAttribute("data-qty") || "").split(":");
        updateQty(Number(parts[0]), Number(parts[1]));
      });
    });
    var searchEl = document.getElementById("fm-search");
    if (searchEl) {
      searchEl.addEventListener("input", function (e) {
        state.query = e.target.value;
        render();
        var next = document.getElementById("fm-search");
        if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
      });
    }
    var vSearchEl = document.getElementById("fm-vendor-search");
    if (vSearchEl) {
      vSearchEl.addEventListener("input", function (e) {
        state.vendorQuery = e.target.value;
        render();
        var next = document.getElementById("fm-vendor-search");
        if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
      });
    }
    var openBag = document.getElementById("fm-open-bag");
    if (openBag) openBag.addEventListener("click", function () { state.bagOpen = true; render(); });
    var closeBag = document.getElementById("fm-close-bag");
    if (closeBag) closeBag.addEventListener("click", function () { state.bagOpen = false; render(); });
    var checkoutForm = document.getElementById("fm-checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var fd = new FormData(checkoutForm);
        state.orderPlaced = {
          id: "FM-" + Math.floor(1050 + Math.random() * 8900),
          name: String(fd.get("name") || "Customer"),
          payment: String(fd.get("payment") || "UPI on Delivery"),
          total: total
        };
        state.cart = [];
        render();
      });
    }
  }

  function startFallback() {
    if (fallbackStarted) return;
    fallbackStarted = true;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", render);
    } else {
      render();
    }
  }

  if (window.location.protocol === "file:") {
    startFallback();
    return;
  }

  var tsxTag = document.querySelector('script[src="/src/main.tsx"], script[src="./src/main.tsx"]');
  if (!tsxTag) return;

  fetch(tsxTag.getAttribute("src"), { method: "GET" })
    .then(function (res) {
      var ct = (res.headers.get("content-type") || "").toLowerCase();
      if (!res.ok || ct.indexOf("javascript") === -1) {
        startFallback();
      }
    })
    .catch(function () {
      startFallback();
    });
})();
</script>`;
}

function addDirectoryRecursive(
  zip: JSZip,
  diskDir: string,
  zipPrefix: string,
  ignoreNames: Set<string>
) {
  if (!fs.existsSync(diskDir)) return;
  const entries = fs.readdirSync(diskDir, { withFileTypes: true });
  for (const entry of entries) {
    if (ignoreNames.has(entry.name)) continue;
    const diskPath = path.join(diskDir, entry.name);
    const zipPath = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirectoryRecursive(zip, diskPath, zipPath, ignoreNames);
    } else if (entry.isFile()) {
      zip.file(zipPath, fs.readFileSync(diskPath));
    }
  }
}

export async function buildFullWebsiteZip(
  projectRoot: string
): Promise<Buffer> {
  const zip = new JSZip();
  const ignore = new Set([
    "node_modules",
    "dist",
    ".git",
    ".env",
    "public",
  ]);

  const rootFiles = [
    "package.json",
    "tsconfig.json",
    "vite.config.ts",
    "server.ts",
    "zipBuilder.ts",
    "metadata.json",
    "firebase-applet-config.json",
    "firebase-blueprint.json",
    "firestore.rules",
    "eslint.config.mjs",
    ".env.example",
  ];

  for (const fileName of rootFiles) {
    const fullPath = path.join(projectRoot, fileName);
    if (fs.existsSync(fullPath)) {
      zip.file(fileName, fs.readFileSync(fullPath));
    }
  }

  const indexPath = path.join(projectRoot, "index.html");
  if (fs.existsSync(indexPath)) {
    const rawHtml = fs.readFileSync(indexPath, "utf8");
    const fallbackScript = buildOfflineFallbackScript({
      mode: "website",
      launcherFile: "START_WEBSITE.bat",
    });
    const patchedHtml = rawHtml.includes("</body>")
      ? rawHtml.replace("</body>", () => `${fallbackScript}\n  </body>`)
      : `${rawHtml}\n${fallbackScript}`;
    zip.file("index.html", patchedHtml);
  }

  addDirectoryRecursive(
    zip,
    path.join(projectRoot, "src"),
    "src",
    ignore
  );

  zip.file(
    "README.md",
    `# FreshMart — Complete Website Package

This archive contains the complete FreshMart full-stack website (React + TypeScript + Tailwind CSS + Express + Firebase + Label Studio + Moving Dashboard + all studio & farm photography).

## Important: How to Open Locally
Do **not** worry if double-clicking \`index.html\` previously showed a blank screen — browsers block Vite's TypeScript modules over \`file://\`. Now you have two ways to run it:

1. **Full Website + Backend + Firebase + VS Code (Recommended)**
   - **Windows**: Double-click \`START_WEBSITE.bat\` (installs dependencies and opens **http://localhost:3000** automatically).
   - **macOS / Linux**: Run \`./start_website.sh\` in Terminal.
   - **VS Code**: Open this unzipped folder in VS Code (\`File > Open Folder...\`), run \`npm install && npm run dev\`, or press **F5**.

2. **Instant Offline Preview (Double-Click \`index.html\`)**
   - Opening \`index.html\` directly via \`file://\` now loads the FreshMart Offline Preview Mode (catalog, moving dashboard, 25 Karnataka vendors, and INR bag checkout) with zero server setup.
`
  );

  zip.file(
    "START_WEBSITE.bat",
    `@echo off
cd /d "%~dp0"
where node >nul 2>&1
if %errorlevel% neq 0 (
  echo Node.js is required to run the full FreshMart server.
  echo Download Node.js LTS from https://nodejs.org/ and run START_WEBSITE.bat again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing FreshMart dependencies...
  call npm install
  if %errorlevel% neq 0 (
    pause
    exit /b %errorlevel%
  )
)
echo Starting FreshMart server on http://localhost:3000 ...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"
call npm run dev
pause
`
  );

  zip.file(
    "start_website.sh",
    `#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if [ ! -d "node_modules" ]; then
  npm install
fi
(sleep 3 && (xdg-open http://localhost:3000 2>/dev/null || open http://localhost:3000 2>/dev/null || true)) &
npm run dev
`
  );

  const nodeDevRunner =
    "node -e \"const fs=require('fs'),cp=require('child_process');if(!fs.existsSync('node_modules'))cp.execSync('npm install',{stdio:'inherit'});cp.execSync('npm run dev',{stdio:'inherit'})\"";

  zip.file(
    ".vscode/tasks.json",
    JSON.stringify(
      {
        version: "2.0.0",
        tasks: [
          {
            label: "Run FreshMart Website",
            type: "shell",
            command: nodeDevRunner,
            options: { cwd: "${workspaceFolder}" },
            isBackground: true,
            group: { kind: "build", isDefault: true },
          },
        ],
      },
      null,
      2
    )
  );

  zip.file(
    ".vscode/launch.json",
    JSON.stringify(
      {
        version: "0.2.0",
        configurations: [
          {
            name: "Run FreshMart Website (Auto-Open)",
            type: "node-terminal",
            request: "launch",
            command: nodeDevRunner,
            cwd: "${workspaceFolder}",
            serverReadyAction: {
              pattern: "listening on http://localhost:3000",
              uriFormat: "http://localhost:3000",
              action: "openExternally",
            },
          },
        ],
      },
      null,
      2
    )
  );

  zip.file(
    ".vscode/extensions.json",
    JSON.stringify(
      {
        recommendations: [
          "dbaeumer.vscode-eslint",
          "esbenp.prettier-vscode",
          "bradlc.vscode-tailwindcss",
          "ritwickdey.LiveServer",
        ],
      },
      null,
      2
    )
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

export async function buildFreshMartZip(
  projectRoot: string,
  overrides: CustomFileOverride[] = []
): Promise<Buffer> {
  const zip = new JSZip();

  const overrideMap = new Map<string, string>();
  for (const item of overrides) {
    if (item && typeof item.path === "string" && typeof item.content === "string") {
      overrideMap.set(item.path, item.content);
    }
  }

  const pick = (filePath: string, fallback: string) =>
    overrideMap.get(filePath) ?? fallback;

  zip.file(
    "README.md",
    `# FreshMart — Complete VS Code Workspace

This workspace includes both **FreshMart_Backend** (Python + FastAPI on port 8000) and **FreshMart_Frontend** (React + TypeScript + Vite on port 5173).

## Why did localhost:8080 or file:///index.html fail before?
- Pressing F5 without a configured \`launch.json\` opens \`http://localhost:8080\` with no server running.
- Opening \`index.html\` directly via \`file://\` cannot load Vite's \`/src/main.tsx\` module (though \`FreshMart_Frontend/index.html\` now includes an automatic Offline Preview fallback).

## Quickest Way to Run in VS Code
1. Open this unzipped **FreshMart_Workspace** folder in VS Code (\`File > Open Folder...\`).
2. Install the recommended extensions when VS Code prompts you (Python, Pylance, ESLint, Prettier, REST Client).
3. Press **Ctrl+Shift+B** (Windows/Linux) or **Cmd+Shift+B** (macOS) to run both Backend + Frontend together, OR double-click **START_FRESHMART.bat** (Windows) / run \`./start_freshmart.sh\` (macOS/Linux).
`
  );

  zip.file(
    "START_FRESHMART.bat",
    `@echo off
cd /d "%~dp0"
where python >nul 2>&1
if %errorlevel% neq 0 (
  echo Python 3 is required for FreshMart_Backend. Install from https://python.org/
  pause
  exit /b 1
)
where node >nul 2>&1
if %errorlevel% neq 0 (
  echo Node.js is required for FreshMart_Frontend. Install from https://nodejs.org/
  pause
  exit /b 1
)
echo Starting FreshMart Backend & Frontend...
cd FreshMart_Backend
if not exist .venv (
  python -m venv .venv
)
call .venv\\Scripts\\activate
pip install -r requirements.txt
start "FreshMart Backend" cmd /k "call .venv\\Scripts\\activate && uvicorn main:app --reload --port 8000"

cd ..\\FreshMart_Frontend
if not exist node_modules (
  call npm install
)
echo Checking TypeScript until zero errors...
call npx tsc --noEmit
if %errorlevel% neq 0 (
  pause
  exit /b %errorlevel%
)
echo Launching FreshMart in your browser...
call npm run dev -- --open
pause
`
  );

  zip.file(
    "start_freshmart.sh",
    `#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "Setting up FreshMart Backend..."
cd FreshMart_Backend
if [ ! -d ".venv" ]; then
  python3 -m venv .venv
fi
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

trap "kill $BACKEND_PID 2>/dev/null || true" EXIT

cd ../FreshMart_Frontend
if [ ! -d "node_modules" ]; then
  npm install
fi
npx tsc --noEmit
echo "Launching FreshMart at http://localhost:5173..."
npm run dev -- --open
`
  );

  zip.file(
    ".vscode/extensions.json",
    JSON.stringify(
      {
        recommendations: [
          "ms-python.python",
          "ms-python.vscode-pylance",
          "dbaeumer.vscode-eslint",
          "esbenp.prettier-vscode",
          "humao.rest-client",
        ],
      },
      null,
      2
    )
  );

  const frontendRunner =
    "node -e \"const fs=require('fs'),cp=require('child_process');if(!fs.existsSync('node_modules'))cp.execSync('npm install',{stdio:'inherit'});cp.execSync('npm run dev -- --open',{stdio:'inherit'})\"";

  const backendRunner =
    "node -e \"const cp=require('child_process');try{cp.execSync('python -m pip install -r requirements.txt',{stdio:'inherit'})}catch(e){}cp.execSync('python -m uvicorn main:app --reload --port 8000',{stdio:'inherit'})\"";

  zip.file(
    ".vscode/tasks.json",
    pick(
      ".vscode/tasks.json",
      JSON.stringify(
        {
          version: "2.0.0",
          tasks: [
            {
              label: "Start FastAPI Backend",
              type: "shell",
              command: backendRunner,
              options: { cwd: "${workspaceFolder}/FreshMart_Backend" },
              isBackground: true,
              problemMatcher: {
                pattern: { regexp: "^$" },
                background: {
                  activeOnStart: true,
                  beginsPattern: ".",
                  endsPattern: "Uvicorn running on|Application startup complete",
                },
              },
            },
            {
              label: "Start React Frontend (Auto-Open Web)",
              type: "shell",
              command: frontendRunner,
              options: { cwd: "${workspaceFolder}/FreshMart_Frontend" },
              isBackground: true,
              problemMatcher: {
                pattern: { regexp: "^$" },
                background: {
                  activeOnStart: true,
                  beginsPattern: ".",
                  endsPattern: "Local:\\s+http://localhost",
                },
              },
            },
            {
              label: "Run Full FreshMart Stack",
              dependsOn: [
                "Start FastAPI Backend",
                "Start React Frontend (Auto-Open Web)",
              ],
              dependsOrder: "parallel",
              group: { kind: "build", isDefault: true },
            },
          ],
        },
        null,
        2
      )
    )
  );

  zip.file(
    ".vscode/launch.json",
    pick(
      ".vscode/launch.json",
      JSON.stringify(
        {
          version: "0.2.0",
          configurations: [
            {
              name: "Launch FreshMart Web App",
              type: "node-terminal",
              request: "launch",
              command: frontendRunner,
              cwd: "${workspaceFolder}/FreshMart_Frontend",
              preLaunchTask: "Start FastAPI Backend",
              serverReadyAction: {
                pattern: "Local:\\s+http://localhost:5173",
                uriFormat: "http://localhost:5173",
                action: "openExternally",
              },
            },
          ],
        },
        null,
        2
      )
    )
  );

  zip.file(
    "FreshMart_Backend/requirements.txt",
    `fastapi\nuvicorn[standard]\npydantic\n`
  );

  zip.file(
    "FreshMart_Backend/main.py",
    pick(
      "FreshMart_Backend/main.py",
      `from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="FreshMart API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

vendors = [
    {"id": i, "name": f"Fresh Farm Collective {i}", "location": "Karnataka, India"}
    for i in range(1, 26)
]

products = [
    {"id": 1, "name": "Fresh Tomatoes", "price": 40, "unit": "500 g", "sku": "FM-VEG-001", "category": "Vegetables", "stock": 100, "image": "/images/tomatoes.jpg"},
    {"id": 2, "name": "Organic Carrots", "price": 60, "unit": "500 g", "sku": "FM-VEG-002", "category": "Vegetables", "stock": 80, "image": "/images/carrots.jpg"},
    {"id": 3, "name": "Fresh Apples", "price": 150, "unit": "1 kg", "sku": "FM-FRU-001", "category": "Fruits", "stock": 50, "image": "/images/apples.jpg"},
    {"id": 4, "name": "Green Spinach", "price": 25, "unit": "250 g", "sku": "FM-VEG-003", "category": "Vegetables", "stock": 120, "image": "/images/spinach.jpg"},
    {"id": 5, "name": "Coorg Wildflower Honey", "price": 340, "unit": "500 g", "sku": "FM-PAN-001", "category": "Pantry", "stock": 36, "image": "/images/honey.jpg"},
    {"id": 6, "name": "Malabar Black Pepper", "price": 220, "unit": "200 g", "sku": "FM-PAN-002", "category": "Pantry", "stock": 64, "image": "/images/pepper.jpg"},
]

@app.get("/")
def home():
    return {"message": "Welcome to FreshMart API", "status": "Running"}

@app.get("/vendors")
def get_vendors():
    return vendors

@app.get("/products")
def get_products():
    return products

@app.get("/products/{product_id}")
def get_product(product_id: int):
    for product in products:
        if product["id"] == product_id:
            return product
    raise HTTPException(status_code=404, detail="Product not found")

class ProductCreate(BaseModel):
    name: str
    price: float
    sku: str
    category: str
    stock: int

@app.post("/products")
def add_product(product: ProductCreate):
    if any(p["sku"] == product.sku for p in products):
        raise HTTPException(status_code=409, detail="SKU already exists")
    new_product = {
        "id": max(p["id"] for p in products) + 1,
        "unit": "500 g",
        "image": "/images/tomatoes.jpg",
        **product.model_dump(),
    }
    products.append(new_product)
    return {"message": "Product added successfully", "product": new_product}

@app.patch("/products/{product_id}/stock")
def update_stock(product_id: int, quantity: int):
    for product in products:
        if product["id"] == product_id:
            if product["stock"] + quantity < 0:
                raise HTTPException(status_code=400, detail="Insufficient stock")
            product["stock"] += quantity
            return {"message": "Inventory updated", "stock": product["stock"]}
    raise HTTPException(status_code=404, detail="Product not found")
`
    )
  );

  zip.file(
    "FreshMart_Frontend/package.json",
    JSON.stringify(
      {
        name: "freshmart-frontend",
        private: true,
        version: "1.0.0",
        type: "module",
        scripts: {
          dev: "vite --port 5173 --open",
          build: "tsc && vite build",
          preview: "vite preview",
        },
        dependencies: {
          react: "^19.0.0",
          "react-dom": "^19.0.0",
        },
        devDependencies: {
          "@types/react": "^19.0.0",
          "@types/react-dom": "^19.0.0",
          "@vitejs/plugin-react": "^4.3.4",
          typescript: "^5.7.2",
          vite: "^6.1.0",
        },
      },
      null,
      2
    )
  );

  zip.file(
    "FreshMart_Frontend/vite.config.ts",
    pick(
      "FreshMart_Frontend/vite.config.ts",
      `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  }
});
`
    )
  );

  zip.file(
    "FreshMart_Frontend/tsconfig.json",
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2020",
          useDefineForClassFields: true,
          lib: ["ES2020", "DOM", "DOM.Iterable"],
          module: "ESNext",
          skipLibCheck: true,
          moduleResolution: "bundler",
          allowImportingTsExtensions: true,
          isolatedModules: true,
          moduleDetection: "force",
          noEmit: true,
          jsx: "react-jsx",
          strict: true,
        },
        include: ["src"],
      },
      null,
      2
    )
  );

  const vscodeFallbackScript = buildOfflineFallbackScript({
    mode: "vscode",
    launcherFile: "START_FRESHMART.bat",
  });

  zip.file(
    "FreshMart_Frontend/index.html",
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FreshMart — Farm-to-Table Organic Marketplace</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
    ${vscodeFallbackScript}
  </body>
</html>
`
  );

  zip.file(
    "FreshMart_Frontend/src/main.tsx",
    `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
  );

  zip.file(
    "FreshMart_Frontend/src/App.tsx",
    pick(
      "FreshMart_Frontend/src/App.tsx",
      `import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

type Product = {
  id: number;
  name: string;
  price: number;
  unit?: string;
  sku: string;
  category: string;
  stock: number;
  image?: string;
};

type Vendor = {
  id: number;
  name: string;
  location: string;
};

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [cart, setCart] = useState<Array<{ product: Product; qty: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [p, v] = await Promise.all([
          fetch(\`\${API}/products\`),
          fetch(\`\${API}/vendors\`)
        ]);
        if (!p.ok || !v.ok) throw new Error("API error");
        setProducts(await p.json());
        setVendors(await v.json());
      } catch {
        setError("Start FreshMart_Backend (uvicorn main:app --reload --port 8000) to load live products.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  return (
    <div className="app">
      <nav className="navbar">
        <h1>FreshMart</h1>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#vendors">Vendors</a>
          <span className="bag-pill">Bag ({cart.reduce((s, i) => s + i.qty, 0)}) · ₹{cartTotal}</span>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-text">
          <span className="kicker">FRESH · ORGANIC · KARNATAKA DIRECT</span>
          <h2>Freshness Delivered to Your Doorstep.</h2>
          <p>
            Discover fresh vegetables, orchard fruits, and raw pantry staples directly
            from 25 verified Indian farm collectives.
          </p>
          <a href="#products" className="shop-btn">Explore Products</a>
        </div>
        <img src="/images/hero_harvest.jpg" alt="FreshMart Morning Harvest" className="hero-img" />
      </section>

      <section className="section" id="products">
        <h2>Our Fresh Products</h2>
        {loading && <p>Loading products...</p>}
        {error && <p className="error-banner">{error}</p>}
        <div className="product-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              {product.image && (
                <img src={product.image} alt={product.name} className="product-img" />
              )}
              <small>{product.category} · {product.sku}</small>
              <h3>{product.name}</h3>
              <p className="price">₹{product.price} <span>/ {product.unit || "pack"}</span></p>
              <p className="stock">Stock: {product.stock}</p>
              <button onClick={() => addToCart(product)}>Add to Bag</button>
            </div>
          ))}
        </div>
      </section>

      <section className="section vendors" id="vendors">
        <h2>Our Local Vendors ({vendors.length})</h2>
        <div className="vendor-grid">
          {vendors.map((vendor) => (
            <div className="vendor-card" key={vendor.id}>
              <h3>{vendor.name}</h3>
              <p>{vendor.location}</p>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <h2>FreshMart</h2>
        <p>Growing Local. Delivering Freshness. · Customer Care: +91 90000 50000</p>
        <p>All prices displayed in Indian Rupees (₹)</p>
      </footer>
    </div>
  );
}
`
    )
  );

  zip.file(
    "FreshMart_Frontend/src/App.css",
    `* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { font-family: system-ui, -apple-system, sans-serif; background: #fbfdf9; color: #14331f; }
.navbar { background: #fff; padding: 18px 7%; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #dce6d9; position: sticky; top: 0; z-index: 10; }
.navbar h1 { color: #1b6b3a; font-size: 24px; }
.nav-links { display: flex; align-items: center; gap: 22px; }
.nav-links a { text-decoration: none; color: #344e3d; font-weight: 500; }
.bag-pill { background: #1b6b3a; color: #fff; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; }
.hero { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: center; padding: 56px 7%; background: #eef4ec; }
.kicker { color: #4e6b57; font-size: 12px; font-weight: 600; letter-spacing: 1px; }
.hero h2 { font-size: 42px; margin: 14px 0; line-height: 1.12; }
.hero p { line-height: 1.7; color: #476350; margin-bottom: 24px; }
.hero-img { width: 100%; border-radius: 16px; object-fit: cover; max-height: 360px; }
.shop-btn, button { background: #1b6b3a; color: #fff; border: none; padding: 11px 20px; border-radius: 8px; cursor: pointer; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block; }
.section { padding: 56px 7%; }
.section h2 { font-size: 28px; margin-bottom: 24px; }
.product-grid, .vendor-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 22px; }
.product-card, .vendor-card { background: #fff; padding: 18px; border-radius: 14px; border: 1px solid #dce6d9; }
.product-img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 10px; margin-bottom: 12px; }
.product-card small { color: #5a7261; font-size: 12px; }
.product-card h3 { margin: 8px 0; }
.price { font-weight: 700; font-size: 18px; margin-bottom: 6px; }
.price span { font-weight: 400; font-size: 13px; color: #5a7261; }
.stock { font-size: 13px; color: #4e6b57; margin-bottom: 12px; }
.vendors { background: #eef4ec; }
.error-banner { background: #fef2f2; color: #991b1b; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; }
footer { background: #14331f; color: #e8f2ea; text-align: center; padding: 36px; line-height: 1.9; }
@media (max-width: 800px) { .hero { grid-template-columns: 1fr; } }
`
  );

  const imagesDir = path.join(projectRoot, "src", "assets", "images");
  for (const img of IMAGE_FILES) {
    const fullPath = path.join(imagesDir, img.source);
    if (fs.existsSync(fullPath)) {
      zip.file(`FreshMart_Frontend/public/images/${img.targetName}`, fs.readFileSync(fullPath));
    }
  }

  return zip.generateAsync({ type: "nodebuffer" });
}
