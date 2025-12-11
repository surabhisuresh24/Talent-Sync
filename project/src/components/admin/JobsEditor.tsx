import React from "react";

export type ImageUploadProps = {
  label: string;
  currentUrl?: string | null;
  onUpload: (url: string) => void;
  onClear?: () => void;
};

const FILE_BASE =
  import.meta.env.VITE_FILE_BASE_URL || "http://localhost:3000";

function resolveImageUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads")) return `${FILE_BASE}${url}`;
  return url;
}

export default function ImageUpload({
  label,
  currentUrl,
  onUpload,
  onClear,
}: ImageUploadProps) {
  const handleChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const apiBase =
        import.meta.env.VITE_API_URL || "http://localhost:3000/api";

      const res = await fetch(`${apiBase}/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();
      // data.url should now be full URL from backend
      onUpload(data.url);
    } catch (err) {
      console.error("Upload error", err);
      alert("Failed to upload image");
    }
  };

  const previewUrl = resolveImageUrl(currentUrl || undefined);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="flex gap-4 items-start">
        {/* Upload area */}
        <label className="flex flex-col items-center justify-center w-40 h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-teal-500 transition">
          <span className="text-xs text-gray-500">Upload Image</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleChange}
          />
        </label>

        {/* Preview */}
        {previewUrl && (
          <div className="relative w-40 h-32 overflow-hidden rounded-lg border bg-gray-50">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                className="absolute top-1 right-1 rounded-full bg-red-500 text-white text-xs w-5 h-5 leading-5 text-center"
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
