import React, { useState } from "react";
import SpotStrayModal from "../components/SpotStrayModal";

const CitizenDashboard = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8]">

      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-4 bg-white shadow-md">
        <h1 className="text-xl font-bold">🐾 PawConnect</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-300 px-5 py-2 rounded-lg font-medium"
        >
          + Spot a Stray
        </button>
      </nav>

      {/* Dashboard Content */}
      <h2 className="text-3xl font-bold text-center mt-10">
        Citizen Dashboard
      </h2>

      {/* Modal */}
      {showModal && (
        <SpotStrayModal onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

export default CitizenDashboard;



