import { useEffect, useMemo, useState } from "react";
import DOMPurify from "dompurify";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
} from "lucide-react";
import { LABEL_TEMPLATES } from "../data/labelTemplates";
import { Product } from "../types/freshmart";

interface SvgLayerInfo {
  id: string;
  name: string;
  visible: boolean;
  texts: Array<{ index: number; value: string }>;
  colors: string[];
}

interface LabelStudioProps {
  products: Product[];
  selectedProduct: Product | null;
}

const SWATCHES = [
  "#14331F",
  "#1B6B3A",
  "#4E6B57",
  "#8FB89B",
  "#F6F9F3",
  "#FAF8F2",
  "#FFFFFF",
  "#B45309",
];

function sanitizeSvg(rawSvg: string): string {
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true },
    ADD_ATTR: ["data-layer-name"],
  });
}

function parseLayersFromSvg(svgMarkup: string): SvgLayerInfo[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, "image/svg+xml");
  const svgEl = doc.querySelector("svg");
  if (!svgEl) return [];

  const groups = Array.from(svgEl.children).filter(
    (el): el is SVGGElement => el.tagName.toLowerCase() === "g"
  );

  return groups.map((group, idx) => {
    const id = group.getAttribute("id") || `layer-${idx + 1}`;
    const name = group.getAttribute("data-layer-name") || id;
    const style = group.getAttribute("style") || "";
    const displayAttr = group.getAttribute("display");
    const visible =
      displayAttr !== "none" && !style.includes("display: none");

    const textNodes = Array.from(group.querySelectorAll("text"));
    const texts = textNodes.map((t, tIdx) => ({
      index: tIdx,
      value: t.textContent ?? "",
    }));

    const colorSet = new Set<string>();
    const elements = [group, ...Array.from(group.querySelectorAll("*"))];
    for (const el of elements) {
      const fill = el.getAttribute("fill");
      const stroke = el.getAttribute("stroke");
      if (fill && fill !== "none" && fill.startsWith("#")) {
        colorSet.add(fill.toUpperCase());
      }
      if (stroke && stroke !== "none" && stroke.startsWith("#")) {
        colorSet.add(stroke.toUpperCase());
      }
    }

    return {
      id,
      name,
      visible,
      texts,
      colors: Array.from(colorSet),
    };
  });
}

function applyProductToCrateSvg(baseSvg: string, product: Product): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(baseSvg, "image/svg+xml");
  const headlineTexts = doc.querySelectorAll("#layer-headline text");
  if (headlineTexts.length >= 3) {
    headlineTexts[0].textContent = `FRESHMART ${product.category.toUpperCase()}`;
    headlineTexts[1].textContent = product.name;
    headlineTexts[2].textContent = product.description.slice(0, 56);
  }
  const dividerTexts = doc.querySelectorAll("#layer-divider text");
  if (dividerTexts.length >= 2) {
    dividerTexts[0].textContent = product.vendorName;
    dividerTexts[1].textContent = `${product.origin} · Direct Farm Crate`;
  }
  const pricingTexts = doc.querySelectorAll("#layer-pricing text");
  if (pricingTexts.length >= 3) {
    pricingTexts[0].textContent = `SKU: ${product.sku} · NET WT ${product.unit.toUpperCase()}`;
    pricingTexts[2].textContent = `₹${product.price}`;
  }
  const serializer = new XMLSerializer();
  return sanitizeSvg(serializer.serializeToString(doc.documentElement));
}

