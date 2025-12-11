import React, { useEffect, useState } from "react";
import { api } from "../lib/api";

type Orientation = "portrait" | "landscape";
type MediaType = "image" | "video";

interface NewsItem {
  id: number;
  title?: string;
  content?: string;
  image?: string;
  video_url?: string;
  type?: MediaType;
  orientation?: Orientation;
  width?: number;
  height?: number;
  is_published?: boolean;
}

const getYouTubeId = (url: string): string | null => {
  if (!url) return null;
  const clean = url.trim();
  const match = clean.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([^&?/]+)/i
  );
  return match && match[1] ? match[1] : null;
};

const getVideoThumbnailUrl = (url: string): string | null => {
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
};

const WhatsNewSection: React.FC = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  // center / highlighted card
  const [activeIndex, setActiveIndex] = useState(0);

  // if a video is playing, rotation stops
  const [activeVideoId, setActiveVideoId] = useState<number | null>(null);

  // to apply admin width/height only on desktop
  const [isDesktop, setIsDesktop] = useState(false);

  // Fetch data
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.cms.getNews();
        const list: any[] = Array.isArray(data) ? data : [];

        const normalized: NewsItem[] = list
          .filter((item) => item.is_published)
          .map((item) => ({
            id: item.id,
            title: item.title,
            content: item.content,
            image: item.image,
            video_url: item.video_url,
            type: (item.type as MediaType) || "image",
            orientation: (item.orientation as Orientation) || "portrait",
            width:
              typeof item.width === "number"
                ? item.width
                : item.width
                ? Number(item.width)
                : 0,
            height:
              typeof item.height === "number"
                ? item.height
                : item.height
                ? Number(item.height)
                : 0,
            is_published: !!item.is_published,
          }));

        setItems(normalized);
        setActiveIndex(0);
      } catch (error) {
        console.error("Failed to load What's New items:", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // Track desktop / mobile to decide when to use admin card size
  useEffect(() => {
    const handleResize = () => {
      if (typeof window === "undefined") return;
      setIsDesktop(window.innerWidth >= 1024); // lg breakpoint
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-rotation every 7s, but pause when video is playing
  useEffect(() => {
    if (!items.length || activeVideoId !== null) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex(
        (prev) => ((prev + 1) % items.length + items.length) % items.length
      );
    }, 7000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [items.length, activeVideoId]);

  const renderVideoPlayer = (item: NewsItem) => {
    if (!item.video_url) return null;
    const ytId = getYouTubeId(item.video_url);

    if (ytId) {
      const embedUrl = `https://www.youtube.com/embed/${ytId}?autoplay=1`;
      return (
        <iframe
          src={embedUrl}
          title={item.title || "Lakshya video"}
          className="w-full h-full rounded-xl"
          style={{ border: "none" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      );
    }

    // Fallback: any other URL (Drive, direct MP4, etc.)
    return (
      <video
        src={item.video_url}
        controls
        autoPlay
        className="w-full h-full object-contain rounded-xl bg-black"
      >
        Your browser does not support the video tag.
      </video>
    );
  };

  const length = items.length;

  return (
    <section className="py-16 sm:py-20 bg-gradient-to-b from-white to-blue-50">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Heading */}
        <h2
          className="
            text-center
            font-medium
            leading-tight
            text-3xl
            sm:text-4xl
            md:text-5xl
            mb-10
            sm:mb-14
            bg-gradient-to-r
            from-[#4fc3ff]
            via-[#3a70e0]
            to-[#6c30ff]
            bg-clip-text
            text-transparent
          "
        >
          What&apos;s New at Lakshya,
          <br />
          What&apos;s Next for You!
        </h2>

        {loading && (
          <p className="text-center text-gray-500">
            Loading latest updates...
          </p>
        )}

        {!loading && length === 0 && (
          <p className="text-center text-gray-500">
            No updates published yet. Please check back soon.
          </p>
        )}

        {!loading && length > 0 && (
          <div className="flex justify-center">
            {/* Carousel wrapper */}
            <div className="relative w-full max-w-xs sm:max-w-md lg:max-w-5xl h-[320px] sm:h-[340px] lg:h-[420px]">
              {items.map((item, index) => {
                if (!length) return null;

                // which position this card is in relative to activeIndex
                let position: "center" | "left" | "right" | "hidden" = "hidden";

                if (length === 1) {
                  position = "center";
                } else if (length === 2) {
                  position = index === activeIndex ? "center" : "right";
                } else {
                  const offset = (index - activeIndex + length) % length;
                  if (offset === 0) position = "center";
                  else if (offset === 1) position = "right";
                  else if (offset === length - 1) position = "left";
                  else position = "hidden";
                }

                if (position === "hidden") return null;

                const isVideo = (item.type || "image") === "video";
                const isActiveVideo =
                  isVideo && activeVideoId === item.id && item.video_url;

                const hasCustomSize =
                  (item.width ?? 0) > 0 && (item.height ?? 0) > 0;

                // Desktop: use admin size; Mobile: use responsive size
                const cardStyle: React.CSSProperties =
                  isDesktop && hasCustomSize
                    ? { width: item.width, height: item.height }
                    : {};

                // fallback responsive size (used on mobile or when no admin size)
                const sizeClasses = hasCustomSize
                  ? "w-64 h-80 sm:w-64 sm:h-80 lg:w-auto lg:h-auto"
                  : "w-64 h-80 sm:w-60 sm:h-80 lg:w-72 lg:h-96";

                // position classes
                let posClasses =
                  "absolute rounded-[22px] shadow-lg overflow-hidden bg-transparent transition-all duration-500 ease-out cursor-pointer";

                if (position === "center") {
                  posClasses +=
                    " z-30 left-1/2 -translate-x-1/2 top-4 scale-100 sm:scale-105";
                } else if (position === "left") {
                  posClasses +=
                    " z-10 left-[14%] sm:left-[10%] -translate-x-1/2 top-8 scale-75 sm:scale-80 opacity-80";
                } else if (position === "right") {
                  posClasses +=
                    " z-20 right-[14%] sm:right-[10%] translate-x-1/2 top-8 scale-75 sm:scale-80 opacity-80";
                }

                const videoThumb =
                  isVideo && item.video_url
                    ? getVideoThumbnailUrl(item.video_url) || item.image
                    : null;

                const imgSrc = videoThumb || item.image || "";

                const handleCardClick = () => {
                  // Clicking side card brings it to center
                  if (index !== activeIndex) {
                    setActiveIndex(index);
                    setActiveVideoId(null);
                  }
                };

                return (
                  <article
                    key={item.id}
                    className={`${posClasses} ${sizeClasses}`}
                    style={cardStyle}
                    onClick={handleCardClick}
                  >
                    {/* White card with equal border like design */}
                    <div className="w-full h-full bg-white rounded-[22px] p-3 sm:p-4 flex items-center justify-center">
                      <div className="relative w-full h-full bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center">
                        {isActiveVideo ? (
                          <>
                            {renderVideoPlayer(item)}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveVideoId(null);
                              }}
                              className="absolute top-2 right-2 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                              aria-label="Close video"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <>
                            {imgSrc && (
                              <img
                                src={imgSrc}
                                alt={item.title || "Lakshya update"}
                                className="w-full h-full object-contain"
                              />
                            )}

                            {isVideo && item.video_url && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveIndex(index);
                                  setActiveVideoId(item.id);
                                }}
                                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition"
                              >
                                <span className="bg-white text-gray-900 px-4 py-1 rounded-full text-sm font-semibold shadow">
                                  ▶ Play
                                </span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default WhatsNewSection;
