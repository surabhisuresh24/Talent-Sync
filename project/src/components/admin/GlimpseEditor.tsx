import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";
import VideoUpload from "./VideoUpload";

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
  fontSize: number; // px
  fontWeight: "normal" | "bold";
  italic: boolean;
  color: string;
};

type GlimpseItem = {
  id: number;
  title: string;
  description?: string;

  // LEFT PANEL TEXT (specific to this card)
  left_heading_line1: string;
  left_heading_line2: string;
  left_body: string;

  // overlay text inside media
  label1: string;
  label2: string;

  // media (Option A – only one should be filled)
  image_url?: string;
  image_external_url?: string;
  video_url?: string;
  video_external_url?: string;

  overlay_style?: OverlayTextStyle;
  card_width?: number; // % of row
  card_height?: number; // px

  display_order: number;

  isNew?: boolean;
  isDirty?: boolean;
};

const FONT_FAMILY_OPTIONS: { value: FontFamilyOption; label: string }[] = [
  { value: "system", label: "System Default" },
  { value: "Fira Sans Light Regular", label: "Fira Sans Light Regular" },
  { value: "Fira Sans SemiBold Regular", label: "Fira Sans SemiBold Regular" },
  { value: "Helvetica Light Regular", label: "Helvetica Light Regular" },
  { value: "Helvetica Regular", label: "Helvetica Regular" },
  { value: "Lato Light Regular", label: "Lato Light Regular" },
  { value: "Lato Regular", label: "Lato Regular" },
  { value: "Montserrat Bold", label: "Montserrat Bold" },
  {
    value: "Montserrat ExtraLight Regular",
    label: "Montserrat ExtraLight Regular",
  },
  { value: "Montserrat Thin Italic", label: "Montserrat Thin Italic" },
  { value: "Montserrat Light Regular", label: "Montserrat Light Regular" },
  { value: "Montserrat Medium Regular", label: "Montserrat Medium Regular" },
  { value: "Montserrat Regular", label: "Montserrat Regular" },
  { value: "Montserrat SemiBold Regular", label: "Montserrat SemiBold Regular" },
  { value: "Montserrat Thin Regular", label: "Montserrat Thin Regular" },
  { value: "Myriad Pro Regular", label: "Myriad Pro Regular" },
];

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

