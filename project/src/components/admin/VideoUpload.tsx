// src/components/admin/VideoUpload.tsx
import { useRef, useState } from "react";
import { api } from "../../lib/api";

type VideoUploadProps = {
  label: string;
  currentUrl?: string;
  onUpload: (url: string) => void;
};

export default function VideoUpload({
  label,
  currentUrl,
  onUpload,
}: VideoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // this uses the same /upload endpoint as ImageUpload
      const result = await api.upload(file);
      if (result?.url) {
        onUpload(result.url); // save URL into state (and later into DB)
      } else {
        alert("Upload failed: no URL returned");
      }
    } catch (err) {
      console.error("Video upload failed", err);
      alert("Video upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleClear = () => {
    onUpload("");
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">{label}</p>

      <div
        onClick={handleClick}
        className="relative flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg min-h-[140px] cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
      >
        {/* hidden input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleChange}
        />

        {currentUrl ? (
          <>
            {/* tiny preview – you can add controls if you like */}
            <video
              src={currentUrl}
              className="w-full h-full object-cover rounded-lg"
              muted
              loop
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs"
            >
              ✕
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <span className="text-2xl mb-1">🎬</span>
            <span className="text-xs font-medium">
              {uploading ? "Uploading..." : "Upload Video"}
            </span>
            <span className="text-[10px] mt-1">
              Click to choose a file
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

