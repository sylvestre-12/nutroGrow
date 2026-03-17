"use client";
import { useState } from "react";

interface Props {
  onUpload: (file: File) => void;
}

export const ImageUploader: React.FC<Props> = ({ onUpload }) => {
  const [preview, setPreview] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    onUpload(file);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {preview && (
        <img
          src={preview}
          alt="Preview"
          className="w-32 h-32 rounded-full object-cover"
        />
      )}
      <input type="file" accept="image/*" onChange={handleChange} />
    </div>
  );
};