export default function GlimpseEditor() {
  const [items, setItems] = useState<GlimpseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);

      const data = await api.cms.getGlimpse();
      const list = (data || []) as GlimpseItem[];

      const enhanced = list.map((item, index) => ({
        ...item,
        // fallbacks for old data
        left_heading_line1: item.left_heading_line1 || DEFAULT_LEFT_HEADING_1,
        left_heading_line2: item.left_heading_line2 || DEFAULT_LEFT_HEADING_2,
        left_body: item.left_body || DEFAULT_LEFT_BODY,
        overlay_style: item.overlay_style || { ...defaultOverlayStyle },
        card_width: item.card_width ?? 0,
        card_height: item.card_height ?? 0,
        display_order: item.display_order ?? index,
        isNew: false,
        isDirty: false,
      }));

      setItems(enhanced);
    } catch (error) {
      console.error("Failed to load glimpse:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    const tempId = -Date.now();
    const newItem: GlimpseItem = {
      id: tempId,
      title: "New Card",
      description: "",
      left_heading_line1: DEFAULT_LEFT_HEADING_1,
      left_heading_line2: DEFAULT_LEFT_HEADING_2,
      left_body: DEFAULT_LEFT_BODY,
      label1: "",
      label2: "",
      image_url: "",
      image_external_url: "",
      video_url: "",
      video_external_url: "",
      overlay_style: { ...defaultOverlayStyle },
      card_width: 0,
      card_height: 0,
      display_order: items.length,
      isNew: true,
      isDirty: true,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleUpdate = (id: number, updates: Partial<GlimpseItem>) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...updates, isDirty: true } : item
      )
    );
  };

  const handleDelete = (id: number) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item && !item.isNew) {
        setDeletedIds((old) => [...old, id]);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  // ensure only one media per card
  const setSingleMedia = (
    id: number,
    field: "image_url" | "image_external_url" | "video_url" | "video_external_url",
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          image_url: "",
          image_external_url: "",
          video_url: "",
          video_external_url: "",
          [field]: value,
          isDirty: true,
        };
      })
    );
  };

  const updateOverlayStyle = (
    id: number,
    key: keyof OverlayTextStyle,
    value: any
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const currentStyle = item.overlay_style || { ...defaultOverlayStyle };
        return {
          ...item,
          overlay_style: {
            ...currentStyle,
            [key]: value,
          },
          isDirty: true,
        };
      })
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // 1. normalise order
      const ordered = items.map((it, index) => ({
        ...it,
        display_order: index,
      }));
      setItems(ordered);

      // 2. create/update cards
      for (const item of ordered) {
        const { isNew, isDirty, ...payload } = item;
        if (!isDirty && !isNew) continue;

        if (isNew) {
          const { id: _temp, ...createPayload } = payload;
          const created = (await api.cms.createGlimpse(
            createPayload
          )) as GlimpseItem;

          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? {
                    ...created,
                    overlay_style:
                      created.overlay_style ||
                      item.overlay_style ||
                      defaultOverlayStyle,
                    isNew: false,
                    isDirty: false,
                  }
                : it
            )
          );
        } else {
          await api.cms.updateGlimpse(item.id, payload);
        }
      }

      // 3. deletions
      for (const id of deletedIds) {
        await api.cms.deleteGlimpse(id);
      }

      await loadAll();
      setDeletedIds([]);
      alert("Glimpse section saved successfully!");
    } catch (error) {
      console.error("Failed to save glimpse:", error);
      alert("Failed to save Glimpse section");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl space-y-6">
      {/* SECTION TITLE */}
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-3xl font-bold text-gray-900">Glimpse of Lakshya</h2>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <Plus className="w-5 h-5" />
          Add Card
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        Each card has its own left panel text (heading &amp; body) and one media
        item (image or video).
      </p>

      {/* CARD EDITOR LIST */}
      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-md p-6 space-y-5"
          >
            {/* Title + delete */}
            <div className="flex justify-between items-start">
              <input
                type="text"
                value={item.title || ""}
                onChange={(e) =>
                  handleUpdate(item.id, { title: e.target.value })
                }
                className="text-xl font-bold flex-1 border-b-2 border-transparent hover:border-gray-300 focus:border-teal-500 outline-none"
                placeholder="Card title (optional, not shown on image)"
              />
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            {/* LEFT PANEL TEXT (per card) */}
            <div className="bg-slate-50 rounded-lg border p-4 space-y-4">
              <h3 className="text-sm font-semibold text-gray-800">
                Left panel text (above the card)
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Heading line 1
                  </label>
                  <input
                    type="text"
                    value={item.left_heading_line1}
                    onChange={(e) =>
                      handleUpdate(item.id, {
                        left_heading_line1: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    placeholder="Today's Lakshyan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Heading line 2
                  </label>
                  <input
                    type="text"
                    value={item.left_heading_line2}
                    onChange={(e) =>
                      handleUpdate(item.id, {
                        left_heading_line2: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    placeholder="Tomorrow's Leader"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Body text
                </label>
                <textarea
                  value={item.left_body}
                  onChange={(e) =>
                    handleUpdate(item.id, { left_body: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="Join a dynamic crew driven by passion and purpose..."
                />
              </div>
            </div>

            {/* Width / height */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Card width (% of row)
                </label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={item.card_width ?? 0}
                  onChange={(e) =>
                    handleUpdate(item.id, {
                      card_width: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="e.g. 60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Card height (px)
                </label>
                <input
                  type="number"
                  min={80}
                  max={600}
                  value={item.card_height ?? 0}
                  onChange={(e) =>
                    handleUpdate(item.id, {
                      card_height: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                  placeholder="e.g. 280"
                />
              </div>
            </div>

            {/* Overlay text inside media */}
            <div className="border rounded-lg p-4 space-y-3 bg-slate-50/40">
              <h3 className="text-sm font-semibold text-gray-800">
                Text inside card (over the media)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Line 1
                  </label>
                  <input
                    type="text"
                    value={item.label1 || ""}
                    onChange={(e) =>
                      handleUpdate(item.id, { label1: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    placeholder="e.g. Streamlined"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Line 2
                  </label>
                  <input
                    type="text"
                    value={item.label2 || ""}
                    onChange={(e) =>
                      handleUpdate(item.id, { label2: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    placeholder="e.g. Recruitment Process"
                  />
                </div>
              </div>

              {/* Overlay style */}
              <div className="border-t pt-3 mt-2">
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  Overlay text style
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-1">
                      Font family
                    </label>
                    <select
                      value={
                        item.overlay_style?.fontFamily ??
                        defaultOverlayStyle.fontFamily
                      }
                      onChange={(e) =>
                        updateOverlayStyle(
                          item.id,
                          "fontFamily",
                          e.target.value as FontFamilyOption
                        )
                      }
                      className="w-full px-2 py-1 border rounded text-xs"
                    >
                      {FONT_FAMILY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 mb-1">
                      Font size (px)
                    </label>
                    <input
                      type="number"
                      min={8}
                      max={32}
                      value={
                        item.overlay_style?.fontSize ??
                        defaultOverlayStyle.fontSize
                      }
                      onChange={(e) =>
                        updateOverlayStyle(
                          item.id,
                          "fontSize",
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full px-2 py-1 border rounded text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-500 mb-1">
                      Text color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={
                          item.overlay_style?.color ?? defaultOverlayStyle.color
                        }
                        onChange={(e) =>
                          updateOverlayStyle(item.id, "color", e.target.value)
                        }
                        className="h-6 w-8 p-0 border rounded"
                      />
                      <input
                        type="text"
                        value={
                          item.overlay_style?.color ?? defaultOverlayStyle.color
                        }
                        onChange={(e) =>
                          updateOverlayStyle(item.id, "color", e.target.value)
                        }
                        className="flex-1 px-2 py-1 border rounded text-xs"
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-2">
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-1">
                      Weight
                    </label>
                    <select
                      value={
                        item.overlay_style?.fontWeight ??
                        defaultOverlayStyle.fontWeight
                      }
                      onChange={(e) =>
                        updateOverlayStyle(
                          item.id,
                          "fontWeight",
                          e.target.value === "bold" ? "bold" : "normal"
                        )
                      }
                      className="px-2 py-1 border rounded text-xs"
                    >
                      <option value="normal">Normal</option>
                      <option value="bold">Bold</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-1 mt-4 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={
                        item.overlay_style?.italic ?? defaultOverlayStyle.italic
                      }
                      onChange={(e) =>
                        updateOverlayStyle(
                          item.id,
                          "italic",
                          e.target.checked
                        )
                      }
                      className="h-3 w-3"
                    />
                    Italic
                  </label>
                </div>
              </div>
            </div>

            {/* Optional description */}
            <textarea
              value={item.description || ""}
              onChange={(e) =>
                handleUpdate(item.id, { description: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-2 border rounded-lg text-sm"
              placeholder="Optional longer description (not shown in current design)"
            />

            {/* MEDIA SECTION (Option A) */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* IMAGE BLOCK */}
              <div className="border rounded-lg p-4 space-y-3">
                <p className="text-sm font-semibold text-gray-800">
                  Image (optional)
                </p>

                <ImageUpload
                  label="Upload image"
                  currentUrl={item.image_url || ""}
                  onUpload={(url) => setSingleMedia(item.id, "image_url", url)}
                />

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Or use image URL
                  </label>
                  <input
                    type="text"
                    value={item.image_external_url || ""}
                    onChange={(e) =>
                      setSingleMedia(
                        item.id,
                        "image_external_url",
                        e.target.value
                      )
                    }
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              {/* VIDEO BLOCK */}
              <div className="border rounded-lg p-4 space-y-3">
                <p className="text-sm font-semibold text-gray-800">
                  Video (optional)
                </p>

                {/* Upload from device */}
                <VideoUpload
                  label="Upload video file (store URL in video_url)"
                  currentUrl={item.video_url || ""}
                  onUpload={(url) => setSingleMedia(item.id, "video_url", url)}
                />

                {/* Or paste uploaded URL */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Or paste uploaded video URL
                  </label>
                  <input
                    type="text"
                    value={item.video_url || ""}
                    onChange={(e) =>
                      setSingleMedia(item.id, "video_url", e.target.value)
                    }
                    className="mt-2 w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="https://example.com/video.mp4"
                  />
                </div>

                {/* External video URL */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Or use external video URL (YouTube / Vimeo / etc.)
                  </label>
                  <input
                    type="text"
                    value={item.video_external_url || ""}
                    onChange={(e) =>
                      setSingleMedia(
                        item.id,
                        "video_external_url",
                        e.target.value
                      )
                    }
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                    placeholder="https://youtu.be/..."
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* SAVE BUTTON */}
      <div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Glimpse Section"}
        </button>
      </div>
    </div>
  );
}
