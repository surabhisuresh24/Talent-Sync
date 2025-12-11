// src/components/admin/CoreValuesEditor.tsx
import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

type CoreValue = {
  id: number;

  title?: string;
  description?: string;

  letter?: string;
  line1?: string;
  line2?: string;

  icon_url?: string;
  icon_size?: number;

  letter_font_family?: string;
  letter_font_size?: number;
  letter_color?: string;
  letter_bold?: boolean;
  letter_italic?: boolean;

  text_font_family?: string;
  text_font_size?: number;
  text_color?: string;
  text_bold?: boolean;
  text_italic?: boolean;

  circle_diameter?: number;

  display_order?: number;

  // local flags
  isNew?: boolean;
  isDirty?: boolean;
};

const FONT_OPTIONS = [
  "system",
  "Montserrat",
  "Lato",
  "Helvetica",
  "Fira Sans",
  "Myriad Pro",
] as const;
type FontOption = (typeof FONT_OPTIONS)[number];

const DEFAULT_LETTER_FONT: FontOption = "Montserrat";
const DEFAULT_TEXT_FONT: FontOption = "Montserrat";

export default function CoreValuesEditor() {
  const [items, setItems] = useState<CoreValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = (await api.cms.getCoreValues()) as CoreValue[] | undefined;
      const list = Array.isArray(data) ? data : [];

      const sorted = [...list].sort(
        (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
      );

      const enhanced = sorted.map((item, index) => ({
        ...item,
        display_order: item.display_order ?? index,
        letter_font_family: item.letter_font_family || DEFAULT_LETTER_FONT,
        text_font_family: item.text_font_family || DEFAULT_TEXT_FONT,
        letter_font_size: item.letter_font_size ?? 72,
        text_font_size: item.text_font_size ?? 16,
        letter_color: item.letter_color || "#4aa5e8",
        text_color: item.text_color || "#c5d9e6",
        circle_diameter: item.circle_diameter ?? 96,
        icon_size: item.icon_size ?? 40,
        isNew: false,
        isDirty: false,
      }));

      setItems(enhanced);
      setDeletedIds([]);
    } catch (error) {
      console.error("Failed to load core values:", error);
    } finally {
      setLoading(false);
    }
  };

  const markDirty = (id: number, updates: Partial<CoreValue>) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...updates, isDirty: true } : item
      )
    );
  };

  const handleAdd = () => {
    const tempId = -Date.now();
    const newItem: CoreValue = {
      id: tempId,
      letter: "P",
      line1: "Passion",
      line2: "Towards Work",
      title: "Passion Towards Work",
      description: "",
      icon_url: "",
      icon_size: 40,
      letter_font_family: DEFAULT_LETTER_FONT,
      letter_font_size: 72,
      letter_color: "#4aa5e8",
      letter_bold: true,
      letter_italic: false,
      text_font_family: DEFAULT_TEXT_FONT,
      text_font_size: 16,
      text_color: "#c5d9e6",
      text_bold: false,
      text_italic: false,
      circle_diameter: 96,
      display_order: items.length,
      isNew: true,
      isDirty: true,
    };

    setItems((prev) => [...prev, newItem]);
  };

  const handleDelete = (id: number) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found && !found.isNew) {
        setDeletedIds((old) => [...old, id]);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // normalise order
      const ordered = items.map((item, index) => ({
        ...item,
        display_order: item.display_order ?? index,
      }));
      setItems(ordered);

      // create / update
      for (const item of ordered) {
        const { isNew, isDirty, id, ...payload } = item;
        if (!isNew && !isDirty) continue;

        // keep title in sync (for back-compat)
        if (!payload.title && (payload.line1 || payload.line2)) {
          payload.title = `${payload.line1 ?? ""} ${payload.line2 ?? ""}`.trim();
        }

        if (isNew) {
          const created = (await api.cms.createCoreValue(payload)) as CoreValue;
          setItems((prev) =>
            prev.map((it) =>
              it.id === item.id
                ? {
                    ...created,
                    isNew: false,
                    isDirty: false,
                  }
                : it
            )
          );
        } else {
          await api.cms.updateCoreValue(id, payload);
          setItems((prev) =>
            prev.map((it) =>
              it.id === id ? { ...it, isDirty: false } : it
            )
          );
        }
      }

      // deletions
      for (const id of deletedIds) {
        await api.cms.deleteCoreValue(id);
      }

      await loadItems();
      alert("Core Values saved successfully!");
    } catch (error) {
      console.error("Failed to save core values:", error);
      alert("Failed to save Core Values");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-3xl font-bold text-gray-900">Core Values</h2>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <Plus className="w-5 h-5" />
          Add Value
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-2">
        Each item controls one letter, its two text lines, and the icon &amp;
        styles shown in the Core Values section.
      </p>

      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-md p-6 space-y-4"
          >
            <div className="flex justify-between items-start gap-4">
              {/* LEFT: fields */}
              <div className="flex-1 space-y-4">
                {/* Letter + text */}
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Letter
                    </label>
                    <input
                      type="text"
                      maxLength={1}
                      value={item.letter ?? ""}
                      onChange={(e) =>
                        markDirty(item.id, { letter: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div className="col-span-5">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Line 1
                    </label>
                    <input
                      type="text"
                      value={item.line1 ?? ""}
                      onChange={(e) =>
                        markDirty(item.id, { line1: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div className="col-span-5">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Line 2
                    </label>
                    <input
                      type="text"
                      value={item.line2 ?? ""}
                      onChange={(e) =>
                        markDirty(item.id, { line2: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Optional description */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Description (optional, for internal use)
                  </label>
                  <textarea
                    value={item.description ?? ""}
                    onChange={(e) =>
                      markDirty(item.id, { description: e.target.value })
                    }
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>

                {/* Typography */}
                <div className="border rounded-lg p-3 space-y-3 bg-slate-50/60">
                  <p className="text-xs font-semibold text-gray-700">
                    Letter &amp; Text styles
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Letter styles */}
                    <div className="space-y-2">
                      <p className="text-[11px] text-gray-500 font-semibold">
                        Letter
                      </p>
                      <div className="flex gap-2">
                        <select
                          value={item.letter_font_family || DEFAULT_LETTER_FONT}
                          onChange={(e) =>
                            markDirty(item.id, {
                              letter_font_family: e.target.value,
                            })
                          }
                          className="w-1/2 px-2 py-1 border rounded text-xs"
                        >
                          {FONT_OPTIONS.map((f) => (
                            <option key={f} value={f}>
                              {f === "system" ? "System default" : f}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={32}
                          max={120}
                          value={item.letter_font_size ?? 72}
                          onChange={(e) =>
                            markDirty(item.id, {
                              letter_font_size: Number(e.target.value) || 0,
                            })
                          }
                          className="w-1/4 px-2 py-1 border rounded text-xs"
                          placeholder="Size"
                        />
                        <input
                          type="color"
                          value={item.letter_color ?? "#4aa5e8"}
                          onChange={(e) =>
                            markDirty(item.id, { letter_color: e.target.value })
                          }
                          className="w-1/4 h-8 border rounded"
                        />
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={item.letter_bold ?? true}
                            onChange={(e) =>
                              markDirty(item.id, {
                                letter_bold: e.target.checked,
                              })
                            }
                          />
                          Bold
                        </label>
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={item.letter_italic ?? false}
                            onChange={(e) =>
                              markDirty(item.id, {
                                letter_italic: e.target.checked,
                              })
                            }
                          />
                          Italic
                        </label>
                      </div>
                    </div>

                    {/* Text styles */}
                    <div className="space-y-2">
                      <p className="text-[11px] text-gray-500 font-semibold">
                        Text (lines)
                      </p>
                      <div className="flex gap-2">
                        <select
                          value={item.text_font_family || DEFAULT_TEXT_FONT}
                          onChange={(e) =>
                            markDirty(item.id, {
                              text_font_family: e.target.value,
                            })
                          }
                          className="w-1/2 px-2 py-1 border rounded text-xs"
                        >
                          {FONT_OPTIONS.map((f) => (
                            <option key={f} value={f}>
                              {f === "system" ? "System default" : f}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={10}
                          max={28}
                          value={item.text_font_size ?? 16}
                          onChange={(e) =>
                            markDirty(item.id, {
                              text_font_size: Number(e.target.value) || 0,
                            })
                          }
                          className="w-1/4 px-2 py-1 border rounded text-xs"
                          placeholder="Size"
                        />
                        <input
                          type="color"
                          value={item.text_color ?? "#c5d9e6"}
                          onChange={(e) =>
                            markDirty(item.id, { text_color: e.target.value })
                          }
                          className="w-1/4 h-8 border rounded"
                        />
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={item.text_bold ?? false}
                            onChange={(e) =>
                              markDirty(item.id, {
                                text_bold: e.target.checked,
                              })
                            }
                          />
                          Bold
                        </label>
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={item.text_italic ?? false}
                            onChange={(e) =>
                              markDirty(item.id, {
                                text_italic: e.target.checked,
                              })
                            }
                          />
                          Italic
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Icon & layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-700">
                      Icon image
                    </p>
                    {/* SMALL PREVIEW WRAPPER */}
                    <div className="inline-block max-w-[120px]">
                      <ImageUpload
                        label="Upload icon"
                        currentUrl={item.icon_url || ""}
                        onUpload={(url) =>
                          markDirty(item.id, { icon_url: url })
                        }
                      />
                    </div>
                    <label className="block text-xs font-medium text-gray-600 mt-2">
                      Icon size (px)
                    </label>
                    <input
                      type="number"
                      min={16}
                      max={96}
                      value={item.icon_size ?? 40}
                      onChange={(e) =>
                        markDirty(item.id, {
                          icon_size: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Circle diameter (px)
                      </label>
                      <input
                        type="number"
                        min={60}
                        max={140}
                        value={item.circle_diameter ?? 96}
                        onChange={(e) =>
                          markDirty(item.id, {
                            circle_diameter: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Display order
                      </label>
                      <input
                        type="number"
                        value={item.display_order ?? index}
                        onChange={(e) =>
                          markDirty(item.id, {
                            display_order: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: delete */}
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* SAVE BUTTON */}
      <div className="pt-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Core Values"}
        </button>
      </div>
    </div>
  );
}
