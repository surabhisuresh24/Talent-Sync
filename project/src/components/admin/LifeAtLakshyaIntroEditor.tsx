// src/components/admin/LifeAtLakshyaIntroEditor.tsx
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

interface LifeAtIntro {
  id?: number;
  heading: string;
  description: string;
  primary_button_label: string;
  primary_button_url: string;
  secondary_button_label: string;
  secondary_button_url: string;
}

const defaultIntro: LifeAtIntro = {
  heading: "Here Growth Meets Belonging!",
  description:
    "At IIC Lakshya, work is a journey of growth, collaboration, and impact where supportive culture and inspiring leaders help you feel valued and bring out your best.",
  primary_button_label: "Explore Videos",
  primary_button_url: "",
  secondary_button_label: "Explore Photos",
  secondary_button_url: "",
};

export default function LifeAtLakshyaIntroEditor() {
  const [intro, setIntro] = useState<LifeAtIntro>(defaultIntro);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadIntro = async () => {
      try {
        const data = await api.cms.getLifeAtLakshyaIntro?.();
        if (data) {
          setIntro({ ...defaultIntro, ...data });
        }
      } catch (error) {
        console.error("Failed to load Life at Lakshya intro:", error);
      }
    };
    loadIntro();
  }, []);

  const handleChange = (field: keyof LifeAtIntro, value: string) => {
    setIntro((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      if (intro.id != null) {
        // update existing intro (id-based API)
        await api.cms.updateLifeAtLakshyaIntro(intro.id, intro);
      } else {
        // create intro if it doesn't exist
        await api.cms.createLifeAtLakshyaIntro?.(intro);
      }
    } catch (error) {
      console.error("Failed to save Life at Lakshya intro:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Life at Lakshya – Main Section
        </h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Intro"}
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Heading
          </label>
          <input
            type="text"
            value={intro.heading}
            onChange={(e) => handleChange("heading", e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
            placeholder="Main title (e.g. Here Growth Meets Belonging!)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={intro.description}
            onChange={(e) => handleChange("description", e.target.value)}
            rows={4}
            className="w-full px-4 py-2 border rounded-lg"
            placeholder="Short description for Life at Lakshya section"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Primary / Explore Video */}
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-800">
              Explore Video Button
            </h3>
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Button Label
              </label>
              <input
                type="text"
                value={intro.primary_button_label}
                onChange={(e) =>
                  handleChange("primary_button_label", e.target.value)
                }
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Explore Videos"
              />
            </div>
          </div>

          {/* Secondary / Explore Photo */}
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-800">
              Explore Photo Button
            </h3>
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Button Label
              </label>
              <input
                type="text"
                value={intro.secondary_button_label}
                onChange={(e) =>
                  handleChange("secondary_button_label", e.target.value)
                }
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Explore Photos"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
