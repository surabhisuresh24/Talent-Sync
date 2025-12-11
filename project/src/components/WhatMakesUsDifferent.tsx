// src/components/WhatMakesUsDifferent.tsx
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";

type DifferentItem = {
  id: number;
  title: string;
  subtitle?: string;
  description?: string;
  image_url?: string;
  image_external_url?: string;
  video_url?: string;
  video_external_url?: string;
  display_order: number;
};

function isYouTubeUrl(url?: string): boolean {
  if (!url) return false;
  return /youtube\.com|youtu\.be/.test(url);
}

export default function WhatMakesUsDifferent() {
  const [items, setItems] = useState<DifferentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // whole section (used for wheel effect both desktop & mobile widths)
  const sectionRef = useRef<HTMLElement | null>(null);
  // cooldown so trackpad doesn't skip multiple cards
  const lastScrollTimeRef = useRef(0);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.cms.getWhatMakesDifferent();
        const list = (data || []) as DifferentItem[];
        list.sort((a, b) => a.display_order - b.display_order);
        setItems(list);
      } catch (error) {
        console.error("Failed to load What Makes Us Different items:", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // step-by-step card change on scroll (wheel) – works at all breakpoints
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || items.length <= 1) return;

    const handleWheel = (e: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Only react when the section is in the main view area
      const inView =
        rect.top < viewportHeight * 0.8 && rect.bottom > viewportHeight * 0.2;

      if (!inView) return;

      const atFirst = activeIndex === 0;
      const atLast = activeIndex === items.length - 1;

      // HARD THROTTLE so touchpads don't fire multiple steps
      const now = Date.now();
      const cooldown = 650; // ms – adjust if you want faster/slower
      if (now - lastScrollTimeRef.current < cooldown) {
        // we're still in cooldown; swallow scroll while in section
        e.preventDefault();
        return;
      }

      // SCROLL DOWN
      if (e.deltaY > 0) {
        if (!atLast) {
          // go to next card, keep page "locked"
          e.preventDefault();
          lastScrollTimeRef.current = now;
          setActiveIndex((prev) => Math.min(prev + 1, items.length - 1));
        }
        // if already on last card, don't preventDefault → page scrolls normally
        return;
      }

      // SCROLL UP
      if (e.deltaY < 0) {
        if (!atFirst) {
          // go to previous card, keep page "locked"
          e.preventDefault();
          lastScrollTimeRef.current = now;
          setActiveIndex((prev) => Math.max(prev - 1, 0));
        }
        // if already on first card, allow normal scroll up
        return;
      }
    };

    // need passive: false so preventDefault works
    el.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      el.removeEventListener("wheel", handleWheel as EventListener);
    };
  }, [activeIndex, items.length]);

  if (loading || !items.length) {
    return null;
  }

  const renderTitleLines = (title: string) => {
    let line1 = title;
    let line2 = "";

    if (title.includes("\n")) {
      const parts = title.split(/\r?\n/);
      line1 = parts[0] || "";
      line2 = parts.slice(1).join(" ").trim();
    } else if (title.includes("That Matters")) {
      const idx = title.indexOf("That Matters");
      line1 = title.slice(0, idx).trim();
      line2 = "That Matters";
    }

    return { line1, line2 };
  };

  return (
    <section
      id="what-makes-us-different"  // <—— changed from "why-join"
      ref={sectionRef}
      className="min-h-screen py-16 px-4 lg:px-24 overflow-x-hidden"
      style={{ backgroundColor: "#003559" }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading like the design */}
        <h2
          className="animate-fadeIn mb-8 text-4xl lg:text-6xl font-light"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #7FD3FF 0%, #8FA8FF 45%, #B48CFF 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            fontWeight: 300,
            letterSpacing: "0.03em",
          }}
        >
          What Make Us Different
        </h2>

        {/* ---------- DESKTOP / LARGE: horizontal slide effect ---------- */}
        <div className="relative h-[65vh] hidden lg:block">
          {items.map((item, index) => {
            const showVideo = !!item.video_url || !!item.video_external_url;
            const isYouTube = isYouTubeUrl(item.video_external_url);

            const imageSrc =
              item.image_url ||
              item.image_external_url ||
              "/career img 1.png";

            const { line1, line2 } = renderTitleLines(item.title);

            // POSITIONING / ANIMATION (horizontal)
            let translateX = "0%";
            let opacity = 1;
            let zIndex = 1;

            if (index < activeIndex) {
              translateX = "-40%";
              opacity = 0;
              zIndex = 0;
            } else if (index > activeIndex) {
              translateX = "40%";
              opacity = 0;
              zIndex = 0;
            } else {
              translateX = "0%";
              opacity = 1;
              zIndex = 2;
            }

            return (
              <div
                key={item.id}
                className="absolute inset-0 flex items-center"
                style={{
                  transform: `translateX(${translateX})`,
                  opacity,
                  zIndex,
                  transition: "transform 0.5s ease, opacity 0.5s ease",
                }}
              >
                <div className="grid lg:grid-cols-[1.1fr,1fr] gap-10 items-center">
                  {/* LEFT: text block */}
                  <div className="space-y-6">
                    <h3
                      className="font-light leading-tight"
                      style={{
                        fontSize: "3.1rem",
                        fontWeight: 300,
                      }}
                    >
                      {line1 && (
                        <span
                          style={{
                            background:
                              "linear-gradient(to bottom, #7fb3d5 0%, #4a90b8 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                          }}
                        >
                          {line1}
                        </span>
                      )}
                      {line2 && (
                        <>
                          <br />
                          <span
                            style={{
                              background:
                                "linear-gradient(to bottom, #7fb3d5 0%, #4a90b8 100%)",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                              backgroundClip: "text",
                            }}
                          >
                            {line2}
                          </span>
                        </>
                      )}
                    </h3>

                    {/* Divider line */}
                    <div
                      className="w-full h-px"
                      style={{ backgroundColor: "#4a90b8" }}
                    />

                    {/* Subtitle */}
                    {item.subtitle && (
                      <p
                        className="leading-relaxed text-lg max-w-xl"
                        style={{ color: "#e0e7ed" }}
                      >
                        {item.subtitle}
                      </p>
                    )}

                    {/* Description */}
                    {item.description && (
                      <p
                        className="leading-relaxed text-base max-w-xl"
                        style={{ color: "#c8d4dd" }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* RIGHT: media card */}
                  <div className="relative">
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-white/5">
                      {showVideo ? (
                        <>
                          {item.video_external_url && isYouTube ? (
                            <div className="w-full aspect-video">
                              <iframe
                                src={item.video_external_url}
                                title={item.title || "Video"}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <video
                              src={
                                item.video_url || item.video_external_url
                              }
                              className="w-full h-full object-cover"
                              controls
                            />
                          )}
                        </>
                      ) : (
                        <img
                          src={imageSrc}
                          alt={item.title || "What makes us different"}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- MOBILE / SMALL TABLET: vertical slide effect ---------- */}
        <div className="relative h-[75vh] lg:hidden">
          {items.map((item, index) => {
            const showVideo = !!item.video_url || !!item.video_external_url;
            const isYouTube = isYouTubeUrl(item.video_external_url);

            const imageSrc =
              item.image_url ||
              item.image_external_url ||
              "/career img 1.png";

            const { line1, line2 } = renderTitleLines(item.title);

            // POSITIONING / ANIMATION (vertical)
            let translateY = "0%";
            let opacity = 1;
            let zIndex = 1;

            if (index < activeIndex) {
              translateY = "-40%";
              opacity = 0;
              zIndex = 0;
            } else if (index > activeIndex) {
              translateY = "40%";
              opacity = 0;
              zIndex = 0;
            } else {
              translateY = "0%";
              opacity = 1;
              zIndex = 2;
            }

            return (
              <div
                key={item.id}
                className="absolute inset-0 flex items-center"
                style={{
                  transform: `translateY(${translateY})`,
                  opacity,
                  zIndex,
                  transition: "transform 0.5s ease, opacity 0.5s ease",
                }}
              >
                <div className="w-full px-1">
                  <div className="bg-[#003f63] rounded-3xl px-5 py-6 shadow-xl">
                    {/* TITLE */}
                    <h3
                      className="font-light leading-tight mb-3"
                      style={{
                        fontSize: "2rem",
                        fontWeight: 300,
                      }}
                    >
                      {line1 && (
                        <span
                          style={{
                            background:
                              "linear-gradient(to bottom, #7fb3d5 0%, #4a90b8 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                          }}
                        >
                          {line1}
                        </span>
                      )}
                      {line2 && (
                        <>
                          <br />
                          <span
                            style={{
                              background:
                                "linear-gradient(to bottom, #7fb3d5 0%, #4a90b8 100%)",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                              backgroundClip: "text",
                            }}
                          >
                            {line2}
                          </span>
                        </>
                      )}
                    </h3>

                    {/* Divider line */}
                    <div
                      className="w-full h-px mb-4"
                      style={{ backgroundColor: "#4a90b8" }}
                    />

                    {/* TEXT */}
                    {item.subtitle && (
                      <p
                        className="leading-relaxed text-base mb-3"
                        style={{ color: "#e0e7ed" }}
                      >
                        {item.subtitle}
                      </p>
                    )}

                    {item.description && (
                      <p
                        className="leading-relaxed text-sm mb-4"
                        style={{ color: "#c8d4dd" }}
                      >
                        {item.description}
                      </p>
                    )}

                    {/* MEDIA (image / video) */}
                    <div className="rounded-2xl overflow-hidden bg-white/5">
                      {showVideo ? (
                        <>
                          {item.video_external_url && isYouTube ? (
                            <div className="w-full aspect-video">
                              <iframe
                                src={item.video_external_url}
                                title={item.title || "Video"}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <video
                              src={item.video_url || item.video_external_url}
                              className="w-full h-full object-cover"
                              controls
                            />
                          )}
                        </>
                      ) : (
                        <img
                          src={imageSrc}
                          alt={item.title || "What makes us different"}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
