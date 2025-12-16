import React from "react";

const ImageUpload = ({ image, setImage }) => {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
    }
  };

  return (
    <div className="mb-4">
      {/* Hidden file input */}
      <input
        type="file"
        id="strayImage"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Clickable upload area */}
      <label
        htmlFor="strayImage"
        className="w-full h-40 border-2 border-dashed border-orange-300
                   rounded-lg flex flex-col items-center justify-center
                   cursor-pointer hover:bg-orange-50 transition"
      >
        {image ? (
          <img
            src={URL.createObjectURL(image)}
            alt="Preview"
            className="h-full object-contain rounded"
          />
        ) : (
          <>
            <p className="text-lg font-semibold">📷 Click to upload image</p>
            <p className="text-sm text-gray-500">or choose from gallery</p>
          </>
        )}
      </label>
    </div>
  );
};

export default ImageUpload;