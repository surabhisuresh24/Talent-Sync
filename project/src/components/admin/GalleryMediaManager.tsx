// src/components/admin/GalleryMediaManager.tsx
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

type Orientation = "portrait" | "landscape";

interface GalleryMediaItem {
  id: number;
  title?: string;
  image?: string;
  type?: "image" | "video";
  video_url?: string;
  display_order?: number;
  orientation?: Orientation;
  featured?: boolean;
  // NEW: UI-only sizing (you can also persist this via backend if you like)
  width?: number;
  height?: number;
}

const PAGE_SIZE = 20;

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

export default function GalleryMediaManager() {
  const [items, setItems] = useState<GalleryMediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  /* ---------------- load existing media ---------------- */
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.cms.getGalleryMedia();
        const list: any[] = Array.isArray(data) ? data : [];
        const normalized: GalleryMediaItem[] = list.map(
          (m: any, idx: number) => ({
            id: m.id ?? idx + 1,
            title: m.title,
            image: m.image,
            type: (m.type as "image" | "video") || "image",
            video_url: m.video_url,
            display_order: m.display_order ?? idx,
            orientation: (m.orientation as Orientation) || "landscape",
            featured: !!m.featured,
            // default card size (or from backend if you later add width/height there)
            width: m.width ?? 400,
            height: m.height ?? 225,
          })
        );
        const sorted = normalized.sort(
          (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
        );
        setItems(sorted);
      } catch (error: any) {
        console.error("Failed to load gallery media:", error);
        setToast(
          `Unable to load gallery from server${
            error?.message ? ` (${error.message})` : ""
          }.`
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // keep currentPage in range when items length changes
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [items.length, currentPage]);

  const handleCreateRow = () => {
    const nextId = -(items.length + 1); // temp negative id for new rows
    setItems((prev) => [
      ...prev,
      {
        id: nextId,
        title: "",
        type: "image",
        image: "",
        video_url: "",
        display_order: prev.length,
        orientation: "landscape",
        featured: true,
        width: 400,
        height: 225,
      },
    ]);
    // jump to last page where this item will appear
    const nextCount = items.length + 1;
    const totalPages = Math.max(1, Math.ceil(nextCount / PAGE_SIZE));
    setCurrentPage(totalPages);
  };

  const updateLocalItem = (id: number, updates: Partial<GalleryMediaItem>) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...updates } : i))
    );
  };

  const handleDelete = async (item: GalleryMediaItem) => {
    if (item.id > 0) {
      try {
        await api.cms.deleteGalleryMedia(item.id);
      } catch (error) {
        console.error("Failed to delete gallery media:", error);
      }
    }
    setItems((prev) =>
      prev
        .filter((i) => i.id !== item.id)
        .map((it, idx) => ({ ...it, display_order: idx }))
    );
  };

  const handleOrientationChange = (item: GalleryMediaItem, value: string) => {
    const orientation = value as Orientation;
    updateLocalItem(item.id, { orientation });
  };

  const handleReorder = (id: number, value: number) => {
    const updated = items
      .map((item) =>
        item.id === id ? { ...item, display_order: value } : item
      )
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
    setItems(updated);
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);

      // Front-end validation
      const invalidItem = items.find((item) => {
        if ((item.type || "image") === "image") {
          return !item.image;
        }
        if (item.type === "video") {
          return !item.video_url;
        }
        return false;
      });

      if (invalidItem) {
        setToast(
          `Please provide a ${
            invalidItem.type === "video" ? "video URL" : "image"
          } for “${invalidItem.title || "Untitled item"}”.`
        );
        setSaving(false);
        setTimeout(() => setToast(null), 4000);
        return;
      }

      // Normalize display_order sequentially
      const normalized = items
        .slice()
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
        .map((item, idx) => ({ ...item, display_order: idx }));

      const saved: GalleryMediaItem[] = [];

      for (const item of normalized) {
        const payload = {
          title: item.title,
          type: item.type ?? "image",
          image: item.image,
          video_url: item.video_url,
          display_order: item.display_order ?? 0,
          orientation: item.orientation ?? "landscape",
          featured: !!item.featured,
          // send width/height too (backend can be extended to persist these)
          width: item.width ?? 400,
          height: item.height ?? 225,
        };

        let res;
        if (item.id > 0) {
          res = await api.cms.updateGalleryMedia(item.id, payload);
        } else {
          res = await api.cms.createGalleryMedia(payload);
        }

        saved.push({
          ...item,
          ...res, // ensures real backend id is used, and any fields backend returns
        });
      }

      const sortedSaved = saved.sort(
        (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
      );
      setItems(sortedSaved);
      setToast("Gallery saved successfully.");
      setTimeout(() => setToast(null), 2500);
    } catch (error: any) {
      console.error("Failed to save gallery media:", error);
      setToast(
        `Failed to save gallery. ${
          error?.message ? `(${error.message})` : "Please try again."
        }`
      );
      setTimeout(() => setToast(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = items.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="bg-white rounded-xl shadow-md p-8 space-y-5">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-gray-900">
          Gallery – Photos &amp; Videos
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreateRow}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm bg-teal-600 text-white hover:bg-teal-700"
          >
            <Plus className="w-5 h-5" />
            Add Item
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className={`px-4 py-2 rounded-lg text-sm font-semibold shadow-sm ${
              saving
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-600">
        Manage all images &amp; videos shown on the Gallery page. Use{" "}
        <b>Type</b> to choose Image or Video. For videos, add a YouTube URL
        and an optional custom thumbnail. You can also control the{" "}
        <b>card size</b> (width &amp; height in pixels).
      </p>

      {toast && (
        <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="text-gray-500 text-base">Loading gallery...</div>
      ) : items.length === 0 ? (
        <div className="text-gray-500 text-base">
          No items yet. Click <b>Add Item</b> to create one.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 border text-left font-semibold">
                    Title
                  </th>
                  <th className="px-3 py-2 border text-left font-semibold">
                    Type
                  </th>
                  <th className="px-3 py-2 border text-left font-semibold">
                    Image / Thumbnail
                  </th>
                  <th className="px-3 py-2 border text-left font-semibold">
                    Video URL
                  </th>
                  <th className="px-3 py-2 border text-left font-semibold">
                    Orientation
                  </th>
                  <th className="px-3 py-2 border text-center font-semibold">
                    Card Size (W × H)
                  </th>
                  <th className="px-3 py-2 border text-center font-semibold">
                    Display Order
                  </th>
                  <th className="px-3 py-2 border text-center font-semibold">
                    Featured
                  </th>
                  <th className="px-3 py-2 border text-center font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((item) => {
                  const isPortrait =
                    (item.orientation || "landscape") === "portrait";
                  const previewWidth = isPortrait ? 160 : 220;
                  const previewHeight = isPortrait ? 220 : 140;

                  const isVideo = item.type === "video";
                  const videoThumb =
                    isVideo && item.video_url
                      ? getVideoThumbnailUrl(item.video_url)
                      : null;

                  const previewSrc = videoThumb || item.image;

                  return (
                    <tr key={item.id} className="align-top">
                      {/* Title */}
                      <td className="px-3 py-2 border align-middle">
                        <input
                          type="text"
                          value={item.title || ""}
                          onChange={(e) =>
                            updateLocalItem(item.id, {
                              title: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 border rounded-md text-sm"
                          placeholder="Title"
                        />
                      </td>

                      {/* Type */}
                      <td className="px-3 py-2 border align-middle">
                        <select
                          value={item.type || "image"}
                          onChange={(e) =>
                            updateLocalItem(item.id, {
                              type: e.target.value as GalleryMediaItem["type"],
                            })
                          }
                          className="w-full px-2 py-1 border rounded-md text-sm"
                        >
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                        </select>
                      </td>

                      {/* Image / Thumbnail */}
                      <td className="px-3 py-2 border align-middle">
                        <div className="space-y-2">
                          <div
                            className="mx-auto flex items-center justify-center bg-gray-50 rounded-md border border-dashed"
                            style={{
                              width: previewWidth,
                              height: previewHeight,
                            }}
                          >
                            {previewSrc ? (
                              <img
                                src={previewSrc}
                                alt={item.title || "Preview"}
                                className="max-w-full max-h-full object-cover rounded-md"
                              />
                            ) : (
                              <ImageUpload
                                label={
                                  isVideo ? "Upload thumbnail" : "Upload image"
                                }
                                currentUrl={item.image}
                                onUpload={(url: string) =>
                                  updateLocalItem(item.id, { image: url })
                                }
                              />
                            )}
                          </div>
                          <input
                            type="text"
                            value={item.image || ""}
                            onChange={(e) =>
                              updateLocalItem(item.id, {
                                image: e.target.value,
                              })
                            }
                            className="w-full px-2 py-1 border rounded-md text-sm"
                            placeholder={
                              isVideo
                                ? "Optional custom thumbnail URL"
                                : "https://image-url..."
                            }
                          />
                        </div>
                      </td>

                      {/* Video URL */}
                      <td className="px-3 py-2 border align-middle">
                        <input
                          type="text"
                          value={item.video_url || ""}
                          onChange={(e) =>
                            updateLocalItem(item.id, {
                              video_url: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 border rounded-md text-sm"
                          placeholder="YouTube URL (watch / share / embed / shorts)"
                        />
                        {isVideo && item.video_url && !videoThumb && (
                          <p className="mt-1 text-[11px] text-red-500">
                            Couldn&apos;t detect thumbnail – check the URL.
                          </p>
                        )}
                      </td>

                      {/* Orientation */}
                      <td className="px-3 py-2 border align-middle">
                        <select
                          value={item.orientation || "landscape"}
                          onChange={(e) =>
                            handleOrientationChange(item, e.target.value)
                          }
                          className="w-full px-2 py-1 border rounded-md text-sm"
                        >
                          <option value="landscape">Landscape</option>
                          <option value="portrait">Portrait</option>
                        </select>
                      </td>

                      {/* Card Size (W × H) */}
                      <td className="px-3 py-2 border align-middle">
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="number"
                            min={100}
                            value={item.width ?? 400}
                            onChange={(e) =>
                              updateLocalItem(item.id, {
                                width: Number(e.target.value) || 0,
                              })
                            }
                            className="w-20 px-2 py-1 border rounded-md text-sm text-right"
                          />
                          <span className="text-xs text-gray-500">×</span>
                          <input
                            type="number"
                            min={100}
                            value={item.height ?? 225}
                            onChange={(e) =>
                              updateLocalItem(item.id, {
                                height: Number(e.target.value) || 0,
                              })
                            }
                            className="w-20 px-2 py-1 border rounded-md text-sm text-right"
                          />
                        </div>
                      </td>

                      {/* Display order */}
                      <td className="px-3 py-2 border text-center align-middle">
                        <input
                          type="number"
                          value={item.display_order ?? 0}
                          onChange={(e) =>
                            handleReorder(
                              item.id,
                              Number(e.target.value) || 0
                            )
                          }
                          className="w-16 px-2 py-1 border rounded-md text-sm text-center"
                        />
                      </td>

                      {/* Featured */}
                      <td className="px-3 py-2 border text-center align-middle">
                        <input
                          type="checkbox"
                          checked={!!item.featured}
                          onChange={(e) =>
                            updateLocalItem(item.id, {
                              featured: e.target.checked,
                            })
                          }
                        />
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-2 border text-center align-middle">
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-5 h-5 inline-block" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination footer */}
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600">
            <div>
              Showing{" "}
              <span className="font-semibold">
                {items.length === 0 ? 0 : startIndex + 1}
              </span>{" "}
              –{" "}
              <span className="font-semibold">
                {Math.min(startIndex + PAGE_SIZE, items.length)}
              </span>{" "}
              of <span className="font-semibold">{items.length}</span> items
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded border text-sm ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Previous
              </button>
              <span>
                Page{" "}
                <span className="font-semibold">{currentPage}</span> of{" "}
                <span className="font-semibold">{totalPages}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded border text-sm ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
