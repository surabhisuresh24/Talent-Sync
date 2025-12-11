// src/components/LifeAtLakshya.tsx
import { useState, useEffect } from "react";
import { api } from "../lib/api";

type Orientation = "portrait" | "landscape";

interface LifeAtIntro {
  id?: number;
  heading: string;
  description: string;
  primary_button_label: string;
  primary_button_url: string; // kept for backend compatibility
  secondary_button_label: string;
  secondary_button_url: string; // kept for backend compatibility
}

interface LifeMediaItem {
  id: number;
  title?: string;
  image?: string;
  type?: "image" | "video";
  video_url?: string;
  display_order?: number;
  orientation?: Orientation;
  width?: number;
  height?: number;
  featured?: boolean;

  title_font_size?: number;
  title_color?: string;
  title_bold?: boolean;
  title_italic?: boolean;
  title_underline?: boolean;
}

/* ---- defaults / helpers ---- */

const defaultIntro: LifeAtIntro = {
  heading: "Here Growth Meets Belonging!",
  description:
    "At IIC Lakshya, work is a journey of growth, collaboration, and impact where supportive culture and inspiring leaders help you feel valued and bring out your best.",
  primary_button_label: "View More Videos",
  primary_button_url: "",
  secondary_button_label: "View More Photos",
  secondary_button_url: "",
};

const fallbackImages = [
  "/Life at Lakshya 1.png",
  "/Life at Lakshya 2.png",
  "/Life at Lakshya 3.png",
  "/Life at Lakshya 4.png",
];

// YouTube thumbnail helper
const getVideoThumbnailUrl = (url: string): string | null => {
  if (!url) return null;
  const clean = url.trim();

  const match = clean.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([^&?/]+)/i
  );
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
  }
  return null;
};

// Static fallback list used ONLY if the CMS returns no items at all
const buildFallbackMedia = (): LifeMediaItem[] =>
  fallbackImages.map((src, index) => ({
    id: index + 1,
    title: "Life at Lakshya",
    image: src,
    type: "image" as const,
    display_order: index,
    orientation: "landscape" as Orientation,
    width: 400,
    height: 225,
    featured: true,
  }));

// HARD-CODED gallery routes
const VIDEO_GALLERY_LINK = "/gallery/videos";
const PHOTO_GALLERY_LINK = "/gallery/photos";

// helper to integrate with your custom Router (pushState + popstate)
const navigate = (url: string) => {
  if (!url) return;

  if (url.startsWith("/")) {
    window.history.pushState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  } else {
    window.open(url, "_blank");
  }
};

