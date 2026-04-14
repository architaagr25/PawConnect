// frontend/src/components/SpotStrayModal.jsx
import React, { useState } from "react";
import ImageUpload from "./ImageUpload";
import LocationPicker from "./LocationPicker";
import { useToast } from "./Toast";
import API_BASE_URL from "../config/api";

const SpotStrayModal = ({ onClose }) => {
  const toast = useToast();
  const [image, setImage] = useState(null);
  const [animal, setAnimal] = useState("");
  const [otherAnimal, setOtherAnimal] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!image || !animal || !location) {
      toast.warning(
        "Missing fields",
        "Please upload an image, select an animal type, and pin a location.",
      );
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("image", image);

      const uploadRes = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("Image upload failed");
      const uploadData = await uploadRes.json();

      const payload = {
        imageUrl: uploadData.imageUrl,
        animalType: animal === "Other" ? otherAnimal : animal,
        description,
        location,
      };

      const res = await fetch(`${API_BASE_URL}/api/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Report creation failed");

      toast.success(
        "Stray reported! 🐾",
        "Volunteers in your area have been notified.",
      );
      onClose();
    } catch (err) {
      console.error("Report submit error:", err);
      toast.error(
        "Submission failed",
        "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white w-full max-w-3xl rounded-xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-[#352417]">🐾 Spot a Stray</h2>
          <button onClick={onClose} className="text-xl">
            ✖
          </button>
        </div>

        <ImageUpload image={image} setImage={setImage} />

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

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Condition / description"
          className="w-full border border-[#FFD09B] rounded-lg p-2 mb-4"
        />

        <LocationPicker onChange={setLocation} />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-[#352417] py-3 rounded-lg font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit Report"}
        </button>
      </div>
    </div>
  );
};

export default SpotStrayModal;
