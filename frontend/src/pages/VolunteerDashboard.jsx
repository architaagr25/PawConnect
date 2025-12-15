import React from "react";

const VolunteerDashboard = () => {
  return (
    <section className="min-h-screen bg-[#FFF7E0]">
      {/* Navbar */}
      <nav className="bg-[#4A2C00] text-white py-4 px-6 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">🐾 PawConnect</h1>

        <div className="flex items-center gap-4">
          <span className="text-sm bg-[#7C5011] px-3 py-1 rounded-full">
            Role: Volunteer
          </span>
          <button
            className="bg-white text-[#4A2C00] px-4 py-2 rounded-full font-semibold hover:bg-[#f5e4c3] transition"
          >
            Switch Role
          </button>
        </div>
      </nav>

      {/* Content placeholder */}
      <div className="p-8 text-[#4A2C00]">
        <h2 className="text-3xl font-extrabold mb-4">Volunteer Dashboard</h2>
        <p>Welcome, Volunteer! Your assigned reports and activities will appear here soon.</p>
      </div>
    </section>
  );
};

export default VolunteerDashboard;
