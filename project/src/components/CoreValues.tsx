// src/components/CoreValues.tsx
import { useEffect, useState, useRef, type CSSProperties } from "react";
import {
  Users,
  Handshake,
  Shield,
  Trophy,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */

type CoreValueFromApi = {
  id: number;

  title?: string;
  description?: string;
  icon?: string;
  display_order?: number;

  letter?: string;
  line1?: string;
  line2?: string;

  icon_url?: string;
  icon_size?: number;

  letter_font_family?: string;
  letter_font_size?: number;
  letter_color?: string;
  letter_bold?: boolean;
  letter_italic?: boolean;

  text_font_family?: string;
  text_font_size?: number;
  text_color?: string;
  text_bold?: boolean;
  text_italic?: boolean;
};

type DisplayValue = CoreValueFromApi & {
  letter_resolved: string;
  line1_resolved: string;
  line2_resolved: string;
};

/* ---------- FALLBACK ICON MAP ---------- */

const ICON_MAP: Record<string, LucideIcon> = {
  users: Users,
  user: Users,
  handshake: Handshake,
  shield: Shield,
  trophy: Trophy,
  lightbulb: Lightbulb,
  default: Users,
};

/* ---------- FALLBACK VALUES (PRIDE) ---------- */

const FALLBACK_VALUES: DisplayValue[] = [
  {
    id: 1,
    title: "Passion Towards Work",
    letter_resolved: "P",
    line1_resolved: "Passion",
    line2_resolved: "Towards Work",
  } as DisplayValue,
  {
    id: 2,
    title: "Respect for People",
    letter_resolved: "R",
    line1_resolved: "Respect for",
    line2_resolved: "People",
  } as DisplayValue,
  {
    id: 3,
    title: "Integrity in Every Transaction",
    letter_resolved: "I",
    line1_resolved: "Integrity in Every",
    line2_resolved: "Transaction",
  } as DisplayValue,
  {
    id: 4,
    title: "Dedication for Results",
    letter_resolved: "D",
    line1_resolved: "Dedication for",
    line2_resolved: "Results",
  } as DisplayValue,
  {
    id: 5,
    title: "Empowerment for Development",
    letter_resolved: "E",
    line1_resolved: "Empowerment for",
    line2_resolved: "Development",
  } as DisplayValue,
];

/* ---------- BACKGROUND ---------- */

const BG_STYLE: CSSProperties = {
  background:
    "linear-gradient(160deg, #022A46 0%, #00355B 40%, #022C50 100%)",
};

/* ---------- FONT DEFAULTS ---------- */

const defaultLetterStyle = {
  fontFamily: "Montserrat, system-ui, sans-serif",
  fontSize: 80,
  color: "#4CA9FF",
  fontWeight: 700,
};

const defaultTextStyle = {
  fontFamily: "Montserrat, system-ui, sans-serif",
  fontSize: 20,
  color: "#D3E6F5",
  fontWeight: 300,
};

/* ---------- HELPERS ---------- */

/**
 * Use admin data first:
 * - letter: item.letter
 * - line1 / line2: item.line1 / item.line2
 * If line1 & line2 are both empty, auto-split title.
 */
function resolveLetterAndLines(item: CoreValueFromApi) {
  const title = (item.title || "").trim();
  const letter = (item.letter || title[0] || "•").toString();

  let line1 = item.line1;
  let line2 = item.line2;

  // Only auto-split if admin did NOT provide line1/line2
  if (!line1 && !line2 && title) {
    const parts = title.split(/\s+/);
    line1 = parts[0] || "";
    line2 = parts.slice(1).join(" ");
  }

  return {
    letter_resolved: letter,
    line1_resolved: line1 || "",
    line2_resolved: line2 || "",
  };
}

function buildFontStyle(
  type: "letter" | "text",
  item: CoreValueFromApi
): CSSProperties {
  const base = type === "letter" ? defaultLetterStyle : defaultTextStyle;

  return {
    fontFamily:
      type === "letter"
        ? item.letter_font_family || base.fontFamily
        : item.text_font_family || base.fontFamily,

    fontSize:
      (type === "letter"
        ? item.letter_font_size
        : item.text_font_size) || base.fontSize,

    color:
      (type === "letter" ? item.letter_color : item.text_color) || base.color,

    fontWeight:
      type === "letter"
        ? item.letter_bold
          ? 700
          : 500
        : item.text_bold
        ? 600
        : 300,

    fontStyle:
      type === "letter"
        ? item.letter_italic
          ? "italic"
          : "normal"
        : item.text_italic
        ? "italic"
        : "normal",
  };
}

function getFallbackIcon(item: CoreValueFromApi): LucideIcon {
  const key = (item.icon || "").toLowerCase();
  return ICON_MAP[key] || ICON_MAP.default;
}

/* ---------- COMPONENT ---------- */

export default function CoreValues() {
  const [values, setValues] = useState<DisplayValue[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Mobile / tablet scroll-ref (for sticky PRIDE line)
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = (await api.cms.getCoreValues()) as CoreValueFromApi[];

        if (Array.isArray(data) && data.length > 0) {
          const sorted = [...data].sort(
            (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
          );

          const mapped = sorted.map((item, index) => ({
            ...item,
            ...resolveLetterAndLines(item),
            id: item.id ?? index,
          }));

          setValues(mapped);
        } else {
          setValues(FALLBACK_VALUES);
        }
      } catch (err) {
        console.error("Failed to load core values:", err);
        setValues(FALLBACK_VALUES);
      }
    };

    load();
  }, []);

  // Scroll-driven highlight for mobile + tablet
  useEffect(() => {
    if (!values || values.length === 0) return;

    const handleScroll = () => {
      if (!mobileScrollRef.current) return;

      const rect = mobileScrollRef.current.getBoundingClientRect();
      const sectionHeight = rect.height || 1;

      const rawProgress = -rect.top / sectionHeight;
      const progress = Math.min(Math.max(rawProgress, 0), 1);

      const index = Math.round(progress * (values.length - 1));
      setActiveIndex(index);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [values]);

  if (!values || values.length === 0) return null;

  const safeActiveIndex = Math.min(activeIndex, values.length - 1);
  const activeValue = values[safeActiveIndex];

  // Full text for PRIDE meaning on mobile / tablet
  const adminFullText = [
    activeValue.line1 ?? "",
    activeValue.line2 ?? "",
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const resolvedFullText = [
    activeValue.line1_resolved,
    activeValue.line2_resolved,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const activeMobileText =
    adminFullText || activeValue.title || resolvedFullText;

  return (
    <section
      id="core-values"
      className="py-8 md:py-24 xl:py-32 px-4"
      style={BG_STYLE}
    >
      <div className="max-w-[1400px] mx-auto">
        {/* ---------- DESKTOP VIEW (ICONS, from xl up) ---------- */}
        <div className="hidden xl:block">
          <h2
            className="text-center mb-20"
            style={{
              fontSize: "clamp(48px, 7vw, 110px)",
              fontWeight: 300,
              background:
                "linear-gradient(to right, #6CB9F0, #8A8AD9, #A06DD0)",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            Core Values
          </h2>

          <div className="flex justify-center gap-12 2xl:gap-16">
            {values.map((value, i) => {
              const letterStyle = buildFontStyle("letter", value);
              const textStyle = buildFontStyle("text", value);

              const line1Text = value.line1 ?? value.line1_resolved;
              const line2Text = value.line2 ?? value.line2_resolved;

              const iconSize = value.icon_size || 55;
              const FallbackIcon = getFallbackIcon(value);

              return (
                <div key={value.id ?? i} className="text-center">
                  {/* Letter + lines */}
                  <div className="flex items-center gap-4 justify-center">
                    <div style={letterStyle}>{value.letter_resolved}</div>
                    <div className="text-left">
                      <p
                        style={{
                          ...textStyle,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {line1Text}
                      </p>
                      <p
                        style={{
                          ...textStyle,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {line2Text}
                      </p>
                    </div>
                  </div>

                  {/* spacing */}
                  <div className="h-8" />

                  {/* glowing dot */}
                  <div
                    className="mx-auto rounded-full"
                    style={{
                      width: 10,
                      height: 10,
                      background: "#8ED3FF",
                      boxShadow: "0 0 12px #8ED3FF",
                    }}
                  />

                  {/* dotted line */}
                  <div
                    className="mx-auto mt-2"
                    style={{
                      width: 2,
                      height: 60,
                      background:
                        "repeating-linear-gradient(#7FC6FF 0px, #7FC6FF 6px, transparent 6px, transparent 12px)",
                    }}
                  />

                  {/* circle + icon */}
                  <div
                    className="mx-auto mt-0 rounded-full flex items-center justify-center"
                    style={{
                      width: 140,
                      height: 140,
                      border: "1px solid rgba(120,180,220,0.6)",
                      boxShadow: "0 0 30px rgba(90,160,220,0.3)",
                    }}
                  >
                    {value.icon_url ? (
                      <img
                        src={value.icon_url}
                        alt="icon"
                        style={{
                          width: iconSize,
                          height: iconSize,
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <FallbackIcon
                        size={iconSize}
                        strokeWidth={1.3}
                        style={{ color: "#6CB9F0" }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ---------- MOBILE + TABLET VIEW (PRIDE STRIP, up to xl) ---------- */}
        <div ref={mobileScrollRef} className="xl:hidden mt-2">
          <div className="sticky top-6 flex flex-col items-center px-2 py-3 bg-transparent">
            {/* Heading */}
            <h2
              className="mb-2 text-center"
              style={{
                fontSize: "clamp(20px, 4vw, 26px)",
                fontWeight: 300,
                background:
                  "linear-gradient(to right, #6CB9F0, #8A8AD9, #A06DD0)",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              Core Values
            </h2>

            {/* Letters P R I D E – responsive sizes and spacing */}
            <div className="flex gap-2 sm:gap-3 md:gap-4 justify-center">
              {values.map((value, idx) => (
                <span
                  key={value.id ?? idx}
                  className="font-semibold tracking-[0.2em] sm:tracking-[0.25em]"
                  style={{
                    fontSize:
                      idx === safeActiveIndex
                        ? "clamp(28px, 6vw, 40px)"
                        : "clamp(22px, 4.5vw, 30px)",
                    color:
                      idx === safeActiveIndex
                        ? "#4CA9FF"
                        : "rgba(5,56,92,0.4)",
                    transition: "color 0.2s ease, font-size 0.2s ease",
                  }}
                >
                  {value.letter_resolved}
                </span>
              ))}
            </div>

            {/* Meaning text that changes with scroll / activeIndex */}
            <p
              className="mt-3 text-center px-3 text-sm sm:text-base md:text-lg"
              style={buildFontStyle("text", activeValue)}
            >
              {activeMobileText}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
