// src/components/LakshyansAtWork.tsx
import { useEffect, useState } from "react";
import { api } from "../lib/api";

type MediaType = "image" | "video";

interface LakshyanItem {
  id: number;
  type: MediaType;
  image_url?: string;
  video_url?: string;
  name: string;
  role?: string;
  testimonial: string;
  display_order?: number;

  card_bg_color?: string;
  card_border_radius?: number;
  card_shadow?: boolean;

  media_height?: number;
  media_border_radius?: number;

  name_color?: string;
  name_font_size?: number;
  role_color?: string;
  role_font_size?: number;
  text_color?: string;
  text_font_size?: number;
}

const defaultCardBg = "#ffffff";

const YT_REGEX =
  /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([^&?/]+)/i;

const getYouTubeEmbedUrl = (url: string): string | null => {
  if (!url) return null;
  const match = url.trim().match(YT_REGEX);
  if (!match || !match[1]) return null;
  return `https://www.youtube.com/embed/${match[1]}`;
};

const isYouTubeUrl = (url?: string) =>
  !!url && /youtu\.be|youtube\.com/i.test(url);

export default function LakshyansAtWork() {
  const [items, setItems] = useState<LakshyanItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.cms.getLakshyansAtWork();
        const list: any[] = Array.isArray(data) ? data : [];

        const normalized: LakshyanItem[] = list
          .map((m: any, idx: number): LakshyanItem => ({
            id: m.id ?? idx + 1,
            type: (m.type as MediaType) || "image",
            image_url: m.image_url,
            video_url: m.video_url,
            name: m.name ?? "",
            role: m.role,
            testimonial: m.testimonial ?? "",
            display_order: m.display_order ?? idx,

            card_bg_color: m.card_bg_color ?? defaultCardBg,
            card_border_radius: m.card_border_radius ?? 32,
            card_shadow: m.card_shadow ?? true,

            media_height: m.media_height ?? 260,
            media_border_radius: m.media_border_radius ?? 24,

            name_color: m.name_color ?? "#1f2933",
            name_font_size: m.name_font_size ?? 22,
            role_color: m.role_color ?? "#4b5563",
            role_font_size: m.role_font_size ?? 15,
            text_color: m.text_color ?? "#4b5563",
            text_font_size: m.text_font_size ?? 14,
          }))
          .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));

        setItems(normalized);
      } catch (err) {
        console.error("Failed to load Lakshyans at Work:", err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // 🔒 Toggle this to show/hide the section
  const HIDE_SECTION = true;

  if (HIDE_SECTION) {
    return null;
  }

  const visibleItems = items.slice(0, 3); // max 3 cards

  const renderVideoMedia = (item: LakshyanItem) => {
    const radius = item.media_border_radius ?? 24;
    const videoUrl = item.video_url;
    if (!videoUrl) return null;

    // YouTube → use embed URL
    if (isYouTubeUrl(videoUrl)) {
      const embed = getYouTubeEmbedUrl(videoUrl);
      if (!embed) return null; // TS now knows `embed` is string below

      return (
        <iframe
          src={embed}
          title={item.name || "Lakshyans at Work video"}
          className="absolute inset-0 w-full h-full"
          style={{ border: "none", borderRadius: radius }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    // Direct MP4 / other video URL
    return (
      <video
        src={videoUrl}
        controls
        className="absolute inset-0 w-full h-full"
        style={{ borderRadius: radius }}
      />
    );
  };

  return (
    <section
      id="work"
      className="relative py-20 md:py-24 bg-[#f5f8fc] overflow-hidden"
    >
      {/* Soft white circular shade behind heading, like the design */}
      <div className="pointer-events-none absolute -top-72 left-1/2 -translate-x-1/2 w-[1200px] h-[1200px] rounded-full bg-white opacity-70 -z-10" />
      <div className="pointer-events-none absolute -top-40 left-0 w-[600px] h-[600px] rounded-full bg-white opacity-40 -z-10" />
      <div className="pointer-events-none absolute -top-40 right-0 w-[600px] h-[600px] rounded-full bg-white opacity-40 -z-10" />

      <div className="container mx-auto px-6">
        {/* Heading styled like the reference */}
        <h2 className="text-center mb-16 md:mb-20 text-4xl md:text-5xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent">
            Lakshyans
          </span>
          <span className="ml-3 bg-gradient-to-r from-purple-500 to-indigo-600 bg-clip-text text-transparent">
            at Work
          </span>
        </h2>

        {loading ? (
          <p className="text-center text-gray-500">Loading testimonials...</p>
        ) : visibleItems.length === 0 ? (
          <p className="text-center text-gray-500">
            No testimonials available.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto items-stretch">
            {visibleItems.map((item, index) => {
              const cardRadius = item.card_border_radius ?? 32;
              const mediaHeight = item.media_height ?? 260;

              const cardClasses = [
                "h-full",
                "transition-all",
                "duration-500",
                "transform",
                "hover:-translate-y-2",
                item.card_shadow !== false
                  ? "shadow-xl hover:shadow-2xl"
                  : "",
              ]
                .filter(Boolean)
                .join(" ");

              const bgColor = item.card_bg_color || defaultCardBg;

              // --- VIDEO CARD (full video) ---
              if (item.type === "video") {
                return (
                  <div
                    key={item.id}
                    className={cardClasses}
                    style={{
                      backgroundColor: bgColor,
                      borderRadius: cardRadius,
                      animationDelay: `${index * 150}ms`,
                    }}
                  >
                    <div className="p-4 md:p-6 h-full flex items-center justify-center">
                      <div
                        className="relative w-full bg-black overflow-hidden"
                        style={{
                          borderRadius: item.media_border_radius ?? 24,
                          // 16:9 aspect ratio to match design
                          aspectRatio: "16 / 9",
                        }}
                      >
                        {renderVideoMedia(item)}
                      </div>
                    </div>
                  </div>
                );
              }

              // --- IMAGE TESTIMONIAL CARD (avatar + text) ---
              return (
                <div
                  key={item.id}
                  className={cardClasses}
                  style={{
                    backgroundColor: bgColor,
                    borderRadius: cardRadius,
                    animationDelay: `${index * 150}ms`,
                  }}
                >
                  <div
                    className="h-full flex flex-col justify-center p-6 md:p-8"
                    style={{ minHeight: mediaHeight }}
                  >
                    <div className="flex items-start gap-4 md:gap-6">
                      {/* Circular avatar on the left */}
                      <div className="relative flex-shrink-0">
                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-[6px] border-[#eaf3ff] overflow-hidden shadow-sm bg-gray-200">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                              No image
                            </div>
                          )}
                        </div>

                        {/* Quote mark like in the design */}
                        <div className="absolute -top-2 -right-3 text-3xl md:text-4xl text-[#f2d9ff] select-none">
                          “
                        </div>
                      </div>

                      {/* Text block on the right */}
                      <div className="flex-1">
                        <h3
                          className="font-bold mb-1"
                          style={{
                            fontSize: `${item.name_font_size ?? 22}px`,
                            color: item.name_color ?? "#1f2933",
                          }}
                        >
                          {item.name}
                        </h3>
                        {item.role && (
                          <p
                            className="mb-3"
                            style={{
                              fontSize: `${item.role_font_size ?? 15}px`,
                              color: item.role_color ?? "#4b5563",
                            }}
                          >
                            {item.role}
                          </p>
                        )}

                        {/* Thin divider line like reference */}
                        <div className="h-px w-full bg-gradient-to-r from-[#e2ecff] to-transparent mb-3" />

                        <p
                          className="leading-relaxed"
                          style={{
                            fontSize: `${item.text_font_size ?? 14}px`,
                            color: item.text_color ?? "#4b5563",
                          }}
                        >
                          {item.testimonial}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
