import { useState, useEffect, type CSSProperties } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";

/* ---------- TEXT STYLE TYPES (similar to Hero / Leaders) ---------- */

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

type TextStyle = {
  fontFamily: FontFamilyOption;
  fontSize: number; // px
  fontWeight: "normal" | "bold";
  italic: boolean;
  color: string;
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

const defaultTextStyle: TextStyle = {
  fontFamily: "system",
  fontSize: 16,
  fontWeight: "normal",
  italic: false,
  color: "#003057",
};

const ensureTextStyle = (style?: TextStyle): TextStyle => ({
  ...defaultTextStyle,
  ...(style || {}),
});

const styleToCss = (style?: TextStyle): CSSProperties => {
  if (!style) return {};
  return {
    fontFamily: style.fontFamily === "system" ? "inherit" : style.fontFamily,
    fontSize: `${style.fontSize || 16}px`,
    fontWeight: style.fontWeight || "normal",
    fontStyle: style.italic ? "italic" : "normal",
    color: style.color || "#000000",
  };
};

export default function PerksEditor() {
  const [items, setItems] = useState<any[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    loadItems();
  }, []);

  const normalizeItem = (item: any) => ({
    ...item,
    title_style: ensureTextStyle(item.title_style),
    description_style: ensureTextStyle(item.description_style),
    icon_size: item.icon_size ?? 40,
  });

  const loadItems = async () => {
    try {
      const data = await api.cms.getPerks();
      const list = Array.isArray(data) ? data : [];
      setItems(list.map(normalizeItem));
    } catch (error) {
      console.error("Failed to load perks:", error);
    }
  };

  const handleAdd = async () => {
    try {
      const payload = {
        title: "New Perk",
        description: "",
        icon: "", // image URL
        icon_size: 40,
        display_order: items.length,
        title_style: ensureTextStyle(),
        description_style: ensureTextStyle(),
      };

      const data = await api.cms.createPerk(payload);
      setItems((prev) => [...prev, normalizeItem(data)]);

      setSuccessMessage("New perk created.");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error("Failed to add perk:", error);
    }
  };

  const handleLocalChange = (id: number, field: string, value: any) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDelete = async (id: number) => {
    try {
      await api.cms.deletePerk(id);
      setItems((prev) => prev.filter((i) => i.id !== id));

      setSuccessMessage("Perk deleted.");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error("Failed to delete perk:", error);
    }
  };

  // FILE UPLOAD HANDLER – uses api.upload (top-level), not api.cms.uploadFile
  const handleIconUpload = async (id: number, file: File) => {
    try {
      const uploadRes = await api.upload(file); // ✅ uses existing upload helper
      const imageUrl = uploadRes.url; // backend should return { url: "..." }

      handleLocalChange(id, "icon", imageUrl);

      setSuccessMessage("Icon uploaded successfully!");
      setTimeout(() => setSuccessMessage(null), 2500);
    } catch (error) {
      console.error("Error uploading icon:", error);
    }
  };

  // SAVE ALL IN ONE CLICK
  const handleSaveAll = async () => {
    try {
      setSaving(true);

      for (const item of items) {
        await api.cms.updatePerk(item.id, item);
      }

      setSuccessMessage("All changes saved successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error("Failed to save all perks:", error);
    } finally {
      setSaving(false);
    }
  };

  const sortedItems = [...items].sort(
    (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
  );

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-3xl font-bold text-gray-900">Perks & Benefits</h2>

        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <Plus className="w-5 h-5" />
          Add Perk
        </button>
      </div>

      {successMessage && (
        <div className="mb-4 rounded-md bg-green-50 px-4 py-2 text-sm text-green-700 border border-green-200">
          {successMessage}
        </div>
      )}

      <div className="space-y-4">
        {sortedItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-md p-6 space-y-4 border border-gray-100"
          >
            {/* TITLE + DELETE */}
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={item.title || ""}
                  onChange={(e) =>
                    handleLocalChange(item.id, "title", e.target.value)
                  }
                  className="w-full border-b-2 border-transparent focus:border-teal-500 outline-none"
                  placeholder="Perk title"
                  style={{
                    ...styleToCss(item.title_style),
                    padding: "0.25rem 0",
                  }}
                />
              </div>

              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            {/* TITLE STYLE EDITOR */}
            <TextStyleEditor
              label="Title style"
              style={ensureTextStyle(item.title_style)}
              onChange={(key, value) =>
                handleLocalChange(item.id, "title_style", {
                  ...ensureTextStyle(item.title_style),
                  [key]: value,
                })
              }
            />

            {/* DESCRIPTION + STYLE */}
            <div className="space-y-2">
              <textarea
                value={item.description || ""}
                onChange={(e) =>
                  handleLocalChange(item.id, "description", e.target.value)
                }
                rows={3}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="Perk description"
                style={styleToCss(item.description_style)}
              />

              <TextStyleEditor
                label="Description style"
                style={ensureTextStyle(item.description_style)}
                onChange={(key, value) =>
                  handleLocalChange(item.id, "description_style", {
                    ...ensureTextStyle(item.description_style),
                    [key]: value,
                  })
                }
              />
            </div>

            {/* ICON UPLOAD + ICON SIZE */}
            <div className="grid grid-cols-1 md:grid-cols-[auto,1fr] gap-4 items-center">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Icon Image
                </label>

                <div className="flex items-center gap-4">
                  <label className="cursor-pointer px-4 py-2 bg-gray-200 rounded-lg text-sm flex items-center gap-2 hover:bg-gray-300">
                    <ImageIcon size={18} /> Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleIconUpload(item.id, file);
                      }}
                    />
                  </label>

                  {item.icon && (
                    <img
                      src={item.icon}
                      alt="icon preview"
                      className="rounded border object-contain"
                      style={{
                        width: item.icon_size ?? 40,
                        height: item.icon_size ?? 40,
                      }}
                    />
                  )}
                </div>
              </div>

              <div className="mt-4 md:mt-0">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Icon size (px)
                </label>
                <input
                  type="number"
                  min={16}
                  max={128}
                  value={item.icon_size ?? 40}
                  onChange={(e) =>
                    handleLocalChange(
                      item.id,
                      "icon_size",
                      Number(e.target.value) || 0
                    )
                  }
                  className="w-32 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* ORDER FIELD */}
            <div className="w-40">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display order
              </label>
              <input
                type="number"
                value={item.display_order ?? 0}
                onChange={(e) =>
                  handleLocalChange(
                    item.id,
                    "display_order",
                    Number(e.target.value)
                  )
                }
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        ))}
      </div>

      {/* SAVE ALL BUTTON */}
      {items.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- REUSABLE TEXT STYLE EDITOR ---------- */

type TextStyleEditorProps = {
  label: string;
  style: TextStyle;
  onChange: (key: keyof TextStyle, value: any) => void;
};

function TextStyleEditor({ label, style, onChange }: TextStyleEditorProps) {
  return (
    <div className="border rounded-lg p-3 bg-gray-50 space-y-2">
      <p className="text-xs font-semibold text-gray-700 mb-1">{label}</p>

      {/* Font family */}
      <label className="block text-[11px] text-gray-500 mb-1">
        Font family
      </label>
      <select
        value={style.fontFamily}
        onChange={(e) =>
          onChange("fontFamily", e.target.value as FontFamilyOption)
        }
        className="w-full px-2 py-1 border rounded text-xs mb-1"
      >
        {FONT_FAMILY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Font size */}
      <label className="block text-[11px] text-gray-500 mb-1">
        Font size (px)
      </label>
      <input
        type="number"
        min={8}
        max={80}
        value={style.fontSize}
        onChange={(e) => onChange("fontSize", Number(e.target.value) || 0)}
        className="w-full px-2 py-1 border rounded text-xs mb-1"
      />

      {/* Color */}
      <label className="block text-[11px] text-gray-500 mb-1">Text color</label>
      <div className="flex items-center gap-2 mb-1">
        <input
          type="color"
          value={style.color || "#000000"}
          onChange={(e) => onChange("color", e.target.value)}
          className="h-6 w-10 p-0 border rounded"
        />
        <input
          type="text"
          value={style.color || ""}
          onChange={(e) => onChange("color", e.target.value)}
          className="flex-1 px-2 py-1 border rounded text-xs"
          placeholder="#003057"
        />
      </div>

      {/* Weight & italic */}
      <div className="flex items-center justify-between gap-2 mt-1">
        <div>
          <label className="block text-[11px] text-gray-500 mb-1">
            Weight
          </label>
          <select
            value={style.fontWeight}
            onChange={(e) =>
              onChange(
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

        <div className="mt-5 flex items-center gap-1">
          <input
            id={`${label}-italic`}
            type="checkbox"
            checked={style.italic}
            onChange={(e) => onChange("italic", e.target.checked)}
            className="h-3 w-3"
          />
          <label
            htmlFor={`${label}-italic`}
            className="text-[11px] text-gray-700 select-none"
          >
            Italic
          </label>
        </div>
      </div>
    </div>
  );
}
