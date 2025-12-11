import { useEffect, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "../lib/api";

/* ---------- TEXT STYLE TYPES / HELPERS (match editor) ---------- */

type FontFamilyOption =
  | "system"
  | "Fira Sans Light Regular"
  | "Fira Sans SemiBold Regular"
  | "Helvetica Light Regular"
  | "Helvetica Regular"
  | "Lato Light Regular"
  | "Lato Regular"
  | "Montserrat Bold"
  | "Montserrat ExtraLight Regular"
  | "Montserrat Thin Italic"
  | "Montserrat Light Regular"
  | "Montserrat Medium Regular"
  | "Montserrat Regular"
  | "Montserrat SemiBold Regular"
  | "Montserrat Thin Regular"
  | "Myriad Pro Regular";

type TextStyle = {
  fontFamily: FontFamilyOption;
  fontSize: number; // px
  fontWeight: "normal" | "bold";
  italic: boolean;
  color: string;
};

const defaultTextStyle: TextStyle = {
  fontFamily: "system",
  fontSize: 16,
  fontWeight: "normal",
  italic: false,
  color: "#003057",
};

const ensureTextStyle = (style?: TextStyle): TextStyle => ({
  ...defaultTextStyle,
  ...(style || {}),
});

const styleToCss = (style?: TextStyle): CSSProperties => {
  const full = ensureTextStyle(style);
  return {
    fontFamily: full.fontFamily === "system" ? "inherit" : full.fontFamily,
    fontSize: `${full.fontSize}px`,
    fontWeight: full.fontWeight,
    fontStyle: full.italic ? "italic" : "normal",
    color: full.color || "#000000",
  };
};

/* ---------- PERK TYPE ---------- */

interface Perk {
  id: string | number;
  title: string;
  description: string;
  icon: string; // image URL from backend
  display_order?: number;
  title_style?: TextStyle;
  description_style?: TextStyle;
  icon_size?: number;
}

/* ---------- SHARED CARD (same visual for desktop & mobile) ---------- */

function PerkCard({ perk, isActive }: { perk: Perk; isActive: boolean }) {
  const iconSize = perk.icon_size ?? 40;
  const titleStyle = styleToCss(perk.title_style);
  const descStyle = styleToCss(perk.description_style);

  return (
    <div className="relative flex flex-col items-center">
      {/* ICON + DOT GROUP */}
      <div className="relative flex flex-col items-center">
        {/* ICON CIRCLE (unchanged design) */}
        <div
          className="flex items-center justify-center w-28 h-28 rounded-full border transition-all duration-300"
          style={{
            backgroundColor: isActive ? "#005A8D" : "#D3E8F4",
            borderColor: "#A4C9E0",
            boxShadow: isActive
              ? "0 18px 40px rgba(0,0,0,0.18)"
              : "0 4px 10px rgba(0,0,0,0.06)",
            transform: isActive ? "scale(1.07)" : "scale(1)",
          }}
        >
          {perk.icon && (
            <img
              src={perk.icon}
              alt={perk.title}
              className="object-contain"
              style={{
                width: iconSize,
                height: iconSize,
                // white icon only when active – same as your original code
                filter: isActive ? "brightness(0) invert(1)" : "none",
              }}
            />
          )}
        </div>

        {/* GAP between icon and dot */}
        <div className="h-3" />

        {/* SMALL CONNECTOR DOT */}
        <div
          className="w-4 h-4 rounded-full border-4 border-white transition-all duration-300"
          style={{
            backgroundColor: isActive ? "#005A8D" : "#CBE4F2",
            boxShadow: isActive ? "0 3px 6px rgba(0,0,0,0.35)" : "none",
          }}
        />

        {/* GAP between dot and card/text */}
        <div className="h-6" />
      </div>

      {/* CARD CONTENT */}
      <div
        className={[
          "text-center transition-all duration-300 max-w-xs rounded-[32px] px-10 pt-10 pb-10",
          isActive
            ? "bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)] border border-[#EEF2F7] -mt-14"
            : "bg-transparent border border-transparent mt-4",
        ].join(" ")}
      >
        <h3 className="mb-3 leading-snug" style={titleStyle}>
          {perk.title}
        </h3>
        <p className="leading-relaxed" style={descStyle}>
          {perk.description}
        </p>
      </div>
    </div>
  );
}

/* ---------- MAIN COMPONENT ---------- */

export default function PerksAndBenefits() {
  const [perks, setPerks] = useState<Perk[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number>(1);

  useEffect(() => {
    fetchPerks();
  }, []);

  async function fetchPerks() {
    try {
      const data = await api.cms.getPerks();
      const list: Perk[] = Array.isArray(data) ? data : [];

      const normalized = list
        .map((item) => ({
          ...item,
          title_style: ensureTextStyle(item.title_style as TextStyle),
          description_style: ensureTextStyle(
            item.description_style as TextStyle
          ),
          icon_size: item.icon_size ?? 40,
        }))
        .sort(
          (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
        );

      setPerks(normalized);

      if (normalized.length > 1) setActiveIndex(1);
      else if (normalized.length > 0) setActiveIndex(0);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !perks.length) return null;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev <= 0 ? 0 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev >= perks.length - 1 ? perks.length - 1 : prev + 1
    );
  };

  return (
    <section
      id="perks-and-benefits"
      className="py-20 bg-gradient-to-b from-white to-blue-50"
    >
      <div className="container mx-auto px-6">
        <h2 className="text-4xl lg:text-5xl font-bold text-center mb-16 text-gray-800">
          Perks &amp; Benefits
        </h2>

        {/* DESKTOP / TABLET (original grid behaviour) */}
        <div
          className="relative max-w-6xl mx-auto hidden md:block"
          onMouseLeave={() => {
            if (perks.length > 1) setActiveIndex(1);
          }}
        >
          {/* Horizontal line behind icons */}
          <div className="pointer-events-none absolute left-0 right-0 top-[115px] h-px bg-gradient-to-r from-transparent via-blue-100 to-transparent" />

          <div className="relative grid gap-10 md:grid-cols-4">
            {perks.map((perk, index) => (
              <div
                key={perk.id}
                className="relative flex flex-col items-center cursor-pointer"
                onMouseEnter={() => setActiveIndex(index)}
              >
                <PerkCard perk={perk} isActive={index === activeIndex} />
              </div>
            ))}
          </div>
        </div>

        {/* MOBILE: card with LEFT / RIGHT arrows (horizontal) */}
        <div className="md:hidden max-w-xs mx-auto">
          <div className="flex items-center justify-center gap-3">
            {/* Left arrow */}
            <button
              type="button"
              onClick={handlePrev}
              disabled={activeIndex === 0}
              className="w-8 h-8 rounded-full border border-sky-400 flex items-center justify-center text-sky-700 disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>

            {/* Active card */}
            <div className="flex-1">
              <PerkCard perk={perks[activeIndex]} isActive={true} />
            </div>

            {/* Right arrow */}
            <button
              type="button"
              onClick={handleNext}
              disabled={activeIndex === perks.length - 1}
              className="w-8 h-8 rounded-full border border-sky-400 flex items-center justify-center text-sky-700 disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
