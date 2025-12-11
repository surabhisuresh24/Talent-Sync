// src/components/GlimpseOfLakshya.tsx
import { useEffect, useState, useRef } from "react";
import type { CSSProperties } from "react";
import { api } from "../lib/api";

/* ---------- TYPES ---------- */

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

type OverlayTextStyle = {
  fontFamily: FontFamilyOption;
  fontSize: number;
  fontWeight: "normal" | "bold";
  italic: boolean;
  color: string;
};

type GlimpseItem = {
  id: number;

  // LEFT PANEL TEXT (per card)
  left_heading_line1: string;
  left_heading_line2: string;
  left_body: string;

  // overlay text inside media
  label1: string;
  label2: string;

  // media
  image_url?: string;
  image_external_url?: string;
  video_url?: string;
  video_external_url?: string;

  overlay_style?: OverlayTextStyle;
  card_width?: number; // unused
  card_height?: number; // px

  display_order: number;
};

/* ---------- DEFAULTS ---------- */

const defaultOverlayStyle: OverlayTextStyle = {
  fontFamily: "system",
  fontSize: 12,
  fontWeight: "normal",
  italic: false,
  color: "#ffffff",
};

const DEFAULT_LEFT_HEADING_1 = "Today's Lakshyan";
const DEFAULT_LEFT_HEADING_2 = "Tomorrow's Leader";
const DEFAULT_LEFT_BODY =
  "Join a dynamic crew driven by passion and purpose. If you thrive in a high-octane, ever-evolving environment…";

/* ---------- UTIL ---------- */

function overlayStyleToCss(style?: OverlayTextStyle): CSSProperties {
  const s = style || defaultOverlayStyle;
  return {
    fontFamily: s.fontFamily === "system" ? "inherit" : s.fontFamily,
    fontSize: `${s.fontSize}px`,
    fontWeight: s.fontWeight,
    fontStyle: s.italic ? "italic" : "normal",
    color: s.color,
  };
}

function isYouTube(url?: string): boolean {
  if (!url) return false;
  return url.includes("youtube.com") || url.includes("youtu.be");
}

function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    let videoId = "";

    if (u.hostname.includes("youtu.be")) {
      // https://youtu.be/VIDEO_ID
      videoId = u.pathname.replace("/", "");
    } else if (u.hostname.includes("youtube.com")) {
      // https://www.youtube.com/watch?v=VIDEO_ID
      videoId = u.searchParams.get("v") || "";
      // also support /embed/VIDEO_ID
      if (!videoId && u.pathname.startsWith("/embed/")) {
        videoId = u.pathname.replace("/embed/", "");
      }
    }

    if (!videoId) return null;
    return `https://www.youtube.com/embed/${videoId}?rel=0&controls=1`;
  } catch {
    return null;
  }
}

/* ---------- COMPONENT ---------- */

