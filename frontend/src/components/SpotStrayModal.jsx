import React, { useState } from "react";
import { createReport } from "../api/ReportAPI";

const SpotStrayModal = ({ isOpen, onClose, userId, refreshReports }) => {
  const [form, setForm] = useState({
    imageUrl: "",
    animalType: "",
    description: "",
    location: { lat: "", lng: "" },
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const data = { ...form, citizenId: userId };
    await createReport(data);
    refreshReports();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl p-6 w-[90%] max-w-lg">
        <h3 className="text-2xl font-bold mb-4">🐾 Spot a Stray</h3>
        <input
          name="imageUrl"
          placeholder="Image URL"
          className="w-full border p-2 rounded mb-3"
          onChange={handleChange}
        />
        <select
          name="animalType"
          className="w-full border p-2 rounded mb-3"
          onChange={handleChange}
        >
          <option>Dog</option>
          <option>Cat</option>
          <option>Other</option>
        </select>
        <textarea
          name="description"
          placeholder="Short description"
          className="w-full border p-2 rounded mb-3"
          onChange={handleChange}
        />
        <input
          name="lat"
          placeholder="Latitude"
          className="w-full border p-2 rounded mb-3"
          onChange={(e) =>
            setForm({
              ...form,
              location: { ...form.location, lat: e.target.value },
            })
          }
        />
        <input
          name="lng"
          placeholder="Longitude"
          className="w-full border p-2 rounded mb-3"
          onChange={(e) =>
            setForm({
              ...form,
              location: { ...form.location, lng: e.target.value },
            })
          }
        />

        <div className="flex justify-between mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpotStrayModal;
