// frontend/src/components/admin/AdminSettings.jsx
import React, { useState } from "react";

const Section = ({ title, description, children }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-50">
      <h3 className="font-bold text-gray-800">{title}</h3>
      {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
    </div>
    <div className="px-6 py-4">{children}</div>
  </div>
);

const Toggle = ({ label, description, value, onChange }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
    <div>
      <p className="text-sm font-semibold text-gray-700">{label}</p>
      {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
    </div>
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0
        ${value ? "bg-pink-500" : "bg-gray-200"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200
          ${value ? "translate-x-5" : "translate-x-0"}`}
      />
    </button>
  </div>
);

const Field = ({ label, type = "text", value, onChange, placeholder }) => (
  <div className="py-3 border-b border-gray-50 last:border-0">
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm
                 focus:outline-none focus:ring-2 focus:ring-pink-200"
    />
  </div>
);

export default function AdminSettings() {
  // Platform toggles
  const [adoptionsOpen,    setAdoptionsOpen]    = useState(true);
  const [volunteerSignup,  setVolunteerSignup]  = useState(true);
  const [publicReports,    setPublicReports]    = useState(true);
  const [emailNotifs,      setEmailNotifs]      = useState(true);
  const [maintenanceMode,  setMaintenanceMode]  = useState(false);

  // Platform info
  const [platformName,     setPlatformName]     = useState("PawConnect");
  const [supportEmail,     setSupportEmail]     = useState("support@pawconnect.com");
  const [maxSupportVols,   setMaxSupportVols]   = useState("5");
  const [adoptionMsg,      setAdoptionMsg]      = useState("Thank you for applying! We will review your application shortly.");

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // In a real app this would POST to /api/admin/settings
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-800 text-lg">Platform Settings</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Configure PawConnect platform behaviour
          </p>
        </div>
        <button
          onClick={handleSave}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition
            ${saved
                ? "bg-green-500 text-white"
                : "bg-pink-500 text-white hover:bg-pink-600"}`}
        >
          {saved ? "✓ Saved!" : "Save Changes"}
        </button>
      </div>

      {/* Feature flags */}
      <Section
        title="Feature Flags"
        description="Enable or disable platform features globally"
      >
        <Toggle
          label="Adoptions Open"
          description="Allow users to submit adoption applications"
          value={adoptionsOpen}
          onChange={setAdoptionsOpen}
        />
        <Toggle
          label="Volunteer Sign-ups"
          description="Allow new volunteers to join rescue cases"
          value={volunteerSignup}
          onChange={setVolunteerSignup}
        />
        <Toggle
          label="Public Report Submissions"
          description="Allow citizens to submit new stray reports"
          value={publicReports}
          onChange={setPublicReports}
        />
        <Toggle
          label="Email Notifications"
          description="Send automated emails on key events"
          value={emailNotifs}
          onChange={setEmailNotifs}
        />
        <Toggle
          label="Maintenance Mode"
          description="Show maintenance page to all non-admin users"
          value={maintenanceMode}
          onChange={setMaintenanceMode}
        />
      </Section>

      {/* Platform info */}
      <Section
        title="Platform Information"
        description="Basic information shown to users"
      >
        <Field
          label="Platform Name"
          value={platformName}
          onChange={setPlatformName}
          placeholder="PawConnect"
        />
        <Field
          label="Support Email"
          type="email"
          value={supportEmail}
          onChange={setSupportEmail}
          placeholder="support@pawconnect.com"
        />
        <Field
          label="Max Support Volunteers per Case"
          type="number"
          value={maxSupportVols}
          onChange={setMaxSupportVols}
          placeholder="5"
        />
      </Section>

      {/* Adoption settings */}
      <Section
        title="Adoption Settings"
        description="Messages and behaviour for adoption flow"
      >
        <div className="py-3">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Adoption Confirmation Message
          </label>
          <textarea
            value={adoptionMsg}
            onChange={(e) => setAdoptionMsg(e.target.value)}
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none
                       focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            Shown to adopters after they submit an application
          </p>
        </div>
      </Section>

      {/* Danger zone */}
      <Section title="Danger Zone" description="Irreversible actions">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
            <div>
              <p className="text-sm font-semibold text-red-700">Clear All Pending Applications</p>
              <p className="text-xs text-red-400 mt-0.5">Permanently deletes all Pending adoption applications</p>
            </div>
            <button
              onClick={() => {
                if (window.confirm("Are you sure? This cannot be undone.")) {
                  alert("Feature coming soon — connect to your backend endpoint.");
                }
              }}
              className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg
                         hover:bg-red-600 font-semibold shrink-0 ml-3"
            >
              Clear
            </button>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
            <div>
              <p className="text-sm font-semibold text-red-700">Export All Data</p>
              <p className="text-xs text-red-400 mt-0.5">Download a JSON export of all reports and applications</p>
            </div>
            <button
              onClick={() => alert("Export feature — connect to your backend endpoint.")}
              className="text-xs bg-white text-red-500 border border-red-300 px-3 py-1.5
                         rounded-lg hover:bg-red-50 font-semibold shrink-0 ml-3"
            >
              Export
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}