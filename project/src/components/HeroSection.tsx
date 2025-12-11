// src/components/HeroSection.tsx
import { useEffect, useState, useRef } from "react";
import type { CSSProperties } from "react";
import { api } from "../lib/api";

// ======================
// Types
// ======================

type NavItem = {
  id: string;
  label: string;
  targetId: string;
  href?: string;
};

type TextStyle = {
  fontFamily: string;
  fontSize: number;
  fontWeight: "normal" | "bold";
  italic: boolean;
  color: string;
};

type AlignOption = "left" | "center";

type HeroData = {
  logo_url?: string;
  logo_width?: number;
  logo_height?: number;

  background_image?: string;
  background_image_desktop?: string;
  background_image_mobile?: string;

  logo_align?: AlignOption;
  nav_align?: AlignOption;
  content_align?: AlignOption;
  search_bar_max_width?: number;

  nav_items: NavItem[];

  title: string;
  title_highlight?: string;
  title_highlight_bg?: string;
  title_highlight_text_color?: string;

  subtitle: string;
  search_placeholder: string;
  search_description: string;
  cta_text: string;
  cta_link: string;

  title_style: TextStyle;
  title_highlight_style: TextStyle;
  subtitle_style: TextStyle;
  search_placeholder_style: TextStyle;
  search_description_style: TextStyle;
  cta_style: TextStyle;
  nav_item_style: TextStyle;
};

// ======================
// Helper
// ======================

function textStyleToCss(style?: TextStyle): CSSProperties {
  if (!style) return {};
  return {
    fontFamily: style.fontFamily === "system" ? "inherit" : style.fontFamily,
    fontSize: style.fontSize ? `${style.fontSize}px` : undefined,
    fontWeight: style.fontWeight,
    fontStyle: style.italic ? "italic" : "normal",
    color: style.color || undefined,
  };
}

function normalizeLabel(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\s+/g, " ")
    .trim();
}

// ======================
// Component
// ======================