export function LabelStudio({ products, selectedProduct }: LabelStudioProps) {
  const [templateId, setTemplateId] = useState<string>(LABEL_TEMPLATES[0].id);
  const [svgCode, setSvgCode] = useState<string>(() =>
    sanitizeSvg(LABEL_TEMPLATES[0].svg)
  );
  const [selectedLayerId, setSelectedLayerId] = useState<string>(
    "layer-headline"
  );

  useEffect(() => {
    if (selectedProduct) {
      setTemplateId("crate-label");
      setSvgCode(
        applyProductToCrateSvg(LABEL_TEMPLATES[0].svg, selectedProduct)
      );
      setSelectedLayerId("layer-headline");
    }
  }, [selectedProduct]);

  const sanitizedPreview = useMemo(() => sanitizeSvg(svgCode), [svgCode]);
  const layers = useMemo(
    () => parseLayersFromSvg(sanitizedPreview),
    [sanitizedPreview]
  );

  const activeLayer =
    layers.find((l) => l.id === selectedLayerId) ?? layers[0] ?? null;

  const mutateSvg = (mutator: (svgEl: SVGSVGElement) => void) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitizedPreview, "image/svg+xml");
    const svgEl = doc.querySelector("svg");
    if (!svgEl) return;
    mutator(svgEl);
    const serializer = new XMLSerializer();
    setSvgCode(sanitizeSvg(serializer.serializeToString(svgEl)));
  };

  const handleToggleLayer = (layerId: string) => {
    mutateSvg((svgEl) => {
      const group = svgEl.querySelector(`g#${CSS.escape(layerId)}`);
      if (!group) return;
      const isHidden = group.getAttribute("display") === "none";
      if (isHidden) {
        group.removeAttribute("display");
      } else {
        group.setAttribute("display", "none");
      }
    });
  };

  const handleMoveLayer = (layerId: string, direction: "up" | "down") => {
    mutateSvg((svgEl) => {
      const groups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === "g"
      );
      const index = groups.findIndex((g) => g.getAttribute("id") === layerId);
      if (index === -1) return;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= groups.length) return;
      const current = groups[index];
      const neighbor = groups[targetIndex];
      if (direction === "up") {
        svgEl.insertBefore(current, neighbor);
      } else {
        svgEl.insertBefore(neighbor, current);
      }
    });
  };

  const handleTextChange = (
    layerId: string,
    textIndex: number,
    nextValue: string
  ) => {
    mutateSvg((svgEl) => {
      const group = svgEl.querySelector(`g#${CSS.escape(layerId)}`);
      if (!group) return;
      const textNodes = group.querySelectorAll("text");
      const target = textNodes[textIndex];
      if (target) {
        target.textContent = nextValue;
      }
    });
  };

  const handleReplaceColor = (
    layerId: string,
    oldColor: string,
    newColor: string
  ) => {
    mutateSvg((svgEl) => {
      const group = svgEl.querySelector(`g#${CSS.escape(layerId)}`);
      if (!group) return;
      const elements = [group, ...Array.from(group.querySelectorAll("*"))];
      for (const el of elements) {
        const fill = el.getAttribute("fill");
        const stroke = el.getAttribute("stroke");
        if (fill && fill.toUpperCase() === oldColor.toUpperCase()) {
          el.setAttribute("fill", newColor);
        }
        if (stroke && stroke.toUpperCase() === oldColor.toUpperCase()) {
          el.setAttribute("stroke", newColor);
        }
      }
    });
  };

  const handleLoadTemplate = (id: string) => {
    const found = LABEL_TEMPLATES.find((t) => t.id === id);
    if (!found) return;
    setTemplateId(found.id);
    setSvgCode(sanitizeSvg(found.svg));
    const parsed = parseLayersFromSvg(found.svg);
    if (parsed[0]) setSelectedLayerId(parsed[0].id);
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([sanitizedPreview], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `freshmart-${templateId}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex flex-col gap-4 border-b border-[#DCE6D9] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#4E6B57]">
            Packaging & Storefront Graphics
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14331F] md:text-4xl">
            Editable Crate Label Studio
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#476350]">
            Toggle and reorder vector layers, edit product copy live, restyle
            organic color swatches, and export print-ready SVG crate labels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleLoadTemplate(templateId)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DCE6D9] bg-white px-4 py-2 text-xs font-medium text-[#14331F] hover:bg-[#EEF4EC] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Template</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B3A] px-4 py-2 text-xs font-medium text-white hover:bg-[#14532D] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export .SVG</span>
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {LABEL_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleLoadTemplate(tpl.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                templateId === tpl.id
                  ? "bg-[#14331F] text-white"
                  : "border border-[#DCE6D9] bg-white text-[#344E3D] hover:bg-[#EEF4EC]"
              }`}
            >
              {tpl.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="studio-product-bind"
            className="text-xs font-medium text-[#4E6B57] whitespace-nowrap"
          >
            Fill from Catalog:
          </label>
          <select
            id="studio-product-bind"
            defaultValue=""
            onChange={(e) => {
              const p = products.find((item) => item.id === Number(e.target.value));
              if (p) {
                setTemplateId("crate-label");
                setSvgCode(applyProductToCrateSvg(LABEL_TEMPLATES[0].svg, p));
                setSelectedLayerId("layer-headline");
              }
            }}
            className="rounded-lg border border-[#DCE6D9] bg-white px-3 py-1.5 text-xs text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
          >
            <option value="" disabled>
              Select product...
            </option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku} · ₹{p.price})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE6D9] bg-[#EEF4EC] p-6 md:p-8 flex items-center justify-center">
          <div
            className="w-full max-w-[600px] overflow-hidden rounded-xl bg-white shadow-sm"
            dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
          />
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#DCE6D9] bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4E6B57]">
              Vector Layers ({layers.length})
            </h2>
            <div className="mt-3 divide-y divide-[#EDF3EB]">
              {layers.map((layer, index) => {
                const isSelected = activeLayer?.id === layer.id;
                return (
                  <div
                    key={layer.id}
                    className={`flex items-center justify-between gap-2 py-2.5 px-2 rounded-lg transition-colors ${
                      isSelected ? "bg-[#EEF4EC]" : "hover:bg-[#F7FAF5]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLayerId(layer.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="truncate text-sm font-medium text-[#14331F]">
                        {layer.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#5A7261]">
                        #{layer.id}
                      </p>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label={`Move ${layer.name} up`}
                        onClick={() => handleMoveLayer(layer.id, "up")}
                        className="flex h-7 w-7 items-center justify-center rounded text-[#476350] hover:bg-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === layers.length - 1}
                        aria-label={`Move ${layer.name} down`}
                        onClick={() => handleMoveLayer(layer.id, "down")}
                        className="flex h-7 w-7 items-center justify-center rounded text-[#476350] hover:bg-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={
                          layer.visible
                            ? `Hide ${layer.name}`
                            : `Show ${layer.name}`
                        }
                        onClick={() => handleToggleLayer(layer.id)}
                        className="flex h-7 w-7 items-center justify-center rounded text-[#14331F] hover:bg-white cursor-pointer"
                      >
                        {layer.visible ? (
                          <Eye className="h-3.5 w-3.5 text-[#1B6B3A]" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-[#8A9D8F]" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {activeLayer && (
            <div className="rounded-2xl border border-[#DCE6D9] bg-white p-5 space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4E6B57]">
                  Editing Layer: {activeLayer.name}
                </h3>
              </div>

              {activeLayer.texts.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#344E3D]">
                    Text Elements
                  </p>
                  {activeLayer.texts.map((t) => (
                    <input
                      key={`${activeLayer.id}-txt-${t.index}`}
                      type="text"
                      value={t.value}
                      onChange={(e) =>
                        handleTextChange(
                          activeLayer.id,
                          t.index,
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-[#DCE6D9] bg-[#FBFDF9] px-3 py-2 text-sm text-[#14331F] focus:border-[#1B6B3A] focus:outline-none"
                    />
                  ))}
                </div>
              )}

              {activeLayer.colors.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#344E3D]">
                    Layer Color Restyling
                  </p>
                  {activeLayer.colors.map((colorHex) => (
                    <div
                      key={`${activeLayer.id}-color-${colorHex}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EDF3EB] bg-[#FBFDF9] px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded border border-[#DCE6D9]"
                          style={{ backgroundColor: colorHex }}
                        />
                        <span className="font-mono text-xs text-[#344E3D]">
                          {colorHex}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {SWATCHES.map((swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            aria-label={`Set color ${swatch}`}
                            onClick={() =>
                              handleReplaceColor(
                                activeLayer.id,
                                colorHex,
                                swatch
                              )
                            }
                            className="h-5 w-5 rounded border border-[#CBD8C7] transition-transform hover:scale-110 cursor-pointer"
                            style={{ backgroundColor: swatch }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
