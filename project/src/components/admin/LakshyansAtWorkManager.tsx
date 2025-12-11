// src/components/admin/LakshyansAtWorkManager.tsx
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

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

export default function LakshyansAtWorkManager() {
  const [items, setItems] = useState<LakshyanItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [uploadingVideoId, setUploadingVideoId] = useState<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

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
            role: m.role ?? "",
            testimonial: m.testimonial ?? "",
            display_order: m.display_order ?? idx,

            card_bg_color: m.card_bg_color ?? "#ffffff",
            card_border_radius: m.card_border_radius ?? 24,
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
      } catch (err: any) {
        console.error("Failed to load Lakshyans at Work:", err);
        showToast(
          `Unable to load testimonials${
            err?.message ? ` (${err.message})` : ""
          }`
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleCreate = () => {
    const nextId = -(items.length + 1);
    setItems((prev) => [
      ...prev,
      {
        id: nextId,
        type: "image",
        name: "",
        role: "",
        testimonial: "",
        image_url: "",
        video_url: "",
        display_order: prev.length,
        card_bg_color: "#ffffff",
        card_border_radius: 24,
        card_shadow: true,
        media_height: 260,
        media_border_radius: 24,
        name_color: "#1f2933",
        name_font_size: 22,
        role_color: "#4b5563",
        role_font_size: 15,
        text_color: "#4b5563",
        text_font_size: 14,
      },
    ]);
  };

  const updateItem = (id: number, updates: Partial<LakshyanItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...updates } : it))
    );
  };

  const handleDelete = async (item: LakshyanItem) => {
    if (item.id > 0) {
      try {
        await api.cms.deleteLakshyansAtWork(item.id);
      } catch (err) {
        console.error("Delete Lakshyan failed:", err);
      }
    }
    setItems((prev) =>
      prev
        .filter((it) => it.id !== item.id)
        .map((it, idx) => ({ ...it, display_order: idx }))
    );
  };

  const handleVideoFileUpload = async (itemId: number, file: File | null) => {
    if (!file) return;
    try {
      setUploadingVideoId(itemId);
      const res = await api.upload(file);
      const url = (res && (res.url || res.path || res.location)) as string;
      if (!url) {
        throw new Error("Upload did not return a URL");
      }
      updateItem(itemId, { video_url: url });
      showToast("Video uploaded successfully.");
    } catch (err: any) {
      console.error("Video upload failed:", err);
      showToast(
        `Video upload failed${err?.message ? ` (${err.message})` : ""}`
      );
    } finally {
      setUploadingVideoId(null);
    }
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);

      // Validation:
      //  IMAGE: name + testimonial + image_url
      //  VIDEO: video_url
      const invalid = items.find((item) => {
        if (item.type === "image") {
          return !item.name || !item.testimonial || !item.image_url;
        }
        if (item.type === "video") {
          return !item.video_url;
        }
        return false;
      });

      if (invalid) {
        const msg =
          invalid.type === "video"
            ? "Please provide a video URL (or upload a video) for this video card."
            : `Please provide name, testimonial and image URL for "${
                invalid.name || "Untitled"
              }".`;
        showToast(msg);
        setSaving(false);
        return;
      }

      const normalized = items
        .slice()
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
        .map((it, idx) => ({ ...it, display_order: idx }));

      const saved: LakshyanItem[] = [];

      for (const item of normalized) {
        // Ensure backend always receives name + testimonial
        const payload = {
          type: item.type,
          image_url: item.image_url,
          video_url: item.video_url,
          name:
            item.type === "video"
              ? item.name || "Video testimonial"
              : item.name,
          testimonial:
            item.type === "video"
              ? item.testimonial || "Video testimonial"
              : item.testimonial,
          display_order: item.display_order ?? 0,
          card_bg_color: item.card_bg_color,
          card_border_radius: item.card_border_radius,
          card_shadow: item.card_shadow,
          media_height: item.media_height,
          media_border_radius: item.media_border_radius,
          name_color: item.name_color,
          name_font_size: item.name_font_size,
          role_color: item.role_color,
          role_font_size: item.role_font_size,
          text_color: item.text_color,
          text_font_size: item.text_font_size,
        };

        let res;
        if (item.id > 0) {
          res = await api.cms.updateLakshyansAtWork(item.id, payload);
        } else {
          res = await api.cms.createLakshyansAtWork(payload);
        }

        saved.push({ ...item, ...(res || {}) });
      }

      const finalList = saved.sort(
        (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
      );
      setItems(finalList);
      showToast("Lakshyans at Work saved.");
    } catch (err: any) {
      console.error("Save Lakshyans failed:", err);
      showToast(
        `Failed to save. ${err?.message ? `(${err.message})` : "Please try again."}`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-8 space-y-5">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-gray-900">
          Lakshyans at Work – Testimonials
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm bg-teal-600 text-white hover:bg-teal-700"
          >
            <Plus className="w-5 h-5" />
            Add Testimonial
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className={`px-4 py-2 rounded-lg text-sm font-semibold shadow-sm ${
              saving
                ? "bg-gray-300 text-gray-600"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-600">
        Configure up to three cards for the <b>“Lakshyans at Work”</b> section.
        <br />
        <span className="font-medium">Image card:</span> requires image, name,
        role &amp; testimonial.{" "}
        <span className="font-medium">Video card:</span> needs a video URL or
        uploaded file (card size is handled in the frontend).
      </p>

      {toast && (
        <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="text-gray-500 text-base">Loading testimonials...</div>
      ) : items.length === 0 ? (
        <div className="text-gray-500 text-base">
          No testimonials yet. Click <b>Add Testimonial</b> to create one.
        </div>
      ) : (
        <div className="space-y-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="border rounded-xl p-4 space-y-4 bg-gray-50"
            >
              {/* basic info */}
              <div className="grid md:grid-cols-4 gap-3">
                {item.type === "image" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateItem(item.id, { name: e.target.value })
                        }
                        className="w-full px-2 py-1 border rounded-md text-sm"
                        placeholder="Name"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Role / Title
                      </label>
                      <input
                        type="text"
                        value={item.role || ""}
                        onChange={(e) =>
                          updateItem(item.id, { role: e.target.value })
                        }
                        className="w-full px-2 py-1 border rounded-md text-sm"
                        placeholder="Student, Faculty..."
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    value={item.type}
                    onChange={(e) =>
                      updateItem(item.id, {
                        type: e.target.value as MediaType,
                      })
                    }
                    className="w-full px-2 py-1 border rounded-md text-sm"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={item.display_order ?? 0}
                    onChange={(e) =>
                      updateItem(item.id, {
                        display_order: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2 py-1 border rounded-md text-sm"
                  />
                </div>
              </div>

              {/* media */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {item.type === "video"
                      ? "Video URL (YouTube / MP4)"
                      : "Image URL"}
                  </label>
                  <input
                    type="text"
                    value={
                      item.type === "video"
                        ? item.video_url || ""
                        : item.image_url || ""
                    }
                    onChange={(e) =>
                      updateItem(item.id, {
                        ...(item.type === "video"
                          ? { video_url: e.target.value }
                          : { image_url: e.target.value }),
                      })
                    }
                    className="w-full px-2 py-1 border rounded-md text-sm"
                    placeholder={
                      item.type === "video"
                        ? "https://youtube.com/... or uploaded video URL"
                        : "https://image-url..."
                    }
                  />

                  {/* Upload controls */}
                  {item.type === "image" && (
                    <div className="mt-2 max-h-52 overflow-hidden">
                      <ImageUpload
                        label="Upload image"
                        currentUrl={item.image_url}
                        onUpload={(url: string) =>
                          updateItem(item.id, { image_url: url })
                        }
                      />
                    </div>
                  )}

                  {item.type === "video" && (
                    <div className="mt-3 space-y-1">
                      <p className="text-[11px] font-medium text-gray-600">
                        Or upload video file
                      </p>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) =>
                          handleVideoFileUpload(
                            item.id,
                            e.target.files?.[0] || null
                          )
                        }
                        className="block w-full text-xs text-gray-700"
                      />
                      {uploadingVideoId === item.id && (
                        <p className="text-[11px] text-gray-500">
                          Uploading video…
                        </p>
                      )}

                      {item.video_url && (
                        <div className="mt-2">
                          <p className="text-[11px] text-gray-500 mb-1">
                            Video preview
                          </p>
                          <div className="bg-black rounded-lg overflow-hidden max-h-56">
                            <video
                              src={item.video_url}
                              controls
                              className="w-full h-full"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Media Height (px)
                    </label>
                    <input
                      type="number"
                      value={item.media_height ?? 260}
                      onChange={(e) =>
                        updateItem(item.id, {
                          media_height: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2 py-1 border rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Media Radius (px)
                    </label>
                    <input
                      type="number"
                      value={item.media_border_radius ?? 24}
                      onChange={(e) =>
                        updateItem(item.id, {
                          media_border_radius: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2 py-1 border rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Card Radius (px)
                    </label>
                    <input
                      type="number"
                      value={item.card_border_radius ?? 24}
                      onChange={(e) =>
                        updateItem(item.id, {
                          card_border_radius: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2 py-1 border rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Card BG Color
                    </label>
                    <input
                      type="text"
                      value={item.card_bg_color || "#ffffff"}
                      onChange={(e) =>
                        updateItem(item.id, {
                          card_bg_color: e.target.value,
                        })
                      }
                      className="w-full px-2 py-1 border rounded-md text-sm"
                      placeholder="#ffffff"
                    />
                  </div>
                </div>
              </div>

              {/* testimonial + text styles – only for image cards */}
              {item.type === "image" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Testimonial Text
                    </label>
                    <textarea
                      value={item.testimonial}
                      onChange={(e) =>
                        updateItem(item.id, { testimonial: e.target.value })
                      }
                      rows={3}
                      className="w-full px-2 py-1 border rounded-md text-sm"
                      placeholder="This is where the testimonial text goes…"
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-gray-700">
                        Name Style
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={item.name_font_size ?? 22}
                          onChange={(e) =>
                            updateItem(item.id, {
                              name_font_size: Number(e.target.value) || 0,
                            })
                          }
                          className="w-20 px-2 py-1 border rounded-md text-xs"
                          placeholder="Size"
                        />
                        <input
                          type="text"
                          value={item.name_color || "#1f2933"}
                          onChange={(e) =>
                            updateItem(item.id, { name_color: e.target.value })
                          }
                          className="flex-1 px-2 py-1 border rounded-md text-xs"
                          placeholder="#1f2933"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-gray-700">
                        Role Style
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={item.role_font_size ?? 15}
                          onChange={(e) =>
                            updateItem(item.id, {
                              role_font_size: Number(e.target.value) || 0,
                            })
                          }
                          className="w-20 px-2 py-1 border rounded-md text-xs"
                        />
                        <input
                          type="text"
                          value={item.role_color || "#4b5563"}
                          onChange={(e) =>
                            updateItem(item.id, { role_color: e.target.value })
                          }
                          className="flex-1 px-2 py-1 border rounded-md text-xs"
                          placeholder="#4b5563"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-gray-700">
                        Text Style
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={item.text_font_size ?? 14}
                          onChange={(e) =>
                            updateItem(item.id, {
                              text_font_size: Number(e.target.value) || 0,
                            })
                          }
                          className="w-20 px-2 py-1 border rounded-md text-xs"
                        />
                        <input
                          type="text"
                          value={item.text_color || "#4b5563"}
                          onChange={(e) =>
                            updateItem(item.id, { text_color: e.target.value })
                          }
                          className="flex-1 px-2 py-1 border rounded-md text-xs"
                          placeholder="#4b5563"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="text-red-600 hover:text-red-700 flex items-center gap-1 text-sm"
                >
                  <Trash2 className="w-4 h-4" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
