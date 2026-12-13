import { useState } from "react";

interface ProductVisualProps {
  imageUrl?: string;
  name: string;
  category: string;
  className?: string;
}

export function ProductVisual({
  imageUrl,
  name,
  category,
  className = "",
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const normalized = category.toLowerCase();
  const isFruit = normalized.includes("fruit");
  const isPantry = normalized.includes("pantry") || normalized.includes("spice");

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F2F6EE] via-[#E8F0E3] to-[#DCE8D7] p-6 text-[#1B6B3A] ${className}`}
      aria-label={`${name} botanical illustration`}
    >
      <svg
        viewBox="0 0 120 90"
        className="h-24 w-32"
        fill="none"
        aria-hidden="true"
      >
        {isPantry ? (
          <>
            <rect
              x="38"
              y="26"
              width="44"
              height="48"
              rx="10"
              fill="#FFFFFF"
              stroke="#1B6B3A"
              strokeWidth="2"
            />
            <rect
              x="44"
              y="16"
              width="32"
              height="10"
              rx="3"
              fill="#14331F"
            />
            <rect
              x="46"
              y="40"
              width="28"
              height="20"
              rx="4"
              fill="#E7F2E4"
            />
            <circle cx="60" cy="50" r="5" fill="#1B6B3A" />
          </>
        ) : isFruit ? (
          <>
            <circle
              cx="60"
              cy="52"
              r="24"
              fill="#FFFFFF"
              stroke="#1B6B3A"
              strokeWidth="2"
            />
            <path
              d="M60 28 C64 16, 76 14, 80 20 C74 28, 66 30, 60 28 Z"
              fill="#1B6B3A"
            />
            <path
              d="M60 28 L57 18"
              stroke="#14331F"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M60 18 C78 28, 86 50, 60 74 C34 50, 42 28, 60 18 Z"
              fill="#FFFFFF"
              stroke="#1B6B3A"
              strokeWidth="2"
            />
            <path
              d="M60 26 L60 72 M60 44 L70 36 M60 54 L49 46"
              stroke="#1B6B3A"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      <span className="mt-2 font-mono text-[11px] tracking-wide text-[#476350]">
        {category}
      </span>
    </div>
  );
}