export default function HeroSection() {
  const [hero, setHero] = useState<HeroData | null>(null);

  const [navScale, setNavScale] = useState(1);
  const navOuterRef = useRef<HTMLDivElement | null>(null);
  const navInnerRef = useRef<HTMLDivElement | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const loadHero = async () => {
      try {
        const data = await api.cms.getHero();
        setHero(data || null);
      } catch (err) {
        console.error("Failed to load hero", err);
      }
    };
    loadHero();
  }, []);

  useEffect(() => {
    const recalcScale = () => {
      if (!navOuterRef.current || !navInnerRef.current) return;

      const outerWidth = navOuterRef.current.clientWidth;
      const innerWidth = navInnerRef.current.scrollWidth;

      const scale = Math.min(1, outerWidth / innerWidth);
      setNavScale(scale <= 0 ? 1 : scale);
    };

    recalcScale();
    window.addEventListener("resize", recalcScale);
    return () => window.removeEventListener("resize", recalcScale);
  }, [hero?.nav_items, hero?.nav_item_style]);

  if (!hero) return null;

  // Background images
  const fallback = "/Career Pagecover.png";
  const desktopImage =
    hero.background_image_desktop || hero.background_image || fallback;
  const mobileImage =
    hero.background_image_mobile ||
    hero.background_image ||
    hero.background_image_desktop ||
    fallback;

  const logoAlign: AlignOption = hero.logo_align || "left";
  const navAlign: AlignOption = hero.nav_align || "left";
  const contentAlign: AlignOption = hero.content_align || "left";

  const searchMaxWidth = hero.search_bar_max_width || 360;

  const logoContainerClass =
    logoAlign === "center" ? "items-center text-center" : "items-start text-left";

  const navJustifyClass =
    navAlign === "center" ? "justify-center" : "justify-start";

  // ================================
  // RENDER TITLE — mobile optimized
  // ================================

  const renderTitle = () => {
    const highlightText = hero.title_highlight || "";

    // ⚠️ Your pill EXACTLY as you gave it
    const highlightPill = (
      <span
        style={{
          ...textStyleToCss(hero.title_highlight_style),
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60px",
          lineHeight: "60px",
          padding: "8px 24px",
          borderRadius: "16px",
          backgroundColor: hero.title_highlight_bg || "#ffc531",
          color: hero.title_highlight_text_color || "#ffffff",
          whiteSpace: "nowrap",
          boxShadow: "0 4px 8px rgba(0,0,0,0.08)",
        }}
      >
        {highlightText}
      </span>
    );

    return (
      <div className="leading-snug text-[#003057] space-y-1 sm:space-y-2">
        {/* Adjusted mobile font size so line fits above the fold */}
        <h1
          className="text-[22px] sm:text-[28px] leading-tight font-bold"
          style={textStyleToCss(hero.title_style)}
        >
          Grow your career with
        </h1>

        <h1
          className="text-[22px] sm:text-[28px] leading-tight font-bold flex flex-wrap items-center gap-2 sm:gap-3"
          style={textStyleToCss(hero.title_style)}
        >
          <span>India&apos;s</span>
          {highlightPill}
        </h1>

        <h1
          className="text-[22px] sm:text-[28px] leading-tight font-bold"
          style={textStyleToCss(hero.title_style)}
        >
          Commerce Institute
        </h1>

        {hero.subtitle && (
          <p
            className="mt-1 sm:mt-3 text-[13px] sm:text-[16px]"
            style={textStyleToCss(hero.subtitle_style)}
          >
            {hero.subtitle}
          </p>
        )}
      </div>
    );
  };

  const logoStyle: CSSProperties = {
    maxWidth: hero.logo_width ? `${hero.logo_width}px` : "200px",
    maxHeight: hero.logo_height ? `${hero.logo_height}px` : "44px",
    objectFit: "contain",
  };

  const navBaseTextStyle = { ...textStyleToCss(hero.nav_item_style) };
  delete (navBaseTextStyle as any).color;

  // ============================================
  // NAV CLICK HANDLER
  // ============================================

  const handleNavClick = (item: NavItem) => {
    const label = normalizeLabel(item.label);

    const map: Record<string, string> = {
      "why join us": "what-makes-us-different",
      "glimpse of lakshya": "glimpse-of-lakshya",
      glimpse: "glimpse-of-lakshya",
      "core values": "core-values",
      "meet our leaders": "meetourleaders",
      "meet our leader": "meetourleaders",
      "perks and benefits": "perks-and-benefits",
      "life at lakshya": "life-at-lakshya",
      "lakshyans at work": "lakshyans-at-work",
      "join us": "jobs-section",
      "know more about us": "know-more-about-us",
    };

    const targetId = map[label] || item.targetId;

    if (targetId) {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setMobileMenuOpen(false);
      return;
    }

    if (item.href) window.location.href = item.href;

    setMobileMenuOpen(false);
  };

  const handleExploreClick = () => {
    document.getElementById("jobs-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ====================================
  // FINAL JSX
  // ====================================

  return (
    <section id="hero-section" className="relative w-full overflow-hidden">
      <picture>
        <source media="(min-width:1024px)" srcSet={desktopImage} />
        <img
          src={mobileImage}
          alt="hero background"
          className="absolute inset-0 w-full h-full object-cover object-bottom"
        />
      </picture>

      <div className="absolute inset-0 bg-[#e2f2ff]/15" />

      {/* MOBILE MENU */}
      {mobileMenuOpen && hero.nav_items?.length > 0 && (
        <div className="md:hidden fixed inset-0 z-30 flex justify-end bg-black/30 backdrop-blur-sm">
          <div className="mt-4 mr-4 bg-white rounded-2xl shadow-lg px-4 py-3 w-56">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[#003057]">Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#003057] text-lg"
              >
                ✕
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {hero.nav_items.map((item) => (
                <button
                  key={item.id}
                  className="px-3 py-2 text-sm rounded-xl text-right text-[#003057] hover:bg-[#003a65] hover:text-white transition-colors"
                  style={navBaseTextStyle}
                  onClick={() => handleNavClick(item)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-4 sm:pt-6 min-h-screen flex flex-col">
        {/* LOGO + NAV */}
        <div className={`flex flex-col gap-3 mb-4 sm:mb-10 ${logoContainerClass}`}>
          <div className="flex items-center justify-between w-full">
            {hero.logo_url && (
              <img src={hero.logo_url} alt="Lakshya Logo" style={logoStyle} />
            )}

            <button
              className="md:hidden flex flex-col justify-between h-5 w-7"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="block h-[2px] w-full rounded-full bg-[#003a65]" />
              <span className="block h-[2px] w-full rounded-full bg-[#003a65]" />
              <span className="block h-[2px] w-full rounded-full bg-[#003a65]" />
            </button>
          </div>

          {/* Desktop nav */}
          <div
            ref={navOuterRef}
            className="w-full mt-1 overflow-hidden hidden md:block"
          >
            <nav
              ref={navInnerRef}
              className={`flex ${navJustifyClass} flex-nowrap gap-4 origin-left`}
              style={{
                transform: `scale(${navScale})`,
                transformOrigin: "left center",
                whiteSpace: "nowrap",
              }}
            >
              {hero.nav_items.map((item) => (
                <button
                  key={item.id}
                  className="inline-flex shrink-0 items-center justify-center px-5 py-2 text-sm font-medium rounded-[10px] bg-[#C8D8EB] text-[#003057] transition-all hover:bg-[#6CAFE2] hover:text-white"
                  style={navBaseTextStyle as CSSProperties}
                  onClick={() => handleNavClick(item)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* TEXT CONTENT */}
        <div className="flex-1 flex items-start md:items-center">
          <div
            className={`space-y-4 max-w-xl text-[#003057] ${
              contentAlign === "center"
                ? "mx-auto text-center"
                : "text-left md:pr-16"
            }`}
          >
            {renderTitle()}

            <div className="pt-1 space-y-3 sm:space-y-4">
              <div className="flex justify-center md:justify-start">
                <button
                  onClick={handleExploreClick}
                  className="flex items-center bg-[#003a65] rounded-full px-4 py-2 shadow-lg w-full"
                  style={{ maxWidth: searchMaxWidth, minHeight: "52px" }}
                >
                  <span className="text-white mr-3 text-lg">🔍</span>
                  <span
                    className="flex-1 text-left text-sm sm:text-base text-white/85"
                    style={textStyleToCss(hero.search_placeholder_style)}
                  >
                    {hero.search_placeholder}
                  </span>
                  {hero.cta_text && (
                    <span
                      className="ml-3 h-8 w-8 bg-white text-[#003a65] rounded-full flex items-center justify-center font-bold text-lg"
                      style={textStyleToCss(hero.cta_style)}
                    >
                      →
                    </span>
                  )}
                </button>
              </div>

              {hero.search_description && (
                <p
                  className="text-xs sm:text-sm"
                  style={textStyleToCss(hero.search_description_style)}
                >
                  {hero.search_description}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
