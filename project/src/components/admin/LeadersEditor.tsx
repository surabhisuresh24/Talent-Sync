import { useState, useEffect, type CSSProperties } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

/* ---------- TYPES SHARED WITH HERO EDITOR ---------- */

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

/* ---------- HELPERS ---------- */

const ensureStyle = (style?: TextStyle): TextStyle => ({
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

/* ---------- MAIN COMPONENT ---------- */

export default function LeadersEditor() {
  const [items, setItems] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const data = await api.cms.getLeaders();
      const normalized = (data || []).map((item: any) => ({
        ...item,
        name_style: ensureStyle(item.name_style),
        designation_style: ensureStyle(item.designation_style),
        department_style: ensureStyle(item.department_style),
        message_title_style: ensureStyle(item.message_title_style),
        message_style: ensureStyle(item.message_style),
      }));
      setItems(normalized);
    } catch (error) {
      console.error("Failed to load leaders:", error);
    }
  };

  const handleAdd = async () => {
    try {
      const payload = {
        name: "New Leader",
        designation: "",
        department: "",
        message_title: "",
        message: "",
        image: "",
        display_order: items.length,
        name_style: ensureStyle(),
        designation_style: ensureStyle(),
        department_style: ensureStyle(),
        message_title_style: ensureStyle(),
        message_style: ensureStyle(),
      };

      const data = await api.cms.createLeader(payload);
      setItems([...items, data]);
    } catch (error) {
      console.error("Failed to add leader:", error);
    }
  };

  const handleLocalChange = (id: number, updates: any) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleSaveAll = async () => {
    try {
      setIsSaving(true);
      await Promise.all(items.map((item) => api.cms.updateLeader(item.id, item)));
    } catch (error) {
      console.error("Failed to save leaders:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.cms.deleteLeader(id);
      setItems(items.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Failed to delete leader:", error);
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Leaders</h2>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <Plus className="w-5 h-5" /> Add Leader
        </button>
      </div>

      <div className="space-y-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-md p-6 space-y-6"
          >
            {/* NAME + DELETE */}
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Leader Name
                </label>
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) =>
                    handleLocalChange(item.id, { name: e.target.value })
                  }
                  className="w-full px-3 py-2 border-b-2 outline-none"
                  placeholder="Leader Name"
                  style={styleToCss(item.name_style)}
                />
              </div>
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-600"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <TextStyleEditor
              label="Name style"
              style={item.name_style}
              onChange={(key, value) =>
                handleLocalChange(item.id, {
                  name_style: { ...item.name_style, [key]: value },
                })
              }
            />

            {/* DESIGNATION */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Designation
              </label>
              <input
                type="text"
                value={item.designation || ""}
                onChange={(e) =>
                  handleLocalChange(item.id, { designation: e.target.value })
                }
                placeholder="Designation"
                className="w-full px-4 py-2 border rounded-lg"
                style={styleToCss(item.designation_style)}
              />
              <TextStyleEditor
                label="Designation style"
                style={item.designation_style}
                onChange={(key, value) =>
                  handleLocalChange(item.id, {
                    designation_style: {
                      ...item.designation_style,
                      [key]: value,
                    },
                  })
                }
              />
            </div>

            {/* DEPARTMENT */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Department
              </label>
              <input
                type="text"
                value={item.department || ""}
                onChange={(e) =>
                  handleLocalChange(item.id, { department: e.target.value })
                }
                placeholder="Department Name"
                className="w-full px-4 py-2 border rounded-lg"
                style={styleToCss(item.department_style)}
              />
              <TextStyleEditor
                label="Department style"
                style={item.department_style}
                onChange={(key, value) =>
                  handleLocalChange(item.id, {
                    department_style: {
                      ...item.department_style,
                      [key]: value,
                    },
                  })
                }
              />
            </div>

            {/* MESSAGE TITLE */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Message Title
              </label>
              <input
                type="text"
                value={item.message_title || ""}
                onChange={(e) =>
                  handleLocalChange(item.id, { message_title: e.target.value })
                }
                placeholder="Message Title (e.g. Empowering you. Everyday.)"
                className="w-full px-4 py-2 border rounded-lg"
                style={styleToCss(item.message_title_style)}
              />
              <TextStyleEditor
                label="Message title style"
                style={item.message_title_style}
                onChange={(key, value) =>
                  handleLocalChange(item.id, {
                    message_title_style: {
                      ...item.message_title_style,
                      [key]: value,
                    },
                  })
                }
              />
            </div>

            {/* MESSAGE BODY */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Message Body
              </label>
              <textarea
                value={item.message || ""}
                onChange={(e) =>
                  handleLocalChange(item.id, { message: e.target.value })
                }
                rows={4}
                placeholder="Leader Message"
                className="w-full px-4 py-2 border rounded-lg"
                style={styleToCss(item.message_style)}
              />
              <TextStyleEditor
                label="Message body style"
                style={item.message_style}
                onChange={(key, value) =>
                  handleLocalChange(item.id, {
                    message_style: {
                      ...item.message_style,
                      [key]: value,
                    },
                  })
                }
              />
            </div>

            {/* IMAGE UPLOADER – SMALL PREVIEW ONLY */}
            <div>
              <p className="block text-sm font-medium text-gray-700 mb-2">
                Leader Image
              </p>
              <div className="inline-block max-w-[140px]">
                <ImageUpload
                  label=""
                  currentUrl={item.image}
                  onUpload={(url) =>
                    handleLocalChange(item.id, { image: url })
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* PAGE-LEVEL SAVE BUTTON */}
      <div className="mt-8">
        <button
          onClick={handleSaveAll}
          disabled={isSaving}
          className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-60"
        >
          {isSaving ? "Saving…" : "Save Leaders"}
        </button>
      </div>
    </div>
  );
}

/* ---------- REUSABLE TEXT STYLE EDITOR (same pattern as HeroEditor) ---------- */

type TextStyleEditorProps = {
  label: string;
  style: TextStyle;
  onChange: (key: keyof TextStyle, value: any) => void;
};

function TextStyleEditor({ label, style, onChange }: TextStyleEditorProps) {
  return (
    <div className="border rounded-lg p-3 bg-gray-50 space-y-2">
      <p className="text-xs font-semibold text-gray-700">{label}</p>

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
