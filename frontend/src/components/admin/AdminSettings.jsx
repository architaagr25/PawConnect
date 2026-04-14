// frontend/src/components/admin/AdminSettings.jsx
import React, { useState, useEffect } from "react";

import API_BASE_URL from "../../config/api";
const API = `${API_BASE_URL}/api/admin`;
const Section = ({ title, description, children }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-50">
      <h3 className="font-bold text-gray-800">{title}</h3>
      {description && (
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      )}
    </div>
    <div className="px-6 py-4">{children}</div>
  </div>
);

const Toggle = ({ label, description, value, onChange }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
    <div className="flex-1 pr-4">
      <p className="text-sm font-semibold text-gray-700">{label}</p>
      {description && (
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      )}
    </div>
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0
        ${value ? "bg-pink-500" : "bg-gray-200"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow
                        transition-transform duration-200 ${value ? "translate-x-5" : "translate-x-0"}`}
      />
    </button>
  </div>
);

const Field = ({ label, type = "text", value, onChange, placeholder }) => (
  <div className="py-3 border-b border-gray-50 last:border-0">
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
      {label}
    </label>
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

const DEFAULTS = {
  maintenanceMode: false,
  maintenanceMessage:
    "PawConnect is currently undergoing scheduled maintenance. We'll be back shortly!",
  adoptionsOpen: true,
  volunteerSignup: true,
  publicReports: true,
  emailNotifs: true,
  platformName: "PawConnect",
  supportEmail: "support@pawconnect.com",
  maxSupportVols: "5",
  adoptionConfirmationMessage:
    "Thank you for applying! We will review your application shortly and get back to you.",
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  // Load current settings
  useEffect(() => {
    fetch(`${API}/settings`)
      .then((r) => r.json())
      .then((data) => {
        setSettings((prev) => ({ ...prev, ...data }));
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  const set = (key) => (value) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${API}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Save failed");
      const updated = await res.json();
      setSettings((prev) => ({ ...prev, ...updated }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl animate-pulse">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-100 h-40"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Title + save */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-800 text-lg">Platform Settings</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Changes are saved to the database and apply immediately
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition
            ${
              saved
                ? "bg-green-500 text-white"
                : saving
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-pink-500 text-white hover:bg-pink-600"
            }`}
        >
          {saved ? "✓ Saved!" : saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Maintenance mode — highlighted */}
      <div
        className={`rounded-2xl border-2 p-5 transition-colors
                       ${
                         settings.maintenanceMode
                           ? "border-red-300 bg-red-50"
                           : "border-gray-100 bg-white"
                       }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-bold text-gray-800">🔧 Maintenance Mode</p>
              {settings.maintenanceMode && (
                <span className="text-[10px] bg-red-500 text-white font-bold px-2 py-0.5 rounded-full animate-pulse">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              When ON: all non-admin users see the maintenance page after login
              instead of their dashboard.
            </p>
          </div>
          <button
            onClick={() => set("maintenanceMode")(!settings.maintenanceMode)}
            className={`relative w-14 h-7 rounded-full transition-colors duration-200 shrink-0
              ${settings.maintenanceMode ? "bg-red-500" : "bg-gray-200"}`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow
                              transition-transform duration-200
                              ${settings.maintenanceMode ? "translate-x-7" : "translate-x-0"}`}
            />
          </button>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Maintenance Message
          </label>
          <textarea
            value={settings.maintenanceMessage}
            onChange={(e) => set("maintenanceMessage")(e.target.value)}
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none
                       focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            Displayed to users on the maintenance page
          </p>
        </div>
      </div>

      {/* Feature flags */}
      <Section
        title="Feature Flags"
        description="Enable or disable platform features globally"
      >
        <Toggle
          label="Adoptions Open"
          description="Allow users to submit adoption applications"
          value={settings.adoptionsOpen}
          onChange={set("adoptionsOpen")}
        />
        <Toggle
          label="Volunteer Sign-ups"
          description="Allow volunteers to join rescue cases"
          value={settings.volunteerSignup}
          onChange={set("volunteerSignup")}
        />
        <Toggle
          label="Public Report Submissions"
          description="Allow citizens to submit new stray reports"
          value={settings.publicReports}
          onChange={set("publicReports")}
        />
        <Toggle
          label="Email Notifications"
          description="Send automated emails on key events"
          value={settings.emailNotifs}
          onChange={set("emailNotifs")}
        />
      </Section>

      {/* Platform info */}
      <Section
        title="Platform Information"
        description="Basic information shown to users"
      >
        <Field
          label="Platform Name"
          value={settings.platformName}
          onChange={set("platformName")}
          placeholder="PawConnect"
        />
        <Field
          label="Support Email"
          type="email"
          value={settings.supportEmail}
          onChange={set("supportEmail")}
          placeholder="support@pawconnect.com"
        />
        <Field
          label="Max Support Volunteers per Case"
          type="number"
          value={String(settings.maxSupportVols)}
          onChange={set("maxSupportVols")}
          placeholder="5"
        />
      </Section>

      {/* Adoption message */}
      <Section
        title="Adoption Settings"
        description="Shown to adopters after they submit an application"
      >
        <div className="py-3">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Adoption Confirmation Message
          </label>
          <textarea
            value={settings.adoptionConfirmationMessage}
            onChange={(e) => set("adoptionConfirmationMessage")(e.target.value)}
            rows={4}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none
                       focus:outline-none focus:ring-2 focus:ring-pink-200"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            This exact message appears to adopters in a confirmation screen
            after they submit
          </p>
        </div>
      </Section>

      {/* Danger zone */}
      <Section
        title="Danger Zone"
        description="Irreversible actions — use with caution"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
            <div>
              <p className="text-sm font-semibold text-red-700">
                Clear All Pending Applications
              </p>
              <p className="text-xs text-red-400 mt-0.5">
                Permanently deletes all Pending adoption applications
              </p>
            </div>
            <button
              onClick={() => {
                if (window.confirm("Are you sure? This cannot be undone."))
                  alert("Connect this to your DELETE endpoint.");
              }}
              className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 font-semibold shrink-0 ml-3"
            >
              Clear
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
            <div>
              <p className="text-sm font-semibold text-red-700">
                Export All Data
              </p>
              <p className="text-xs text-red-400 mt-0.5">
                Download a JSON export of all reports and applications
              </p>
            </div>
            <button
              onClick={() => alert("Connect this to your export endpoint.")}
              className="text-xs bg-white text-red-500 border border-red-300 px-3 py-1.5 rounded-lg hover:bg-red-50 font-semibold shrink-0 ml-3"
            >
              Export
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}
