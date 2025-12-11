import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import { Plus, Trash2 } from "lucide-react";
import ImageUpload from "./ImageUpload";

type DifferentItem = {
  id: number;
  title: string;
  subtitle?: string;
  description?: string;
  // media
  image_url?: string; // stored/uploaded image
  image_external_url?: string; // external image URL
  video_url?: string; // stored/uploaded video URL
  video_external_url?: string; // external video URL
  display_order: number;
};

// Helper to compare if two items are different (for updates)
function isItemChanged(a: DifferentItem, b: DifferentItem): boolean {
  const keys: (keyof DifferentItem)[] = [
    "title",
    "subtitle",
    "description",
    "image_url",
    "image_external_url",
    "video_url",
    "video_external_url",
    "display_order",
  ];
  return keys.some((k) => a[k] !== b[k]);
}

export default function WhatMakesDifferentEditor() {
  const [items, setItems] = useState<DifferentItem[]>([]);
  const [originalItems, setOriginalItems] = useState<DifferentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await api.cms.getWhatMakesDifferent();
      const list = (data || []) as DifferentItem[];
      setItems(list);
      setOriginalItems(list);
    } catch (error) {
      console.error("Failed to load items:", error);
    } finally {
      setLoading(false);
    }
  };

  // ---------- LOCAL (UNSAVED) ACTIONS ----------

  const handleAdd = () => {
    // temporary id (negative) so we know it's new
    const tempId = -Date.now();
    const newItem: DifferentItem = {
      id: tempId,
      title: "New Item",
      subtitle: "",
      description: "",
      image_url: "",
      image_external_url: "",
      video_url: "",
      video_external_url: "",
      display_order: items.length,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleUpdate = (id: number, updates: Partial<DifferentItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...updates } : it))
    );
  };

  const handleDelete = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // ---------- SAVE TO BACKEND ----------

  const handleSave = async () => {
    setSaving(true);
    try {
      // Ensure display_order matches current order in UI
      const orderedItems = items.map((it, index) => ({
        ...it,
        display_order: index,
      }));
      setItems(orderedItems);

      // 1) Handle creates for new items (id < 0)
      for (const item of orderedItems.filter((i) => i.id < 0)) {
        const { id, ...payload } = item; // remove temp id
        const created = await api.cms.createWhatMakesDifferent(payload);
        // Replace temp item in state with created (real id)
        setItems((prev) =>
          prev.map((it) => (it.id === id ? (created as DifferentItem) : it))
        );
      }

      // Refresh working list after possible creations
      let currentItems = await api.cms.getWhatMakesDifferent();
      currentItems = (currentItems || []) as DifferentItem[];

      // 2) Handle updates for existing items that changed
      for (const item of currentItems) {
        const original = originalItems.find((o) => o.id === item.id);
        const current = orderedItems.find((o) => o.id === item.id);
        if (current && original && isItemChanged(current, original)) {
          await api.cms.updateWhatMakesDifferent(item.id, current);
        }
      }

      // 3) Handle deletes: items that existed originally but are now missing
      for (const original of originalItems) {
        const stillExists = orderedItems.some((it) => it.id === original.id);
        if (!stillExists) {
          await api.cms.deleteWhatMakesDifferent(original.id);
        }
      }

      // Finally, reload clean data from backend
      await loadItems();

      alert("What Makes Us Different changes saved successfully!");
    } catch (error) {
      console.error("Failed to save What Makes Us Different:", error);
      alert(
        'Something went wrong while saving "What Makes Us Different" changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl space-y-8">
      {/* MAIN SECTION TITLE (static text heading) */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">
          What Makes Us Different
        </h2>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <Plus className="w-5 h-5" />
          Add Card
        </button>
      </div>

      {/* CARDS LIST */}
      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-md p-6 space-y-4"
          >
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-semibold text-gray-500">
                Card #{index + 1}
              </p>
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-600 hover:text-red-700"
                title="Delete card"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            {/* Two columns: left text, right media */}
            <div className="grid gap-6 md:grid-cols-[2fr,3fr] items-start">
              {/* LEFT: TEXT */}
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Card Title
                  </label>
                  <input
                    type="text"
                    value={item.title || ""}
                    onChange={(e) =>
                      handleUpdate(item.id, { title: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm font-semibold"
                    placeholder="Growth That Matters"
                  />
                </div>

                {/* Subtitle */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={item.subtitle || ""}
                    onChange={(e) =>
                      handleUpdate(item.id, { subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    placeholder="Short supporting line"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Description
                  </label>
                  <textarea
                    value={item.description || ""}
                    onChange={(e) =>
                      handleUpdate(item.id, { description: e.target.value })
                    }
                    rows={4}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                    placeholder="Longer description for this card..."
                  />
                </div>
              </div>

              {/* RIGHT: MEDIA (IMAGE + VIDEO OPTIONS) */}
              <div className="space-y-6">
                {/* IMAGE BLOCK */}
                <div className="border rounded-lg p-4 space-y-3">
                  <p className="text-sm font-semibold text-gray-800">
                    Image (optional)
                  </p>

                  <ImageUpload
                    label="Upload image"
                    currentUrl={item.image_url || ""}
                    onUpload={(url) =>
                      handleUpdate(item.id, { image_url: url })
                    }
                  />

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Or use image URL
                    </label>
                    <input
                      type="text"
                      value={item.image_external_url || ""}
                      onChange={(e) =>
                        handleUpdate(item.id, {
                          image_external_url: e.target.value,
                        })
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

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Upload video file (store URL in <code>video_url</code>)
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      className="w-full text-xs"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          // Implement upload if needed, then:
                          // const uploadedUrl = await uploadVideo(file);
                          // handleUpdate(item.id, { video_url: uploadedUrl });
                          console.log("Selected video file", file);
                        } catch (err) {
                          console.error("Video upload not implemented:", err);
                        }
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Or use video URL (YouTube / Vimeo / etc.)
                    </label>
                    <input
                      type="text"
                      value={item.video_external_url || ""}
                      onChange={(e) =>
                        handleUpdate(item.id, {
                          video_external_url: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border rounded-lg text-xs"
                      placeholder="https://youtu.be/..."
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* SAVE BUTTON */}
      <div className="pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
