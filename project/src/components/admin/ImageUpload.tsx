import { useRef, useState } from "react";
import { api } from "../../lib/api";

type ImageUploadProps = {
  label: string;
  currentUrl?: string;
  onUpload: (url: string) => void;
};

export default function ImageUpload({
  label,
  currentUrl,
  onUpload,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // upload to backend
      const result = await api.upload(file);
      // result should be { url: "http://localhost:3000/uploads/xyz.png" }
      if (result?.url) {
        onUpload(result.url);
      } else {
        alert("Upload failed: no URL returned");
      }
    } catch (error) {
      console.error("Upload failed", error);
      alert("Upload failed");
    } finally {
      setUploading(false);
      // clear input so same file can be re-selected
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
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleChange}
        />

        {/* Preview OR upload UI */}
        {currentUrl ? (
          <>
            <img
              src={currentUrl}
              alt="Preview"
              className="w-full h-full object-cover rounded-lg"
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
            <span className="text-2xl mb-1">⬆️</span>
            <span className="text-xs font-medium">
              {uploading ? "Uploading..." : "Upload Image"}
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
