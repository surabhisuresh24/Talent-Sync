import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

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
  published_date?: string;
  is_published?: boolean;
}

export default function WhatsNewEditor() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [videoUploadingId, setVideoUploadingId] = useState<number | null>(null);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const data = await api.cms.getNews();
      const list: any[] = Array.isArray(data) ? data : [];

      const normalized: NewsItem[] = list.map((item) => ({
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
        published_date: item.published_date,
        is_published: !!item.is_published,
      }));

      setItems(normalized);
    } catch (error) {
      console.error("Failed to load news:", error);
    }
  };

  const handleAdd = async () => {
    try {
      const payload = {
        title: "New Article",
        content: "",
        image: "",
        video_url: "",
        type: "image" as MediaType,
        orientation: "portrait" as Orientation,
        width: 0,
        height: 0,
        published_date: new Date().toISOString(),
        is_published: false,
      };

      const data = await api.cms.createNews(payload);
      setItems((prev) => [data, ...prev]);
    } catch (error) {
      console.error("Failed to add news:", error);
    }
  };

  // Local-only update; real save happens on "Save All"
  const handleUpdate = (id: number, updates: Partial<NewsItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDelete = async (id: number) => {
    try {
      await api.cms.deleteNews(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Failed to delete news:", error);
    }
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      setSaveMessage(null);

      await Promise.all(
        items.map((item) =>
          api.cms.updateNews(item.id, {
            ...item,
            width: item.width ?? 0,
            height: item.height ?? 0,
          })
        )
      );

      setSaveMessage("All articles saved successfully.");
    } catch (error) {
      console.error("Failed to save news:", error);
      setSaveMessage("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 4000);
    }
  };

  // Upload video file from system and set video_url
  const handleVideoFileUpload = async (id: number, file: File) => {
    try {
      setVideoUploadingId(id);
      const res = await api.upload(file);

      // Try to guess URL key from upload response
      const uploadedUrl: string =
        (res && (res.url || res.location || res.path || res.file)) || "";

      if (uploadedUrl) {
        handleUpdate(id, { video_url: uploadedUrl });
      } else {
        console.error("Upload response did not contain a URL:", res);
      }
    } catch (error) {
      console.error("Failed to upload video:", error);
      setSaveMessage("Failed to upload video. Please try again.");
      setTimeout(() => setSaveMessage(null), 4000);
    } finally {
      setVideoUploadingId(null);
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap justify-between items-center mb-6 gap-3">
        <h2 className="text-3xl font-bold text-gray-900">What&apos;s New</h2>
        <div className="flex gap-3">
          <button
            onClick={handleAdd}
            type="button"
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            <Plus className="w-5 h-5" />
            Add Article
          </button>
          <button
            onClick={handleSaveAll}
            type="button"
            disabled={saving || items.length === 0}
            className={`px-4 py-2 rounded-lg text-sm font-semibold shadow-sm ${
              saving || items.length === 0
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {saving ? "Saving..." : "Save All"}
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="mb-4 rounded-md bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm text-emerald-800">
          {saveMessage}
        </div>
      )}

      <div className="space-y-4">
        {items.map((item) => {
          const isVideo = (item.type || "image") === "video";
          const uploadingThisVideo = videoUploadingId === item.id;

          return (
            <div
              key={item.id}
              className="bg-white rounded-lg shadow-md p-6 space-y-4"
            >
              {/* Title + delete */}
              <div className="flex justify-between gap-3">
                <input
                  type="text"
                  value={item.title || ""}
                  onChange={(e) =>
                    handleUpdate(item.id, { title: e.target.value })
                  }
                  className="text-xl font-bold flex-1 border-b-2 outline-none"
                  placeholder="Title"
                />
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-red-600 hover:text-red-700"
                  type="button"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Description */}
              <textarea
                value={item.content || ""}
                onChange={(e) =>
                  handleUpdate(item.id, { content: e.target.value })
                }
                rows={3}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="Description (optional)"
              />

              {/* Media type, orientation, size */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Media Type
                  </label>
                  <select
                    value={item.type || "image"}
                    onChange={(e) =>
                      handleUpdate(item.id, {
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
                  <label className="block text-sm font-semibold mb-1">
                    Orientation
                  </label>
                  <select
                    value={item.orientation || "portrait"}
                    onChange={(e) =>
                      handleUpdate(item.id, {
                        orientation: e.target.value as Orientation,
                      })
                    }
                    className="w-full px-2 py-1 border rounded-md text-sm"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    Used only if needed for styling; if width &amp; height are
                    0, frontend uses the natural image size.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Card Size (W × H)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={item.width ?? 0}
                      onChange={(e) =>
                        handleUpdate(item.id, {
                          width: Number(e.target.value) || 0,
                        })
                      }
                      className="w-20 px-2 py-1 border rounded-md text-sm text-right"
                      placeholder="0"
                      min={0}
                    />
                    <span className="text-xs text-gray-500">×</span>
                    <input
                      type="number"
                      value={item.height ?? 0}
                      onChange={(e) =>
                        handleUpdate(item.id, {
                          height: Number(e.target.value) || 0,
                        })
                      }
                      className="w-20 px-2 py-1 border rounded-md text-sm text-right"
                      placeholder="0"
                      min={0}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Leave as 0 to use the image&apos;s actual size on the
                    website.
                  </p>
                </div>
              </div>

              {/* Image / thumbnail upload (preview reduced in size) */}
              <div>
                <p className="block text-sm font-semibold mb-1">
                  {isVideo ? "Thumbnail Image" : "Article Image"}
                </p>
                <div className="max-w-md">
                  <ImageUpload
                    currentUrl={item.image}
                    onUpload={(url) => handleUpdate(item.id, { image: url })}
                    label={isVideo ? "Upload Thumbnail" : "Upload Image"}
                  />
                </div>
              </div>

              {/* Video-specific fields */}
              {isVideo && (
                <div className="space-y-3">
                  {/* 1. Upload video file from system */}
                  <div>
                    <label className="block text-sm font-semibold mb-1">
                      Upload Video
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      disabled={uploadingThisVideo}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleVideoFileUpload(item.id, file);
                          // reset input so the same file can be chosen again later
                          e.target.value = "";
                        }
                      }}
                      className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                    />
                    {uploadingThisVideo && (
                      <p className="mt-1 text-xs text-gray-500">
                        Uploading video…
                      </p>
                    )}
                  </div>

                  {/* 2. OR paste any video URL */}
                  <div>
                    <label className="block text-sm font-semibold mb-1">
                      Video URL
                    </label>
                    <input
                      type="text"
                      value={item.video_url || ""}
                      onChange={(e) =>
                        handleUpdate(item.id, { video_url: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-md text-sm"
                      placeholder="YouTube, Google Drive, or any public video URL"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Any public link works (YouTube share link, Google Drive
                      &quot;view&quot; link, direct MP4 URL, etc.).
                    </p>
                  </div>
                </div>
              )}

              {/* Published toggle */}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.is_published || false}
                  onChange={(e) =>
                    handleUpdate(item.id, { is_published: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <span>Published</span>
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
