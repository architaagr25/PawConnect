

import React, { useState } from "react";
import ImageUpload from "./ImageUpload";
import LocationPicker from "./LocationPicker";

const SpotStrayModal = ({ onClose }) => {
  const [image, setImage] = useState(null);
  const [animal, setAnimal] = useState("");
  const [otherAnimal, setOtherAnimal] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(null);

  const handleSubmit = () => {
    if (!image || !animal || !location) {
      alert("Please complete all required fields");
      return;
    }

    const payload = {
      image,
      animal: animal === "Other" ? otherAnimal : animal,
      description,
      location,
    };

    console.log("REPORT:", payload);
    alert("Stray reported successfully!");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white w-full max-w-3xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-[#352417]">
            🐾 Spot a Stray
          </h2>
          <button onClick={onClose} className="text-xl">✖</button>
        </div>

        {/* Image Upload  */}
        <ImageUpload image={image} setImage={setImage} />

        {/* Animal */}
        <select
          value={animal}
          onChange={(e) => setAnimal(e.target.value)}
          className="w-full border border-[#FFD09B] rounded-lg p-2 mb-3"
        >
          <option value="">Select Animal</option>
          <option>Dog</option>
          <option>Cat</option>
          <option>Cow</option>
          <option>Bird</option>
          <option>Other</option>
        </select>

        {animal === "Other" && (
          <input
            value={otherAnimal}
            onChange={(e) => setOtherAnimal(e.target.value)}
            placeholder="Enter animal name"
            className="w-full border border-[#FFD09B] rounded-lg p-2 mb-3"
          />
        )}

        {/* Description */}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Condition / description"
          className="w-full border border-[#FFD09B] rounded-lg p-2 mb-4"
        />

        {/* Location Picker */}
        <LocationPicker onChange={setLocation} />

        {/* Submit */}
        <button
          onClick={handleSubmit}
          className="w-full mt-6 bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-[#352417] py-3 rounded-lg font-semibold hover:opacity-90"
        >
          Submit Report
        </button>
      </div>
    </div>
  );
};

export default SpotStrayModal;