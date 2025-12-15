import React, { useState } from "react";
import LocationPicker from "../components/LocationPicker";

const CitizenDashboard = () => {
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    animal: "",
    otherAnimal: "",
    description: "",
    location: null,
  });

  const reports = [
    {
      id: 1,
      animal: "Dog",
      description: "Injured near park",
      location: "Central Park, New Delhi",
      status: "Rescued",
      img: "https://images.unsplash.com/photo-1558788353-f76d92427f16?w=500",
    },
    {
      id: 2,
      animal: "Cat",
      description: "Kitten stuck on tree",
      location: "Sector 12",
      status: "In Progress",
      img: "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=500",
    },
  ];

  const statusColor = (status) => {
    if (status === "Pending") return "bg-[#FFD09B] text-[#8B4C2F]";
    if (status === "In Progress") return "bg-[#FFB0B0] text-[#8B4C2F]";
    if (status === "Rescued") return "bg-green-200 text-green-900";
    return "bg-gray-200";
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8]">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-4 bg-white shadow-md rounded-b-xl">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <h1 className="text-xl font-bold text-[#8B4C2F]">PawConnect</h1>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] px-5 py-2 rounded-lg font-medium text-[#8B4C2F]"
        >
          + Spot a Stray
        </button>
      </nav>

      {/* Dashboard */}
      <div className="p-8">
        <h2 className="text-3xl font-bold text-[#8B4C2F] text-center mb-8">
          Citizen Dashboard
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reports.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden border border-[#FFD09B]/40"
            >
              <img
                src={r.img}
                alt={r.animal}
                className="w-full h-52 object-cover"
              />

              <div className="p-4">
                <div className="flex justify-between mb-2">
                  <h3 className="font-semibold text-[#8B4C2F]">{r.animal}</h3>
                  <span
                    className={`px-3 py-1 text-xs rounded-full ${statusColor(
                      r.status
                    )}`}
                  >
                    {r.status}
                  </span>
                </div>

                <p className="text-sm text-gray-700">{r.description}</p>
                <p className="text-xs text-gray-500 mt-2">📍 {r.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
{/* Spot a Stray Modal */}
{showModal && (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center sm:items-center z-50 overflow-y-auto p-4">
    <div className="relative bg-white w-full sm:w-[90%] md:w-[500px] lg:w-[600px] rounded-2xl p-6 shadow-lg border border-[#FFD09B]/50 max-h-[95vh] overflow-y-auto">
      
      {/* Close Button */}
      <button
        onClick={() => setShowModal(false)}
        className="absolute top-4 right-4 text-gray-600 hover:text-black text-lg sm:text-xl"
      >
        ✖
      </button>

      {/* Heading */}
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#8B4C2F] mb-2 sm:mb-4 text-center lg:text-left">
        🐾 Spot a Stray
      </h2>
      <p className="text-sm sm:text-base text-gray-600 mb-4 text-center lg:text-left">
        Help us locate animals in need 🐶🐱
      </p>

      {/* Image Upload */}
      <div className="border-2 border-dashed border-[#FFD09B] rounded-lg p-4 sm:p-6 text-center mb-4 cursor-pointer hover:bg-[#FFF7E0]">
        📷 Click / Drag image or choose from gallery
      </div>

      <form className="space-y-4">
        {/* Animal Type */}
        <div>
          <label className="text-sm sm:text-base font-medium text-[#8B4C2F]">
            Animal Type *
          </label>
          <select
            value={form.animal}
            onChange={(e) =>
              setForm({ ...form, animal: e.target.value })
            }
            className="w-full border border-[#FFD09B] rounded-lg p-2 sm:p-2.5"
          >
            <option value="">Select</option>
            <option>Dog</option>
            <option>Cat</option>
            <option>Cow</option>
            <option>Bird</option>
            <option>Other</option>
          </select>
        </div>

        {form.animal === "Other" && (
          <input
            type="text"
            placeholder="Enter animal name"
            value={form.otherAnimal}
            onChange={(e) =>
              setForm({ ...form, otherAnimal: e.target.value })
            }
            className="w-full border border-[#FFD09B] rounded-lg p-2 sm:p-2.5"
          />
        )}

        {/* Location Picker */}
        <div>
          <label className="text-sm sm:text-base font-medium text-[#8B4C2F] mb-1 block">
            Location *
          </label>
          <LocationPicker
            setLocation={(loc) => setForm({ ...form, location: loc })}
          />
          {form.location && (
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              📍 {form.location.address}
              <br />
              Lat: {form.location.lat}, Lng: {form.location.lng}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="text-sm sm:text-base font-medium text-[#8B4C2F]">
            Description *
          </label>
          <textarea
            rows={3}
            placeholder="Describe condition..."
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="w-full border border-[#FFD09B] rounded-lg p-2 sm:p-2.5"
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={() => setShowModal(false)}
            className="px-4 py-2 border border-[#FFD09B] rounded-lg w-full sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-[#8B4C2F] w-full sm:w-auto"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  </div>
)}

    </div>
  );
};

export default CitizenDashboard;
