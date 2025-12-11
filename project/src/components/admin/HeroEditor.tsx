import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import ImageUpload from "./ImageUpload";

type NavItem = {
  id: string;
  label: string;
  targetId: string;
  href: string; // link for redirection
};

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

type HeroData = {
  // visual
  logo_url?: string;
  logo_width?: number; // px
  logo_height?: number; // px
  background_image?: string; // legacy / fallback
  background_image_desktop?: string;
  background_image_mobile?: string;

  // nav
  nav_items: NavItem[];

  // text
  title: string;
  title_highlight: string;
  title_highlight_bg: string;
  title_highlight_text_color: string;
  subtitle: string;
  search_placeholder: string;
  search_description: string;
  cta_text: string;
  cta_link: string;

  // styles PER TEXT BLOCK
  title_style: TextStyle;
  title_highlight_style: TextStyle;
  subtitle_style: TextStyle;
  cta_style: TextStyle;
  search_placeholder_style: TextStyle;
  search_description_style: TextStyle;
  nav_item_style: TextStyle;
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

const defaultStyle: TextStyle = {
  fontFamily: "system",
  fontSize: 16,
  fontWeight: "normal",
  italic: false,
  color: "#003057",
};

const emptyHero: HeroData = {
  logo_url: "",
  logo_width: 180,
  logo_height: 40,
  background_image: "",
  background_image_desktop: "",
  background_image_mobile: "",
  nav_items: [
    {
      id: "opening",
      label: "Opening Statement",
      targetId: "opening-statements",
      href: "#opening-statements",
    },
    {
      id: "why",
      label: "Why Join Us",
      targetId: "why-join-us",
      href: "#why-join-us",
    },
  ],
  title: "Grow your career with India’s No.1 Commerce Institute",
  title_highlight: "No.1",
  title_highlight_bg: "#ffcf3c",
  title_highlight_text_color: "#002b4f",
  subtitle: "Where Excellence is a Way of Life",
  search_placeholder: "Explore jobs",
  search_description: "34 Opportunities available to be a maximiser.",
  cta_text: "Explore jobs",
  cta_link: "#jobs",

  // styles
  title_style: { ...defaultStyle, fontSize: 40, fontWeight: "bold" },
  title_highlight_style: {
    ...defaultStyle,
    fontSize: 40,
    fontWeight: "bold",
    color: "#002b4f",
  },
  subtitle_style: { ...defaultStyle, fontSize: 22 },
  cta_style: {
    ...defaultStyle,
    fontSize: 16,
    fontWeight: "bold",
    color: "#003a65",
  },
  search_placeholder_style: {
    ...defaultStyle,
    fontSize: 16,
    color: "#ffffff",
  },
  search_description_style: { ...defaultStyle, fontSize: 14 },
  nav_item_style: {
    ...defaultStyle,
    fontSize: 13,
    fontWeight: "bold",
    color: "#163A63",
  },
};

export default function HeroEditor() {
  const [hero, setHero] = useState<HeroData>(emptyHero);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadHero();
  }, []);

  const loadHero = async () => {
    try {
      const data = await api.cms.getHero();
      if (data) {
        setHero((prev) => ({
          ...prev,
          ...data,
          nav_items: data.nav_items || prev.nav_items,
          title_style: data.title_style || prev.title_style,
          title_highlight_style:
            data.title_highlight_style || prev.title_highlight_style,
          subtitle_style: data.subtitle_style || prev.subtitle_style,
          cta_style: data.cta_style || prev.cta_style,
          search_placeholder_style:
            data.search_placeholder_style || prev.search_placeholder_style,
          search_description_style:
            data.search_description_style || prev.search_description_style,
          nav_item_style: data.nav_item_style || prev.nav_item_style,
        }));
      }
    } catch (error) {
      console.error("Failed to load hero:", error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.cms.updateHero(hero);
      alert("Hero section saved successfully!");
    } catch (error) {
      console.error("Failed to save hero:", error);
      alert("Failed to save hero section");
    } finally {
      setSaving(false);
    }
  };

  const handleNavChange = (
    index: number,
    field: keyof NavItem,
    value: string
  ) => {
    const copy = [...hero.nav_items];
    copy[index] = { ...copy[index], [field]: value };
    setHero({ ...hero, nav_items: copy });
  };

  const handleAddNav = () => {
    setHero({
      ...hero,
      nav_items: [
        ...hero.nav_items,
        {
          id: `nav-${Date.now()}`,
          label: "New Item",
          targetId: "",
          href: "",
        },
      ],
    });
  };

  const handleRemoveNav = (index: number) => {
    const copy = [...hero.nav_items];
    copy.splice(index, 1);
    setHero({ ...hero, nav_items: copy });
  };

  // helper for updating any TextStyle field
  const updateStyle = (
    field:
      | "title_style"
      | "title_highlight_style"
      | "subtitle_style"
      | "cta_style"
      | "search_placeholder_style"
      | "search_description_style"
      | "nav_item_style",
    key: keyof TextStyle,
    value: any
  ) => {
    setHero((prev) => ({
      ...prev,
      [field]: {
        ...(prev[field] as TextStyle),
        [key]: value,
      },
    }));
  };

  return (
    <div className="max-w-5xl space-y-8">
      <h2 className="text-3xl font-bold text-gray-900">Hero Section</h2>

      {/* LOGO + NAVIGATION */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <h3 className="text-xl font-semibold mb-2">Logo & Navigation</h3>

        {/* Logo upload */}
        <ImageUpload
          label="Logo (top-center)"
          currentUrl={hero.logo_url || ""}
          onUpload={(url) => setHero({ ...hero, logo_url: url })}
        />

        {/* Logo sizing controls */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Logo width (px)
            </label>
            <input
              type="number"
              min={40}
              max={600}
              value={hero.logo_width ?? 240}
              onChange={(e) =>
                setHero({
                  ...hero,
                  logo_width: Number(e.target.value) || 0,
                })
              }
              className="w-full px-2 py-1 border rounded text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Logo height (px)
            </label>
            <input
              type="number"
              min={20}
              max={200}
              value={hero.logo_height ?? 60}
              onChange={(e) =>
                setHero({
                  ...hero,
                  logo_height: Number(e.target.value) || 0,
                })
              }
              className="w-full px-2 py-1 border rounded text-xs"
            />
          </div>
        </div>

        {/* Nav items */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-700">
              Navigation Buttons
            </h4>
            <button
              type="button"
              onClick={handleAddNav}
              className="px-3 py-1 text-xs rounded bg-teal-50 text-teal-700 border border-teal-200"
            >
              + Add Nav Item
            </button>
          </div>

          <div className="space-y-3">
            {hero.nav_items.map((item, index) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-[2fr,2fr,2fr,auto] gap-2 items-center"
              >
                {/* Label */}
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    handleNavChange(index, "label", e.target.value)
                  }
                  className="px-3 py-2 border rounded-lg text-sm"
                  placeholder="Button label"
                />

                {/* Target section id (in-page scroll) */}
                <input
                  type="text"
                  value={item.targetId}
                  onChange={(e) =>
                    handleNavChange(index, "targetId", e.target.value)
                  }
                  className="px-3 py-2 border rounded-lg text-sm"
                  placeholder="Target section id (e.g. jobs-section)"
                />

                {/* Link / href for redirection */}
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) =>
                    handleNavChange(index, "href", e.target.value)
                  }
                  className="px-3 py-2 border rounded-lg text-sm"
                  placeholder="Link (e.g. /careers#jobs or https://...)"
                />

                <button
                  type="button"
                  onClick={() => handleRemoveNav(index)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Nav item font style */}
          <div className="mt-4">
            <h5 className="text-xs font-semibold mb-1">
              Navigation Text Style
            </h5>
            <TextStyleEditor
              label="Nav Buttons"
              style={hero.nav_item_style}
              onChange={(key, value) =>
                updateStyle("nav_item_style", key, value)
              }
            />
          </div>
        </div>
      </div>

      {/* BACKGROUND IMAGES & TEXT */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <h3 className="text-xl font-semibold mb-2">Background & Text</h3>

        {/* Background images */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* DESKTOP */}
          <ImageUpload
            label="Desktop Background Image"
            currentUrl={hero.background_image_desktop || ""}
            onUpload={(url) =>
              setHero({
                ...hero,
                background_image_desktop: url,
              })
            }
          />

          {/* MOBILE */}
          <ImageUpload
            label="Mobile Background Image"
            currentUrl={hero.background_image_mobile || ""}
            onUpload={(url) =>
              setHero({
                ...hero,
                background_image_mobile: url,
              })
            }
          />
        </div>

        {/* Title text */}
        <div>
          <label className="block text-sm font-medium mb-2">Title</label>
          <input
            type="text"
            value={hero.title}
            onChange={(e) => setHero({ ...hero, title: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <p className="mt-1 text-xs text-gray-500">
            Clear this field to hide the title completely.
          </p>
        </div>

        {/* Title highlight chunk */}
        <div className="space-y-3">
          <label className="block text-sm font-medium">
            Title Highlight (for pill effect)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Highlight text
              </label>
              <input
                type="text"
                value={hero.title_highlight}
                onChange={(e) =>
                  setHero({ ...hero, title_highlight: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
                placeholder='e.g. "No.1"'
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Highlight background color
              </label>
              <input
                type="text"
                value={hero.title_highlight_bg}
                onChange={(e) =>
                  setHero({ ...hero, title_highlight_bg: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
                placeholder="#ffcf3c"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Highlight text color
              </label>
              <input
                type="text"
                value={hero.title_highlight_text_color}
                onChange={(e) =>
                  setHero({
                    ...hero,
                    title_highlight_text_color: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
                placeholder="#002b4f"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Clear the highlight text if you don&apos;t want the yellow pill.
          </p>
        </div>

        {/* Subtitle text */}
        <div>
          <label className="block text-sm font-medium mb-2">Subtitle</label>
          <textarea
            value={hero.subtitle}
            onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
            rows={2}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <p className="mt-1 text-xs text-gray-500">
            Clear to hide the subtitle.
          </p>
        </div>
      </div>

      {/* CTA & SEARCH BAR */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <h3 className="text-xl font-semibold mb-2">CTA & Job Search Bar</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">CTA Text</label>
            <input
              type="text"
              value={hero.cta_text}
              onChange={(e) =>
                setHero({ ...hero, cta_text: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg"
            />
            <p className="mt-1 text-xs text-gray-500">
              Clear to hide the CTA button text.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">CTA Link</label>
            <input
              type="text"
              value={hero.cta_link}
              onChange={(e) =>
                setHero({ ...hero, cta_link: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Job Search Placeholder
          </label>
          <input
            type="text"
            value={hero.search_placeholder}
            onChange={(e) =>
              setHero({ ...hero, search_placeholder: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Description Under Search Bar
          </label>
          <input
            type="text"
            value={hero.search_description}
            onChange={(e) =>
              setHero({ ...hero, search_description: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
      </div>

      {/* FONT SETTINGS – PER TEXT FIELD */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <h3 className="text-xl font-semibold mb-2">
          Font Styles (per text block)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Title style */}
          <TextStyleEditor
            label="Title"
            style={hero.title_style}
            onChange={(key, value) => updateStyle("title_style", key, value)}
          />

          {/* Title highlight style */}
          <TextStyleEditor
            label="Title Highlight"
            style={hero.title_highlight_style}
            onChange={(key, value) =>
              updateStyle("title_highlight_style", key, value)
            }
          />

          {/* Subtitle style */}
          <TextStyleEditor
            label="Subtitle"
            style={hero.subtitle_style}
            onChange={(key, value) =>
              updateStyle("subtitle_style", key, value)
            }
          />

          {/* CTA style */}
          <TextStyleEditor
            label="CTA Text"
            style={hero.cta_style}
            onChange={(key, value) => updateStyle("cta_style", key, value)}
          />

          {/* Search placeholder style */}
          <TextStyleEditor
            label="Search Placeholder"
            style={hero.search_placeholder_style}
            onChange={(key, value) =>
              updateStyle("search_placeholder_style", key, value)
            }
          />

          {/* Search description style */}
          <TextStyleEditor
            label="Search Description"
            style={hero.search_description_style}
            onChange={(key, value) =>
              updateStyle("search_description_style", key, value)
            }
          />
        </div>
      </div>

      <div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Hero Section"}
        </button>
      </div>
    </div>
  );
}

/**
 * Small reusable editor for a single TextStyle (family, size, bold, italic, color)
 */
type TextStyleEditorProps = {
  label: string;
  style: TextStyle;
  onChange: (key: keyof TextStyle, value: any) => void;
};

function TextStyleEditor({ label, style, onChange }: TextStyleEditorProps) {
  return (
    <div>
      <p className="text-sm font-semibold mb-2">{label}</p>

      {/* Font family */}
      <label className="block text-xs text-gray-500 mb-1">Font family</label>
      <select
        value={style.fontFamily}
        onChange={(e) =>
          onChange("fontFamily", e.target.value as FontFamilyOption)
        }
        className="w-full px-2 py-1 border rounded text-xs mb-2"
      >
        {FONT_FAMILY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Font size */}
      <label className="block text-xs text-gray-500 mb-1">
        Font size (px)
      </label>
      <input
        type="number"
        min={8}
        max={80}
        value={style.fontSize}
        onChange={(e) => onChange("fontSize", Number(e.target.value) || 0)}
        className="w-full px-2 py-1 border rounded text-xs mb-2"
      />

      {/* Text color */}
      <label className="block text-xs text-gray-500 mb-1">Text color</label>
      <div className="flex items-center gap-2 mb-2">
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
          <label className="block text-xs text-gray-500 mb-1">Weight</label>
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
            className="text-xs text-gray-700 select-none"
          >
            Italic
          </label>
        </div>
      </div>
    </div>
  );
}