export default function GlimpseOfLakshya() {
  const [items, setItems] = useState<GlimpseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // store video elements so we can pause them when card loses focus/hover
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await api.cms.getGlimpse();
        const list = (data || []) as GlimpseItem[];

        list.sort((a, b) => a.display_order - b.display_order);

        const enhanced = list.map((it) => ({
          ...it,
          left_heading_line1:
            it.left_heading_line1 || DEFAULT_LEFT_HEADING_1,
          left_heading_line2:
            it.left_heading_line2 || DEFAULT_LEFT_HEADING_2,
          left_body: it.left_body || DEFAULT_LEFT_BODY,
          overlay_style: it.overlay_style || defaultOverlayStyle,
        }));

        setItems(enhanced);

        // default: middle card active
        if (enhanced.length > 0) {
          const middle = Math.floor(enhanced.length / 2);
          setActiveIndex(middle);
        }
      } catch (err) {
        console.error("Failed to load glimpse section:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // When active card changes, pause & reset all other videos
  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx !== activeIndex && !video.paused) {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [activeIndex]);

  if (loading) return null;
  if (items.length === 0) return null;

  const activeItem = items[activeIndex] || items[0];

  const resetToDefaultDesktop = () => {
    if (!items.length) return;
    const middle = Math.floor(items.length / 2);
    setActiveIndex(middle);
  };

  /* ---------- MOBILE ARROW LOGIC: STRICT 1-STEP ---------- */

  const handlePrevMobile = () => {
    setActiveIndex((prev) => {
      if (items.length === 0) return prev;
      return Math.max(prev - 1, 0);
    });
  };

  const handleNextMobile = () => {
    setActiveIndex((prev) => {
      if (items.length === 0) return prev;
      const last = items.length - 1;
      return Math.min(prev + 1, last);
    });
  };

  /* ---------- MEDIA RENDER (RESPONSIVE / FULL CARD) ---------- */

  const renderMedia = (item: GlimpseItem, index: number) => {
    // container that always fills the card and keeps media responsive
    const wrap = (child: JSX.Element) => (
      <div className="w-full h-full flex">
        <div className="w-full h-full">{child}</div>
      </div>
    );

    // VIDEO
    if (item.video_url || item.video_external_url) {
      if (isYouTube(item.video_external_url)) {
        const embedUrl = getYouTubeEmbedUrl(item.video_external_url);
        if (!embedUrl) {
          return wrap(
            <div className="w-full h-full bg-gray-700" />
          );
        }

        return wrap(
          <iframe
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={item.label1 || "Glimpse video"}
          />
        );
      }

      // normal video file (uploaded or external)
      return wrap(
        <video
          ref={(el) => (videoRefs.current[index] = el)}
          src={item.video_url || item.video_external_url}
          className="w-full h-full object-cover"
          controls
          playsInline
        />
      );
    }

    // IMAGE
    if (item.image_external_url) {
      return wrap(
        <img
          src={item.image_external_url}
          className="w-full h-full object-cover"
          alt={item.label1 || "Glimpse"}
        />
      );
    }
    if (item.image_url) {
      return wrap(
        <img
          src={item.image_url}
          className="w-full h-full object-cover"
          alt={item.label1 || "Glimpse"}
        />
      );
    }

    // fallback
    return wrap(
      <div className="w-full h-full bg-gray-600" />
    );
  };

  // one common height to keep stack consistent in mobile
  const baseMobileCardHeight =
    (items[0]?.card_height && items[0].card_height > 0
      ? items[0].card_height
      : 260) + 10;

  return (
    <section
      id="glimpse-of-lakshya"
      className="py-20 px-4 lg:px-40"
      style={{ backgroundColor: "#00497a" }}
    >
      <div className="max-w-full">
        {/* MAIN HEADING */}
        <h2
          className="text-4xl lg:text-5xl font-light mb-12 animate-fadeIn"
          style={{
            color: "#9cc4e0",
            fontWeight: 300,
            letterSpacing: "0.02em",
          }}
        >
          Glimpse of Lakshya
        </h2>

        <div className="flex flex-col lg:flex-row gap-8 items-stretch">
          {/* LEFT PANEL – active-card text */}
          <div className="w-full lg:w-1/4 space-y-4 animate-slideInLeft pt-2">
            <h3
              style={{
                fontSize: "1.75rem",
                color: "#ffffff",
                fontWeight: 300,
                lineHeight: "1.4",
              }}
            >
              {activeItem.left_heading_line1}
              <br />
              {activeItem.left_heading_line2}
            </h3>

            <p
              style={{
                color: "#b0d0e5",
                fontSize: "0.9rem",
                lineHeight: "1.7",
              }}
            >
              {activeItem.left_body}
            </p>
          </div>

          {/* ---------- DESKTOP: HORIZONTAL ROW ---------- */}
          <div
            className="hidden lg:flex flex-1 flex-row gap-4 items-end animate-slideInRight"
            onMouseLeave={resetToDefaultDesktop}
          >
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              const cardHeight =
                item.card_height && item.card_height > 0
                  ? item.card_height
                  : 260;

              const media = renderMedia(item, index);

              return (
                <div
                  key={item.id}
                  tabIndex={0}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  className={
                    "relative rounded-[26px] overflow-hidden transition-all duration-500 cursor-pointer " +
                    (isActive ? "shadow-2xl" : "shadow-md")
                  }
                  style={{
                    flex: isActive ? 2.4 : 1,
                    minWidth: 0,
                    height: `${cardHeight}px`,
                    transform: isActive ? "scale(1.06)" : "scale(0.9)",
                    transformOrigin: "center bottom",
                    opacity: isActive ? 1 : 0.6,
                    filter: isActive ? "none" : "brightness(0.85)",
                    zIndex: isActive ? 2 : 1,
                  }}
                >
                  {media}

                  {/* OVERLAY TEXT */}
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <p
                      style={{
                        ...overlayStyleToCss(item.overlay_style),
                        textShadow: "0 2px 4px rgba(0,0,0,0.8)",
                      }}
                    >
                      {item.label1}
                      {item.label2 && (
                        <>
                          <br />
                          {item.label2}
                        </>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ---------- MOBILE: CENTER STACK + UP/DOWN ARROWS ---------- */}
          <div className="lg:hidden flex-1 animate-slideInRight mt-6">
            {/* Up arrow */}
            <div className="flex justify-center mb-2">
              <button
                type="button"
                onClick={handlePrevMobile}
                disabled={activeIndex === 0}
                className="w-8 h-8 rounded-full border border-[#7fd3ff]/60 flex items-center justify-center text-[#7fd3ff] disabled:opacity-30 disabled:border-[#7fd3ff]/20"
              >
                <span className="text-xs leading-none">▲</span>
              </button>
            </div>

            {/* Stack of cards */}
            <div
              className="relative flex items-center justify-center"
              style={{ height: baseMobileCardHeight + 120 }}
            >
              {items.map((item, index) => {
                const isActive = index === activeIndex;
                const media = renderMedia(item, index);

                const offset = index - activeIndex; // -1, 0, 1...
                const translateY = offset * 70;
                const scale = isActive ? 1.0 : 0.9;
                const opacity = isActive ? 1 : 0.55;
                const zIndex =
                  index === activeIndex ? 3 : index < activeIndex ? 2 : 1;

                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveIndex(index)}
                    className="absolute rounded-[24px] overflow-hidden cursor-pointer transition-all duration-500"
                    style={{
                      width: "78%",
                      height: baseMobileCardHeight,
                      left: "50%",
                      top: "50%",
                      transform: `translate(-50%, -50%) translateY(${translateY}px) scale(${scale})`,
                      opacity,
                      boxShadow: isActive
                        ? "0 18px 45px rgba(0,0,0,0.55)"
                        : "0 10px 28px rgba(0,0,0,0.35)",
                      zIndex,
                    }}
                  >
                    {media}

                    {/* OVERLAY TEXT */}
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p
                        style={{
                          ...overlayStyleToCss(item.overlay_style),
                          textShadow: "0 2px 4px rgba(0,0,0,0.8)",
                        }}
                      >
                        {item.label1}
                        {item.label2 && (
                          <>
                            <br />
                            {item.label2}
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Down arrow */}
            <div className="flex justify-center mt-2">
              <button
                type="button"
                onClick={handleNextMobile}
                disabled={activeIndex === items.length - 1}
                className="w-8 h-8 rounded-full border border-[#7fd3ff]/60 flex items-center justify-center text-[#7fd3ff] disabled:opacity-30 disabled:border-[#7fd3ff]/20"
              >
                <span className="text-xs leading-none">▼</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
