// src/components/admin/LifeAtLakshyaMediaManager.tsx
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

type Orientation = "portrait" | "landscape";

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

const MAX_ITEMS = 4;

const getVideoThumbnailUrl = (url: string): string | null => {
  if (!url) return null;
  const clean = url.trim();

  // supports: watch?v=ID, youtu.be/ID, embed/ID, v/ID, shorts/ID
  const match = clean.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([^&?/]+)/i
  );
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
  }
  return null;
};

export default function LifeAtLakshyaMediaManager() {
  const [items, setItems] = useState<LifeMediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.cms.getLifeAtLakshya();
        const normalized: LifeMediaItem[] = (data || []).map((m: any) => ({
          ...m,
          orientation: (m.orientation as Orientation) || "landscape",
          width: m.width ?? 400,
          height: m.height ?? 225,
          featured: m.featured ?? false,
        }));
        const sorted = normalized.sort(
          (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
        );
        setItems(sorted);
      } catch (error) {
        console.error("Failed to load Life at Lakshya media:", error);
        showToast("Failed to load media.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async () => {
    if (items.length >= MAX_ITEMS) return;

    try {
      setAdding(true);
      const payload = {
        title: "",
        type: "image" as const,
        image: "",
        video_url: "",
        display_order: items.length,
        orientation: "landscape" as Orientation,
        width: 400,
        height: 225,
        featured: true,
        title_font_size: 18,
        title_color: "#ffffff",
        title_bold: true,
        title_italic: false,
        title_underline: false,
      };
      const created = await api.cms.createLifeAtLakshya(payload);
      setItems((prev) => [...prev, { ...payload, ...created }]);
      showToast("Media item added.");
    } catch (error) {
      console.error("Failed to add media item:", error);
      showToast("Failed to add media item.");
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (id: number, updates: Partial<LifeMediaItem>) => {
    try {
      const existing = items.find((i) => i.id === id);
      if (!existing) return;
      const updated = { ...existing, ...updates };
      await api.cms.updateLifeAtLakshya(id, updated);
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, ...updates } : i))
      );
      // no toast here to avoid spam while typing
    } catch (error) {
      console.error("Failed to update media item:", error);
      showToast("Failed to update item.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.cms.deleteLifeAtLakshya(id);
      setItems((prev) =>
        prev
          .filter((i) => i.id !== id)
          .map((item, index) => ({ ...item, display_order: index }))
      );
      showToast("Media item deleted.");
    } catch (error) {
      console.error("Failed to delete media item:", error);
      showToast("Failed to delete media item.");
    }
  };

  const handleReorder = (id: number, value: number) => {
    const updated = items
      .map((item) =>
        item.id === id ? { ...item, display_order: value } : item
      )
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
    setItems(updated);
    void handleUpdate(id, { display_order: value });
  };

  const handleOrientationChange = (item: LifeMediaItem, value: string) => {
    const orientation = value as Orientation;
    const sizes =
      orientation === "portrait"
        ? { width: 300, height: 400 }
        : { width: 400, height: 225 };

    handleUpdate(item.id, {
      orientation,
      width: sizes.width,
      height: sizes.height,
    });
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      await Promise.all(
        items.map((item) =>
          api.cms.updateLifeAtLakshya(item.id, {
            ...item,
          })
        )
      );
      showToast("Changes saved successfully.");
    } catch (error) {
      console.error("Failed to save all changes:", error);
      showToast("Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const canAddMore = items.length < MAX_ITEMS;

  return (
    <div className="bg-white rounded-xl shadow-md p-8 space-y-5 relative">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-gray-900">
          Life at Lakshya – Main Section Media
        </h2>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveAll}
            disabled={saving || loading || items.length === 0}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition ${
              saving || loading || items.length === 0
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>

          <button
            onClick={handleAdd}
            disabled={adding || !canAddMore}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition ${
              canAddMore
                ? "bg-teal-600 text-white hover:bg-teal-700"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            <Plus className="w-5 h-5" />
            {canAddMore ? "Add Media" : "Max 4 items"}
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-2 rounded-lg text-sm mb-2 ${
            toast.toLowerCase().includes("fail")
              ? "bg-red-100 text-red-700"
              : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {toast}
        </div>
      )}

      <p className="text-sm text-gray-600">
        These image / video items are used in the <b>Life at Lakshya</b> main
        section on the homepage. <b>Only 4 items</b> are allowed. The first 4
        featured items (by display order) will rotate in the UI.
      </p>

      {loading ? (
        <div className="text-gray-500 text-base">Loading media...</div>
      ) : items.length === 0 ? (
        <div className="text-gray-500 text-base">
          No media added yet. Click <b>Add Media</b> to create one.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border text-base">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 border text-left font-semibold">
                  Title
                </th>
                <th className="px-4 py-3 border text-left font-semibold">
                  Type
                </th>
                <th className="px-4 py-3 border text-left font-semibold">
                  Image / Thumbnail
                </th>
                <th className="px-4 py-3 border text-left font-semibold">
                  Video URL
                </th>
                <th className="px-4 py-3 border text-left font-semibold">
                  Orientation
                </th>
                <th className="px-4 py-3 border text-left font-semibold">
                  Card Size (W × H)
                </th>
                <th className="px-4 py-3 border text-left font-semibold">
                  Text Style
                </th>
                <th className="px-4 py-3 border text-center font-semibold">
                  Display Order
                </th>
                <th className="px-4 py-3 border text-center font-semibold">
                  Featured
                </th>
                <th className="px-4 py-3 border text-center font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isPortrait =
                  (item.orientation || "landscape") === "portrait";
                const previewWidth = isPortrait ? 180 : 260;
                const previewHeight = isPortrait ? 260 : 160;

                const isVideo = item.type === "video";
                const videoThumb =
                  isVideo && item.video_url
                    ? getVideoThumbnailUrl(item.video_url)
                    : null;

                let previewSrc: string | undefined = undefined;
                if (videoThumb) {
                  previewSrc = videoThumb;
                } else if (item.image) {
                  previewSrc = item.image;
                }

                return (
                  <tr key={item.id} className="align-top">
                    {/* Title */}
                    <td className="px-4 py-3 border">
                      <input
                        type="text"
                        value={item.title || ""}
                        onChange={(e) =>
                          handleUpdate(item.id, { title: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-md text-sm"
                        placeholder="Title"
                      />
                    </td>

                    {/* Type */}
                    <td className="px-4 py-3 border">
                      <select
                        value={item.type || "image"}
                        onChange={(e) =>
                          handleUpdate(item.id, {
                            type: e.target.value as LifeMediaItem["type"],
                          })
                        }
                        className="w-full px-3 py-2 border rounded-md text-sm"
                      >
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                      </select>
                    </td>

                    {/* Image / Thumbnail preview & URL */}
                    <td className="px-4 py-3 border">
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
                              label={isVideo ? "Upload thumbnail" : "Upload Image"}
                              currentUrl={item.image}
                              onUpload={(url: string) => {
                                void handleUpdate(item.id, { image: url });
                              }}
                            />
                          )}
                        </div>
                        <input
                          type="text"
                          value={item.image || ""}
                          onChange={(e) =>
                            handleUpdate(item.id, { image: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-md text-sm"
                          placeholder={
                            isVideo
                              ? "Optional custom thumbnail image URL"
                              : "https://image-url..."
                          }
                        />
                      </div>
                    </td>

                    {/* Video URL */}
                    <td className="px-4 py-3 border">
                      <input
                        type="text"
                        value={item.video_url || ""}
                        onChange={(e) =>
                          handleUpdate(item.id, { video_url: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-md text-sm"
                        placeholder="YouTube URL (watch / share / embed / shorts)"
                      />
                      {isVideo && item.video_url && !videoThumb && (
                        <p className="mt-1 text-xs text-red-500">
                          Couldn&apos;t detect thumbnail. Check the YouTube URL.
                        </p>
                      )}
                    </td>

                    {/* Orientation */}
                    <td className="px-4 py-3 border">
                      <select
                        value={item.orientation || "landscape"}
                        onChange={(e) =>
                          handleOrientationChange(item, e.target.value)
                        }
                        className="w-full px-3 py-2 border rounded-md text-sm"
                      >
                        <option value="landscape">Landscape</option>
                        <option value="portrait">Portrait</option>
                      </select>
                    </td>

                    {/* Card Size */}
                    <td className="px-4 py-3 border">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={100}
                          value={item.width ?? 400}
                          onChange={(e) =>
                            handleUpdate(item.id, {
                              width: Number(e.target.value) || 0,
                            })
                          }
                          className="w-24 px-3 py-2 border rounded-md text-sm"
                        />
                        <span className="text-sm">×</span>
                        <input
                          type="number"
                          min={100}
                          value={item.height ?? 225}
                          onChange={(e) =>
                            handleUpdate(item.id, {
                              height: Number(e.target.value) || 0,
                            })
                          }
                          className="w-24 px-3 py-2 border rounded-md text-sm"
                        />
                      </div>
                    </td>

                    {/* Text Style */}
                    <td className="px-4 py-3 border">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-600">Size</span>
                          <input
                            type="number"
                            min={10}
                            max={48}
                            value={item.title_font_size ?? 18}
                            onChange={(e) =>
                              handleUpdate(item.id, {
                                title_font_size: Number(e.target.value) || 16,
                              })
                            }
                            className="w-20 px-2 py-1 border rounded-md text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-600">Color</span>
                          <input
                            type="color"
                            value={item.title_color || "#ffffff"}
                            onChange={(e) =>
                              handleUpdate(item.id, {
                                title_color: e.target.value,
                              })
                            }
                            className="w-8 h-6 p-0 border rounded"
                          />
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs mt-1">
                          <label className="inline-flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={!!item.title_bold}
                              onChange={(e) =>
                                handleUpdate(item.id, {
                                  title_bold: e.target.checked,
                                })
                              }
                            />
                            <span className="font-semibold">B</span>
                          </label>
                          <label className="inline-flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={!!item.title_italic}
                              onChange={(e) =>
                                handleUpdate(item.id, {
                                  title_italic: e.target.checked,
                                })
                              }
                            />
                            <span className="italic">I</span>
                          </label>
                          <label className="inline-flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={!!item.title_underline}
                              onChange={(e) =>
                                handleUpdate(item.id, {
                                  title_underline: e.target.checked,
                                })
                              }
                            />
                            <span className="underline">U</span>
                          </label>
                        </div>
                      </div>
                    </td>

                    {/* Display Order */}
                    <td className="px-4 py-3 border text-center">
                      <input
                        type="number"
                        value={item.display_order ?? 0}
                        onChange={(e) =>
                          handleReorder(item.id, Number(e.target.value) || 0)
                        }
                        className="w-20 px-3 py-2 border rounded-md text-sm text-center"
                      />
                    </td>

                    {/* Featured */}
                    <td className="px-4 py-3 border text-center">
                      <input
                        type="checkbox"
                        checked={!!item.featured}
                        onChange={(e) =>
                          handleUpdate(item.id, { featured: e.target.checked })
                        }
                      />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 border text-center">
                      <button
                        onClick={() => handleDelete(item.id)}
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
      )}
    </div>
  );
}
