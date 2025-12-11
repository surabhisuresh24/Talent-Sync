// src/components/GalleryPage.tsx
import React, { useEffect, useState } from "react";
import { api } from "../lib/api";

type Orientation = "portrait" | "landscape";

interface GalleryItem {
  id: number;
  title?: string;
  image?: string;
  type?: "image" | "video";
  video_url?: string;
  orientation?: Orientation;
  width?: number;  // from backend
  height?: number; // from backend
}

const PAGE_SIZE = 25;
const LOGO_SRC = "/cropped-logo.png";

// Get YouTube video ID, if URL is YouTube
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

interface GalleryPageProps {
  mode?: "photos" | "videos";
}

const GalleryPage: React.FC<GalleryPageProps> = ({ mode }) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  // ✅ new: which video is currently playing inline
  const [activeVideoId, setActiveVideoId] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await api.cms.getGalleryMedia();
        const list: any[] = Array.isArray(data) ? data : [];

        const normalized: GalleryItem[] = list.map((m: any, idx: number) => ({
          id: m.id ?? idx + 1,
          title: m.title,
          image: m.image,
          type: (m.type as "image" | "video") || "image",
          video_url: m.video_url,
          orientation: (m.orientation as Orientation) || "landscape",
          width: m.width ?? 400,
          height: m.height ?? 300,
        }));

        setItems(normalized);
      } catch (e: any) {
        console.error("Failed to load gallery media:", e);
        setError(
          e?.message ||
            "Unable to load gallery at the moment. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filterType =
    mode === "videos" ? "video" : mode === "photos" ? "image" : undefined;

  const visibleItems = filterType
    ? items.filter((i) => i.type === filterType)
    : items;

  const totalPages = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visibleItems.slice(startIndex, startIndex + PAGE_SIZE);

  const subtitleModeText =
    mode === "videos"
      ? "– Videos"
      : mode === "photos"
      ? "– Photos"
      : "– Gallery";

  const subtitleText =
    mode === "videos"
      ? "Watch memorable moments and stories from life at IIC Lakshya."
      : mode === "photos"
      ? "Browse photos that capture everyday life at IIC Lakshya."
      : "Browse curated photos and videos from life at IIC Lakshya.";

  return (
    <section className="min-h-screen bg-gray-50">
      {/* Thin top bar */}
      <div className="h-1 w-full bg-[#004b87]" />

      <div className="max-w-6xl mx-auto px-4 pt-6 pb-12">
        {/* Top row: logo left, link to home */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <a href="/" aria-label="Go to home">
              <img
                src={LOGO_SRC}
                alt="Lakshya logo"
                className="h-10 w-auto object-contain"
              />
            </a>
          </div>
          <div className="hidden sm:block text-xs text-gray-400" />
        </div>

        {/* Heading */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-wide">
            <span className="bg-gradient-to-r from-sky-400 via-blue-600 to-blue-900 bg-clip-text text-transparent">
              Life at Lakshya
            </span>{" "}
            <span className="text-blue-900 text-lg align-middle">
              {subtitleModeText}
            </span>
          </h1>
          <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
            {subtitleText}
          </p>
        </header>

        {loading ? (
          <p className="text-gray-500">Loading gallery...</p>
        ) : error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : pageItems.length === 0 ? (
          <p className="text-gray-500">No items found.</p>
        ) : (
          <>
            {/* Masonry layout, card size from backend width/height */}
            <div className="columns-1 sm:columns-2 lg:columns-4 gap-4">
              {pageItems.map((item) => {
                const isVideo = item.type === "video";
                const ytId = item.video_url ? getYouTubeId(item.video_url) : null;
                const thumb =
                  isVideo && item.video_url
                    ? getVideoThumbnailUrl(item.video_url) || item.image
                    : item.image;

                const w = item.width ?? 400;
                const h = item.height ?? 300;

                const isActive = isVideo && activeVideoId === item.id;

                return (
                  <div
                    key={item.id}
                    className="mb-4 break-inside-avoid group"
                  >
                    <div
                      className="relative overflow-hidden rounded-2xl shadow-md bg-white"
                      style={{
                        aspectRatio: `${w} / ${h}`,
                      }}
                      onClick={() => {
                        if (isVideo) {
                          // toggle play/stop
                          setActiveVideoId((prev) =>
                            prev === item.id ? null : item.id
                          );
                        } else if (item.image) {
                          window.open(item.image, "_blank");
                        }
                      }}
                    >
                      {/* IMAGE-only items */}
                      {!isVideo && thumb && (
                        <img
                          src={thumb}
                          alt={item.title || "Life at Lakshya"}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}

                      {/* VIDEO items */}
                      {isVideo && (
                        <>
                          {/* When NOT active: show thumbnail with play overlay */}
                          {!isActive && thumb && (
                            <>
                              <img
                                src={thumb}
                                alt={item.title || "Life at Lakshya"}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                <span className="px-3 py-1 text-sm font-semibold bg-white rounded-full">
                                  ▶ Play Video
                                </span>
                              </div>
                            </>
                          )}

                          {/* When active: inline video player in card */}
                          {isActive && item.video_url && (
                            <>
                              {ytId ? (
                                <iframe
                                  src={`https://www.youtube.com/embed/${ytId}?autoplay=1&controls=1`}
                                  title={item.title || "Lakshya video"}
                                  className="w-full h-full"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                  allowFullScreen
                                />
                              ) : (
                                <video
                                  src={item.video_url}
                                  controls
                                  autoPlay
                                  className="w-full h-full object-cover"
                                >
                                  Your browser does not support the video tag.
                                </video>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </div>
                    {item.title && (
                      <p className="mt-2 text-sm text-gray-800 line-clamp-2">
                        {item.title}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-full text-sm font-medium border ${
                    currentPage === 1
                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-full text-sm font-medium border ${
                    currentPage === totalPages
                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default GalleryPage;
