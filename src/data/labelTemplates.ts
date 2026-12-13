export interface LabelTemplate {
  id: string;
  name: string;
  description: string;
  svg: string;
}

export const LABEL_TEMPLATES: LabelTemplate[] = [
  {
    id: "crate-label",
    name: "Harvest Crate Label",
    description: "600 × 420 wooden crate seal with origin, SKU, and INR retail price.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <g id="layer-background" data-layer-name="Background Canvas">
    <rect x="0" y="0" width="600" height="420" rx="18" fill="#F6F9F3" />
  </g>
  <g id="layer-border" data-layer-name="Botanical Frame">
    <rect x="20" y="20" width="560" height="380" rx="12" fill="none" stroke="#1B6B3A" stroke-width="2.5" />
    <rect x="30" y="30" width="540" height="360" rx="8" fill="none" stroke="#8FB89B" stroke-width="1" stroke-dasharray="5 4" />
  </g>
  <g id="layer-emblem" data-layer-name="Leaf Crest Emblem">
    <circle cx="96" cy="96" r="36" fill="#E4F0E6" />
    <path d="M96 70 C112 78, 118 98, 96 122 C74 98, 80 78, 96 70 Z" fill="#1B6B3A" />
    <path d="M96 80 L96 116" stroke="#F6F9F3" stroke-width="2" stroke-linecap="round" />
  </g>
  <g id="layer-headline" data-layer-name="Product Title & Brand">
    <text x="150" y="88" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" letter-spacing="2" fill="#4E6B57">FRESHMART CERTIFIED ORGANIC</text>
    <text x="150" y="132" font-family="Fraunces, Georgia, serif" font-size="38" font-weight="600" fill="#14331F">Fresh Tomatoes</text>
    <text x="150" y="164" font-family="Plus Jakarta Sans, sans-serif" font-size="15" fill="#4E6B57">Picked daily at 5:30 AM from heirloom vines</text>
  </g>
  <g id="layer-divider" data-layer-name="Origin Divider Strip">
    <line x1="48" y1="204" x2="552" y2="204" stroke="#DCE6D9" stroke-width="1.5" />
    <text x="48" y="236" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="600" fill="#14331F">Bhoomi Harvest Collective</text>
    <text x="48" y="258" font-family="Plus Jakarta Sans, sans-serif" font-size="13" fill="#5A7261">Mandya, Karnataka · Direct Farm Crate</text>
  </g>
  <g id="layer-pricing" data-layer-name="SKU & INR Price Tag">
    <rect x="48" y="294" width="504" height="72" rx="10" fill="#14331F" />
    <text x="72" y="324" font-family="JetBrains Mono, monospace" font-size="13" fill="#B5D3BD">SKU: FM-VEG-001 · NET WT 500 g</text>
    <text x="72" y="348" font-family="Plus Jakarta Sans, sans-serif" font-size="13" fill="#E4F0E6">Zero Cold-Storage · Same-Day Dispatch</text>
    <text x="528" y="342" text-anchor="end" font-family="Fraunces, Georgia, serif" font-size="34" font-weight="600" fill="#FFFFFF">₹40</text>
  </g>
</svg>`,
  },
  {
    id: "storefront-poster",
    name: "Market Harvest Poster",
    description: "Editorial green storefront card for seasonal farm highlights.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <g id="layer-canvas" data-layer-name="Forest Canvas">
    <rect x="0" y="0" width="600" height="420" rx="18" fill="#14331F" />
  </g>
  <g id="layer-arch" data-layer-name="Botanical Arch Accent">
    <path d="M360 420 L360 150 C360 80, 416 32, 480 32 C544 32, 576 80, 576 150 L576 420 Z" fill="#1E4D2E" />
    <circle cx="468" cy="176" r="64" fill="#2A6E43" />
    <path d="M468 128 C492 146, 502 184, 468 224 C434 184, 444 146, 468 128 Z" fill="#E7F3E9" />
  </g>
  <g id="layer-kicker" data-layer-name="Seasonal Kicker">
    <text x="48" y="76" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" letter-spacing="2" fill="#9BC9A9">KARNATAKA MORNING HARVEST</text>
  </g>
  <g id="layer-title" data-layer-name="Editorial Headline">
    <text x="48" y="138" font-family="Fraunces, Georgia, serif" font-size="44" font-weight="600" fill="#FFFFFF">Growing Local.</text>
    <text x="48" y="190" font-family="Fraunces, Georgia, serif" font-size="44" font-weight="600" fill="#B6DFC2">Freshness Daily.</text>
    <text x="48" y="238" font-family="Plus Jakarta Sans, sans-serif" font-size="15" fill="#D5E8DA">Direct harvest baskets from 25 verified Indian farms</text>
  </g>
  <g id="layer-footer" data-layer-name="Offer & Contact Strip">
    <rect x="48" y="294" width="286" height="74" rx="10" fill="#F6F9F3" />
    <text x="68" y="324" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#14331F">Free Farm Delivery ₹299+</text>
    <text x="68" y="348" font-family="JetBrains Mono, monospace" font-size="12" fill="#3D5E49">CARE: +91 90000 50000</text>
  </g>
</svg>`,
  },
  {
    id: "botanical-seal",
    name: "Farm Origin Jar Seal",
    description: "Circular artisan pantry seal for honey, spices, and dry produce.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <g id="layer-backdrop" data-layer-name="Paper Backdrop">
    <rect x="0" y="0" width="600" height="420" rx="18" fill="#FAF8F2" />
  </g>
  <g id="layer-rings" data-layer-name="Concentric Seal Rings">
    <circle cx="300" cy="210" r="168" fill="#FFFFFF" stroke="#1B6B3A" stroke-width="3" />
    <circle cx="300" cy="210" r="154" fill="none" stroke="#1B6B3A" stroke-width="1" stroke-dasharray="4 4" />
  </g>
  <g id="layer-motifs" data-layer-name="Botanical Sprig">
    <path d="M276 112 C292 98, 308 98, 324 112 C308 124, 292 124, 276 112 Z" fill="#1B6B3A" />
    <circle cx="300" cy="112" r="5" fill="#FAF8F2" />
  </g>
  <g id="layer-copy" data-layer-name="Seal Typography">
    <text x="300" y="166" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" letter-spacing="2.5" fill="#4E6B57">EST. KARNATAKA</text>
    <text x="300" y="218" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="36" font-weight="600" fill="#14331F">Wildflower Honey</text>
    <text x="300" y="250" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" fill="#4E6B57">Kodagu Estate · Unheated &amp; Raw</text>
  </g>
  <g id="layer-price-ribbon" data-layer-name="Price & SKU Footer">
    <rect x="210" y="278" width="180" height="40" rx="8" fill="#1B6B3A" />
    <text x="300" y="304" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="15" font-weight="500" fill="#FFFFFF">FM-PAN-001 · ₹340</text>
  </g>
</svg>`,
  },
];