export default function LifeAtLakshya() {
  const [intro, setIntro] = useState<LifeAtIntro | null>(null);
  const [media, setMedia] = useState<LifeMediaItem[]>([]);
  const [angle, setAngle] = useState(0); // desktop rotation
  const [mobileIndex, setMobileIndex] = useState(0); // mobile main card index

  /* --------- load intro + media from CMS --------- */
  useEffect(() => {
    const load = async () => {
      // 1) INTRO
      try {
        if (api.cms.getLifeAtLakshyaIntro) {
          const introData = await api.cms.getLifeAtLakshyaIntro();
          if (introData) {
            setIntro({
              ...defaultIntro,
              ...introData,
            });
          } else {
            setIntro(defaultIntro);
          }
        } else {
          setIntro(defaultIntro);
        }
      } catch (err) {
        console.warn(
          "LifeAtLakshya intro API failed, using default intro:",
          err
        );
        setIntro(defaultIntro);
      }

      // 2) MEDIA
      try {
        const mediaData = await api.cms.getLifeAtLakshya();
        const rawMedia: any[] = Array.isArray(mediaData) ? mediaData : [];

        let normalized: LifeMediaItem[];

        if (rawMedia.length === 0) {
          normalized = buildFallbackMedia();
        } else {
          normalized = rawMedia
            .map(
              (m: any, idx: number): LifeMediaItem => ({
                id: m.id ?? idx + 1,
                title: m.title,
                image: m.image,
                type: (m.type as "image" | "video") || "image",
                video_url: m.video_url,
                display_order: m.display_order ?? idx,
                orientation: (m.orientation as Orientation) || "landscape",
                width: m.width ?? 400,
                height: m.height ?? 225,
                featured: !!m.featured,
                title_font_size: m.title_font_size,
                title_color: m.title_color,
                title_bold: m.title_bold,
                title_italic: m.title_italic,
                title_underline: m.title_underline,
              })
            )
            .sort(
              (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
            );
        }

        setMedia(normalized);
      } catch (err) {
        console.error("Failed to load Life at Lakshya media:", err);
        setMedia(buildFallbackMedia());
      }
    };

    load();
  }, []);

  /* --------- smooth rotation with rAF (desktop gallery) --------- */
  useEffect(() => {
    let frameId: number;

    const animate = () => {
      setAngle((prev) => (prev + 0.01) % (Math.PI * 2));
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Prefer featured items if any, otherwise use all media
  const featuredCandidates = media.filter((m) => m.featured);
  const baseList =
    featuredCandidates.length > 0 ? featuredCandidates : media;

  // Only first 4 are used in the carousel
  const featured = baseList.slice(0, 4);

  // Reset mobile index when items change
  useEffect(() => {
    setMobileIndex(0);
  }, [featured.length]);

  // Auto-slide for mobile carousel (continuous loop)
  useEffect(() => {
    if (featured.length <= 1) return;
    const id = window.setInterval(() => {
      setMobileIndex((prev) => (prev + 1) % featured.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [featured.length]);

  if (!intro) return null;

  const handlePrimaryClick = () => {
    navigate(VIDEO_GALLERY_LINK);
  };

  const handleSecondaryClick = () => {
    navigate(PHOTO_GALLERY_LINK);
  };

  return (
    <section
      id="life-at-lakshya"  // 👈 matches HeroSection scroll target
      className="py-20 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(90deg, rgba(72, 187, 179, 0.15) 0%, rgba(59, 130, 246, 0.1) 100%)",
      }}
    >
      {/* soft glows */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-30 blur-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(72, 187, 179, 0.6) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-30 blur-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(59, 130, 246, 0.6) 0%, transparent 70%)",
        }}
      />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <h2
          className="text-4xl lg:text-5xl font-bold text-center mb-10 sm:mb-16"
          style={{ color: "#2B7A9F" }}
        >
          Life at Lakshya
        </h2>

        <div className="max-w-7xl mx-auto">
          <div
            className="rounded-3xl overflow-hidden shadow-2xl relative"
            style={{
              background:
                "linear-gradient(90deg, #48BBB3 0%, #5B9FD6 50%, #5B9FD6 100%)",
            }}
          >
            <div className="flex flex-col lg:flex-row items-center">
              {/* LEFT: intro text */}
              <div className="w-full lg:w-[45%] p-6 sm:p-8 lg:p-12 space-y-6 text-white relative z-20">
                <div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">
                    {intro.heading}
                  </h3>
                </div>

                <p className="text-white/90 text-sm sm:text-base lg:text-lg leading-relaxed">
                  {intro.description}
                </p>

                {/* DESKTOP: buttons under the text */}
                <div className="hidden lg:flex gap-3 pt-4">
                  <button
                    className="bg-white text-teal-600 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold hover:bg-teal-50 transition-all text-sm sm:text-base"
                    onClick={handlePrimaryClick}
                  >
                    {intro.primary_button_label || "View More Videos"}
                  </button>
                  <button
                    className="bg-teal-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold hover:bg-teal-800 transition-all text-sm sm:text-base"
                    onClick={handleSecondaryClick}
                  >
                    {intro.secondary_button_label || "View More Photos"}
                  </button>
                </div>
              </div>

              {/* DESKTOP: rotating images */}
              <div className="hidden lg:flex lg:w-[55%] relative h-[500px] items-center justify-center z-10 pointer-events-none">
                <div className="relative w-full h-full flex items-center justify-center">
                  {featured.map((item, index) => {
                    const count = featured.length || 1;
                    const step = (Math.PI * 2) / count;
                    const a = angle + index * step;

                    const radiusX = 190;
                    const radiusY = 110;
                    const x = Math.cos(a) * radiusX;
                    const y = Math.sin(a) * radiusY;

                    const depth = (Math.sin(a) + 1) / 2;
                    const scale = 0.85 + depth * 0.35;
                    const opacity = 0.4 + depth * 0.6;
                    const zIndex = 10 + Math.round(depth * 20);

                    const baseWidth = item.width ?? 320;
                    const baseHeight = item.height ?? 200;

                    let src: string | undefined;
                    if (item.type === "video" && item.video_url) {
                      src =
                        getVideoThumbnailUrl(item.video_url) ||
                        item.image ||
                        undefined;
                    } else {
                      src = item.image || undefined;
                    }
                    if (!src) {
                      src = fallbackImages[index % fallbackImages.length];
                    }

                    return (
                      <div
                        key={item.id ?? index}
                        className="absolute will-change-transform"
                        style={{
                          transform: `translate(${x}px, ${y}px) scale(${scale})`,
                          opacity,
                          zIndex,
                          transition:
                            "transform 0.08s linear, opacity 0.08s linear",
                          filter: `drop-shadow(0 12px ${
                            10 + depth * 20
                          }px rgba(0,0,0,0.4))`,
                        }}
                      >
                        <img
                          src={src}
                          alt={item.title || "Life at Lakshya"}
                          className="rounded-3xl border-4 border-white/80 object-cover"
                          style={{
                            width: `${baseWidth}px`,
                            height: `${baseHeight}px`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* MOBILE / TABLET: stacked wheel-style auto-sliding carousel */}
              <div className="lg:hidden w-full pb-8 px-4 sm:px-6">
                <div className="mt-2 mb-4 relative h-40 sm:h-44 flex items-center justify-center overflow-hidden">
                  {[-1, 0, 1].map((slotOffset) => {
                    if (featured.length === 0) return null;

                    const itemIndex =
                      ((mobileIndex + slotOffset) % featured.length +
                        featured.length) %
                      featured.length;
                    const item = featured[itemIndex];

                    const baseWidth = item.width ?? 320;
                    const baseHeight = item.height ?? 200;

                    let src: string | undefined;
                    if (item.type === "video" && item.video_url) {
                      src =
                        getVideoThumbnailUrl(item.video_url) ||
                        item.image ||
                        undefined;
                    } else {
                      src = item.image || undefined;
                    }
                    if (!src) {
                      src =
                        fallbackImages[itemIndex % fallbackImages.length];
                    }

                    const mainWidth = Math.min(baseWidth, 260);
                    const mainHeight = Math.min(baseHeight, 160);

                    const translateX = slotOffset * 80;
                    const scale = slotOffset === 0 ? 1 : 0.85;
                    const opacity = slotOffset === 0 ? 1 : 0.6;
                    const zIndex =
                      slotOffset === 0 ? 3 : slotOffset === -1 ? 2 : 1;

                    return (
                      <div
                        key={`slot-${slotOffset}`}
                        className="absolute rounded-[22px] overflow-hidden bg-black/10"
                        style={{
                          width: mainWidth,
                          height: mainHeight,
                          transform: `translateX(${translateX}px) scale(${scale})`,
                          transition:
                            "transform 0.4s ease, opacity 0.4s ease",
                          opacity,
                          zIndex,
                          boxShadow:
                            slotOffset === 0
                              ? "0 16px 32px rgba(15,23,42,0.45)"
                              : "0 8px 20px rgba(15,23,42,0.25)",
                          border: "4px solid rgba(255,255,255,0.85)",
                        }}
                      >
                        <img
                          src={src}
                          alt={item.title || "Life at Lakshya"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* buttons under the carousel, centered like in the design */}
                <div className="space-y-3 pb-2 flex flex-col items-center">
                  <button
                    className="bg-white text-teal-600 px-8 py-2.5 rounded-full font-semibold hover:bg-teal-50 transition-all text-sm sm:text-base w-[80%] max-w-xs"
                    onClick={handlePrimaryClick}
                  >
                    {intro.primary_button_label || "View More Videos"}
                  </button>
                  <button
                    className="bg-teal-700 text-white px-8 py-2.5 rounded-full font-semibold hover:bg-teal-800 transition-all text-sm sm:text-base w-[80%] max-w-xs"
                    onClick={handleSecondaryClick}
                  >
                    {intro.secondary_button_label || "View More Photos"}
                  </button>
                </div>
              </div>
              {/* end mobile carousel */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
