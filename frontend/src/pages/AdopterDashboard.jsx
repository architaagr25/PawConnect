// frontend/src/pages/AdopterDashboard.jsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import MyAdoptionRequests from "../components/MyAdoptionRequests";
import DashboardNav from "../components/DashboardNav";
import DashboardFooter from "../components/DashboardFooter";
import { useToast } from "../components/Toast";

const presetAvatars = [
  "/images/avatar1.jpg",
  "/images/avatar2.jpg",
  "/images/avatar3.jpg",
  "/images/avatar4.avif",
  "/images/avatar5.avif",
  "/images/avatar6.avif",
];

export default function AdopterDashboard() {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState("");
  const [myRequests, setMyRequests] = useState([]);

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showIdPopup, setShowIdPopup] = useState(false);
  const [showHomePopup, setShowHomePopup] = useState(false);
  const [showIdView, setShowIdView] = useState(false);
  const [showHomeView, setShowHomeView] = useState(false);
  const [selectedHomePhoto, setSelectedHomePhoto] = useState(null);

  const idInputRefDevice = useRef(null);
  const idInputRefCamera = useRef(null);
  const idInputRefReplace = useRef(null);
  const homeInputRefDevice = useRef(null);
  const homeInputRefCamera = useRef(null);
  const homeInputRefAddMore = useRef(null);
  const homeInputRefReplace = useRef(null);

  const [idProofUrl, setIdProofUrl] = useState(null);
  const [homePhotos, setHomePhotos] = useState([]);

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      if (res.data.avatar) {
        setAvatar(res.data.avatar);
        localStorage.setItem("avatar_" + res.data._id, res.data.avatar);
      }
      fetchDocuments();
    } catch {
      toast.error("Failed to load profile", "Please refresh the page.");
    }
  };

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        "http://localhost:5000/api/adopter/documents",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setIdProofUrl(res.data.idProofUrl);
      setHomePhotos(res.data.homePhotos);
    } catch {
      /* silent */
    }
  };

  const fetchMyRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/adoption/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyRequests(res.data);
    } catch {
      /* silent */
    }
  };

  useEffect(() => {
    fetchUser();
    fetchMyRequests();
  }, []);

  // Live-derived stats
  const statTotal = myRequests.length;
  const statPending = myRequests.filter((r) => r.status === "Pending").length;
  const statApproved = myRequests.filter((r) => r.status === "Approved").length;
  const statRejected = myRequests.filter((r) => r.status === "Rejected").length;

  const handleAvatarSelect = async (img) => {
    setAvatar(img);
    localStorage.setItem("avatar_" + user._id, img);
    setShowAvatarPicker(false);
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        "http://localhost:5000/api/adopter/update-avatar",
        { avatar: img },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success(
        "Avatar updated!",
        "Your profile picture has been changed.",
      );
    } catch {
      toast.error("Failed to update avatar", "Please try again.");
    }
  };

  const uploadFile = async (file, type) => {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("uploadType", type);
    try {
      await axios.post(
        "http://localhost:5000/api/adopter/upload-documents",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      fetchDocuments();
      toast.success("Uploaded!", "Your document has been saved.");
    } catch {
      toast.error("Upload failed", "Please try a JPG or PNG under 5MB.");
    }
  };

  const handleIdUpload = (e) => {
    if (e.target.files[0]) uploadFile(e.target.files[0], "idProof");
  };
  const handleHomeUpload = (e) => {
    if (e.target.files[0]) uploadFile(e.target.files[0], "homePhotos");
  };

  const handleDeleteId = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete("http://localhost:5000/api/adopter/delete-idproof", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIdProofUrl(null);
      setShowIdView(false);
      toast.success("ID proof removed", "You can upload a new one anytime.");
    } catch {
      toast.error("Delete failed", "Please try again.");
    }
  };

  const handleReplaceId = async (e) => {
    if (!e.target.files[0]) return;
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", e.target.files[0]);
      await axios.put(
        "http://localhost:5000/api/adopter/replace-idproof",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      fetchDocuments();
      setShowIdView(false);
      toast.success("ID proof replaced!", "Your new document has been saved.");
    } catch {
      toast.error("Replace failed", "Please try again.");
    }
  };

  const handleDeleteHome = async (photo) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete("http://localhost:5000/api/adopter/delete-homephoto", {
        headers: { Authorization: `Bearer ${token}` },
        data: { photoUrl: photo },
      });
      fetchDocuments();
      toast.success("Photo removed", "Home photo deleted.");
    } catch {
      toast.error("Delete failed", "Please try again.");
    }
  };

  const handleReplaceHome = async (e) => {
    if (!e.target.files[0] || !selectedHomePhoto) return;
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", e.target.files[0]);
      formData.append("oldPhoto", selectedHomePhoto);
      await axios.put(
        "http://localhost:5000/api/adopter/replace-homephoto",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      fetchDocuments();
      setShowHomeView(false);
      toast.success("Photo replaced!", "Your home photo has been updated.");
    } catch {
      toast.error("Replace failed", "Please try again.");
    }
  };

  const profileComplete = [
    !!idProofUrl,
    homePhotos.length > 0,
    !!avatar,
  ].filter(Boolean).length;
  const profilePct = Math.round((profileComplete / 3) * 100);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#FFF9F2" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=DM+Sans:wght@400;500;600&display=swap');`}</style>

      <DashboardNav
        role="Adopter"
        userName={user?.name}
        userAvatar={avatar || null}
      />

      {/* ── Hero ─────────────────────────────────────── */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg,#92400E 0%,#A14100 40%,#D97706 100%)",
        }}
      >
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/8 select-none pointer-events-none text-[120px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-[#FFD09B] text-xs font-semibold uppercase tracking-widest mb-1">
            Your adoption journey
          </p>
          <h1
            className="text-white text-3xl sm:text-4xl font-semibold leading-tight"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            {user?.name?.split(" ")[0] || "Welcome"} ❤️
          </h1>
          <p className="text-amber-100 mt-2 text-sm max-w-md">
            Find your forever companion and give a rescued animal a loving home.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">
        {/* ── Profile + stats row ───────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
          {/* Profile card */}
          <div className="bg-white rounded-2xl border border-[#FFD09B]/60 shadow-sm p-5 flex flex-col gap-4">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={avatar || "/default-avatar.png"}
                  alt="avatar"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#FFD09B]"
                />
                <button
                  onClick={() => setShowAvatarPicker((p) => !p)}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#A14100] text-white flex items-center justify-center text-xs shadow"
                >
                  ✏️
                </button>
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="font-bold text-[#1A0A00] text-base leading-tight truncate"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {user?.name}
                </p>
                <p className="text-xs text-[#8B6340] truncate mt-0.5">
                  {user?.email}
                </p>
                <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B]">
                  Adopter
                </span>
              </div>
            </div>

            {/* Avatar picker */}
            {showAvatarPicker && (
              <div className="border border-[#FFD09B] rounded-xl p-3 bg-[#FFF7ED]">
                <p className="text-xs font-semibold text-[#8B6340] mb-2">
                  Choose Avatar
                </p>
                <div className="flex gap-2 flex-wrap">
                  {presetAvatars.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      onClick={() => handleAvatarSelect(img)}
                      className="w-10 h-10 rounded-full cursor-pointer border-2 border-transparent hover:border-[#A14100] transition-all object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Profile completion */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-semibold text-[#4A2C0A]">
                  Profile completion
                </p>
                <p className="text-xs font-bold text-[#A14100]">
                  {profilePct}%
                </p>
              </div>
              <div className="h-2 bg-[#FFE4C4] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${profilePct}%`,
                    background: "linear-gradient(90deg,#A14100,#EA6A00)",
                  }}
                />
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() =>
                    idProofUrl ? setShowIdView(true) : setShowIdPopup(true)
                  }
                  className={`flex-1 text-xs font-semibold py-2 rounded-xl border transition-colors ${
                    idProofUrl
                      ? "bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]"
                      : "bg-[#FFF7ED] text-[#A14100] border-[#FFD09B] hover:bg-[#FFE4C4]"
                  }`}
                >
                  {idProofUrl ? "✓ ID Verified" : "Upload ID"}
                </button>
                <button
                  onClick={() =>
                    homePhotos.length > 0
                      ? setShowHomeView(true)
                      : setShowHomePopup(true)
                  }
                  className={`flex-1 text-xs font-semibold py-2 rounded-xl border transition-colors ${
                    homePhotos.length > 0
                      ? "bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]"
                      : "bg-[#FFF7ED] text-[#A14100] border-[#FFD09B] hover:bg-[#FFE4C4]"
                  }`}
                >
                  {homePhotos.length > 0
                    ? `✓ ${homePhotos.length} Photos`
                    : "Home Photos"}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              { label: "Total", value: statTotal },
              { label: "Pending", value: statPending },
              { label: "Approved", value: statApproved },
              { label: "Rejected", value: statRejected },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-white rounded-2xl border border-[#FFE4C4] shadow-sm p-5 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow"
              >
                <p
                  className="text-3xl font-bold leading-none text-[#1A0A00]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {s.value}
                </p>
                <p className="text-[11px] text-[#8B6340] mt-1.5 font-medium uppercase tracking-wider">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Animals ready for adoption ────────────── */}
        <AdoptionReports toast={toast} />

        {/* ── My adoption requests ──────────────────── */}
        <MyAdoptionRequests />
      </div>

      {/* Hidden file inputs */}
      {[
        { ref: idInputRefDevice, accept: "image/*", onChange: handleIdUpload },
        {
          ref: idInputRefCamera,
          accept: "image/*",
          capture: "environment",
          onChange: handleIdUpload,
        },
        {
          ref: homeInputRefDevice,
          accept: "image/*",
          onChange: handleHomeUpload,
        },
        {
          ref: homeInputRefCamera,
          accept: "image/*",
          capture: "environment",
          onChange: handleHomeUpload,
        },
        {
          ref: homeInputRefAddMore,
          accept: "image/*",
          onChange: handleHomeUpload,
        },
        {
          ref: idInputRefReplace,
          accept: "image/*",
          onChange: handleReplaceId,
        },
        {
          ref: homeInputRefReplace,
          accept: "image/*",
          onChange: handleReplaceHome,
        },
      ].map((inp, i) => (
        <input
          key={i}
          type="file"
          style={{ display: "none" }}
          ref={inp.ref}
          accept={inp.accept}
          capture={inp.capture}
          onChange={inp.onChange}
        />
      ))}

      {/* Upload popups */}
      {showIdPopup && (
        <UploadPopup
          title="Upload ID Proof"
          onClose={() => setShowIdPopup(false)}
          onDevice={() => idInputRefDevice.current.click()}
          onCamera={() => idInputRefCamera.current.click()}
          onDrive={() => idInputRefDevice.current.click()}
        />
      )}
      {showHomePopup && (
        <UploadPopup
          title="Upload Home Photos"
          onClose={() => setShowHomePopup(false)}
          onDevice={() => homeInputRefDevice.current.click()}
          onCamera={() => homeInputRefCamera.current.click()}
          onDrive={() => homeInputRefDevice.current.click()}
        />
      )}

      {/* ID view */}
      {showIdView && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl w-96 border border-[#FFD09B]/60">
            <h2
              className="font-bold text-[#A14100] mb-3"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              ID Proof
            </h2>
            <img
              src={idProofUrl}
              className="w-full h-60 object-cover rounded-xl border border-[#FFD09B]"
            />
            <div className="flex gap-3 mt-4">
              <button
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                onClick={handleDeleteId}
              >
                Delete
              </button>
              <button
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B] hover:bg-[#FFE4C4] transition-colors"
                onClick={() => idInputRefReplace.current.click()}
              >
                Replace
              </button>
            </div>
            <button
              className="w-full mt-3 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
              onClick={() => setShowIdView(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Home photos view */}
      {showHomeView && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl w-[500px] max-h-[80vh] overflow-y-auto border border-[#FFD09B]/60">
            <h2
              className="font-bold text-[#A14100] mb-3"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Home Photos
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {homePhotos.map((photo, index) => (
                <div key={index}>
                  <img
                    src={photo}
                    className="w-full h-32 object-cover rounded-xl border border-[#FFD09B]"
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      className="flex-1 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                      onClick={() => handleDeleteHome(photo)}
                    >
                      Delete
                    </button>
                    <button
                      className="flex-1 py-1.5 rounded-lg text-xs font-semibold bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B] hover:bg-[#FFE4C4] transition-colors"
                      onClick={() => {
                        setSelectedHomePhoto(photo);
                        homeInputRefReplace.current.click();
                      }}
                    >
                      Replace
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-[#065F46] bg-[#F0FDF4] border border-[#6EE7B7] mt-4 hover:bg-[#DCFCE7] transition-colors"
              onClick={() => homeInputRefAddMore.current.click()}
            >
              + Add More Photos
            </button>
            <button
              className="w-full mt-2 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
              onClick={() => setShowHomeView(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <DashboardFooter />
    </div>
  );
}

/* ── Shared upload popup ─────────────────────────────────────── */
function UploadPopup({ title, onClose, onDevice, onCamera, onDrive }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
      <div className="bg-white w-80 p-6 rounded-2xl shadow-xl border border-[#FFD09B]/60">
        <h2
          className="font-bold text-[#A14100] mb-4"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          {title}
        </h2>
        <div className="space-y-2.5">
          {[
            { label: "📁 Upload from Device", action: onDevice },
            { label: "📷 Use Camera", action: onCamera },
            { label: "📂 Upload from Drive", action: onDrive },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={btn.action}
              className="w-full py-2.5 text-sm font-medium rounded-xl bg-[#FFF7ED] text-[#4A2C0A] border border-[#FFD09B] hover:bg-[#FFE4C4] transition-colors"
            >
              {btn.label}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-90 transition-opacity"
          style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ── Adoption reports section ────────────────────────────────── */
function AdoptionReports({ toast }) {
  const [reports, setReports] = React.useState([]);
  const [myRequests, setMyRequests] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [showDetails, setShowDetails] = React.useState(false);
  const [selectedAnimal, setSelectedAnimal] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        "http://localhost:5000/api/reports/for-adoption",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setReports(res.data);
    } catch {
      /* silent */
    }
  };

  const fetchMyRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/adoption/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyRequests(res.data);
    } catch {
      /* silent */
    }
  };

  React.useEffect(() => {
    fetchReports();
    fetchMyRequests();
  }, []);

  const appliedIds = myRequests.map((r) => r.reportId?._id);
  const filteredReports = reports.filter((r) => !appliedIds.includes(r._id));

  return (
    <div className="mt-10 mb-2">
      <div className="flex items-baseline justify-between mb-5">
        <h2
          className="text-xl font-bold text-[#1A0A00]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          Animals Ready for Adoption
        </h2>
        <p className="text-xs text-[#8B6340]">
          {filteredReports.length} available
        </p>
      </div>

      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#FFD09B]/60 p-10 text-center">
          <div className="text-4xl mb-3">🐾</div>
          <p className="font-semibold text-[#4A2C0A]">
            No animals available right now
          </p>
          <p className="text-sm text-[#8B6340] mt-1">
            {reports.length > 0
              ? "You've applied for all currently available animals!"
              : "Check back soon — volunteers are actively rescuing animals."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map((a) => (
            <div
              key={a._id}
              className="bg-white rounded-2xl border border-[#FFD09B]/60 overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
            >
              <div className="relative">
                <img
                  src={a.imageUrl || "/placeholder.jpg"}
                  alt={a.animalType}
                  className="w-full h-52 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46]">
                  Available
                </span>
                <p
                  className="absolute bottom-3 left-3 text-white text-base font-bold capitalize drop-shadow"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {a.animalType}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#8B6340] mb-4">
                  📍 {a.location?.address || "Unknown"}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedAnimal(a);
                      setShowDetails(true);
                    }}
                    className="flex-1 py-2 text-xs font-semibold rounded-xl bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B] hover:bg-[#FFE4C4] transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => {
                      setSelectedAnimal(a);
                      setShowModal(true);
                    }}
                    className="flex-1 py-2 text-xs font-semibold rounded-xl text-white hover:opacity-90 transition-opacity"
                    style={{
                      background: "linear-gradient(135deg,#A14100,#EA6A00)",
                    }}
                  >
                    Adopt Me
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDetails && selectedAnimal && (
        <DetailsModal
          selectedAnimal={selectedAnimal}
          setShowDetails={setShowDetails}
          setShowModal={setShowModal}
        />
      )}
      {showModal && selectedAnimal && (
        <AdoptionModal
          selectedAnimal={selectedAnimal}
          setShowModal={setShowModal}
          toast={toast}
        />
      )}
    </div>
  );
}

function DetailsModal({ selectedAnimal, setShowDetails, setShowModal }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-2xl w-[650px] max-h-[90vh] overflow-y-auto shadow-xl p-6 border border-[#FFD09B]/60">
        <div className="flex justify-between items-center mb-4">
          <h2
            className="font-bold text-[#A14100] text-xl"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            {selectedAnimal.animalType} — Details
          </h2>
          <button
            onClick={() => setShowDetails(false)}
            className="text-[#8B6340] hover:text-[#1A0A00] text-2xl font-bold"
          >
            ✕
          </button>
        </div>
        <img
          src={selectedAnimal.imageUrl}
          className="w-full h-64 object-cover rounded-xl mb-5 border border-[#FFD09B]"
        />
        <div className="space-y-3 text-sm text-[#4A2C0A]">
          <p>
            <span className="font-semibold">Location:</span>{" "}
            {selectedAnimal.location?.address || "Unknown"}
          </p>
          <p>
            <span className="font-semibold">Reported By:</span>{" "}
            {selectedAnimal.citizenId?.name || "Anonymous"}
          </p>
          <p>
            <span className="font-semibold">Status:</span>{" "}
            {selectedAnimal.status}
          </p>
          <div className="bg-[#FFF7ED] border border-[#FFD09B] rounded-xl p-3">
            <p className="font-semibold mb-1">Treatment Summary</p>
            <p className="text-[#8B6340]">
              {selectedAnimal.treatmentDetails || "No summary available."}
            </p>
          </div>
          {selectedAnimal.updates?.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Case Updates</p>
              <ul className="space-y-2">
                {selectedAnimal.updates.map((u, idx) => (
                  <li
                    key={idx}
                    className="bg-[#FFF7ED] border border-[#FFD09B]/60 rounded-lg p-2 text-xs"
                  >
                    <strong>{u.status}:</strong> {u.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <button
          onClick={() => {
            setShowDetails(false);
            setShowModal(true);
          }}
          className="w-full py-3 text-white rounded-xl mt-5 font-semibold hover:opacity-90 transition-opacity"
          style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
        >
          Apply for Adoption
        </button>
      </div>
    </div>
  );
}

function AdoptionModal({ selectedAnimal, setShowModal, toast }) {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [reason, setReason] = useState("");
  const [experience, setExperience] = useState("");
  const [spaceDescription, setSpaceDescription] = useState("");
  const [confirmationMsg, setConfirmationMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/adoption/check/${selectedAnimal._id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await res.json();
        if (data.exists) {
          setFullName(data.application.fullName);
          setPhone(data.application.phone);
          setAddress(data.application.address);
          setReason(data.application.reason);
          setExperience(data.application.experience);
          setSpaceDescription(data.application.spaceDescription);
          setIsEditing(true);
        }
      } catch {
        /* silent */
      }
    };
    if (selectedAnimal?._id) check();
  }, [selectedAnimal]);

  const handleSubmit = async () => {
    if (
      !fullName ||
      !phone ||
      !address ||
      !reason ||
      !experience ||
      !spaceDescription
    ) {
      toast.warning("Missing fields", "Please fill in all required fields.");
      return;
    }
    try {
      setSubmitting(true);
      const res = await fetch(
        `http://localhost:5000/api/adoption/${isEditing ? "update" : "apply"}/${selectedAnimal._id}`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fullName,
            phone,
            address,
            reason,
            experience,
            spaceDescription,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error("Submission failed", data.message || "Please try again.");
        return;
      }

      let msg = isEditing
        ? "Application updated successfully ❤️"
        : "Thank you for applying! We will review your application shortly.";
      try {
        const sRes = await fetch("http://localhost:5000/api/admin/settings");
        const settings = await sRes.json();
        if (!isEditing && settings.adoptionConfirmationMessage)
          msg = settings.adoptionConfirmationMessage;
      } catch {
        /* use default */
      }
      setConfirmationMsg(msg);
    } catch {
      toast.error("Something went wrong", "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmationMsg) {
    return (
      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
        <div className="bg-white rounded-2xl w-[420px] p-8 shadow-xl text-center border border-[#FFD09B]/60">
          <div className="text-5xl mb-4">🐾❤️</div>
          <h2
            className="font-bold text-[#A14100] text-xl mb-3"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            {isEditing ? "Application Updated!" : "Application Submitted!"}
          </h2>
          <p className="text-sm text-[#4A2C0A] leading-relaxed mb-6">
            {confirmationMsg}
          </p>
          <button
            onClick={() => setShowModal(false)}
            className="w-full py-3 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
            style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-2xl w-[500px] max-h-[90vh] overflow-y-auto shadow-xl border border-[#FFD09B]/60">
        {/* Modal header */}
        <div
          className="flex items-center justify-between p-5 border-b border-[#FFD09B]/40"
          style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
        >
          <div className="flex items-center gap-3">
            <img
              src={selectedAnimal.imageUrl}
              className="w-12 h-12 rounded-xl object-cover border-2 border-white/30"
            />
            <div>
              <p
                className="font-bold text-white text-base"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Adopt {selectedAnimal.animalType}
              </p>
              <p className="text-xs text-orange-100">
                {selectedAnimal.breed || "Rescue Animal"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(false)}
            className="text-white/80 hover:text-white text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-4">
          {[
            {
              label: "Full Name *",
              value: fullName,
              setter: setFullName,
              placeholder: "Your full name",
            },
            {
              label: "Phone Number *",
              value: phone,
              setter: setPhone,
              placeholder: "Your phone number",
            },
            {
              label: "Full Address *",
              value: address,
              setter: setAddress,
              placeholder: "Street, City, State",
            },
          ].map(({ label, value, setter, placeholder }) => (
            <div key={label}>
              <label className="text-xs font-semibold text-[#4A2C0A] block mb-1">
                {label}
              </label>
              <input
                type="text"
                value={value}
                onChange={(e) => setter(e.target.value)}
                placeholder={placeholder}
                className="w-full p-3 rounded-xl bg-[#FFF7ED] border border-[#FFD09B] text-sm text-[#1A0A00] outline-none focus:border-[#A14100] transition-colors placeholder:text-[#C4956A]"
              />
            </div>
          ))}
          {[
            {
              label: `Why adopt ${selectedAnimal.animalType}? *`,
              value: reason,
              setter: setReason,
              placeholder: "Tell us your motivation…",
            },
            {
              label: "Experience with animals *",
              value: experience,
              setter: setExperience,
              placeholder: "Previous pets, training…",
            },
            {
              label: "Space for this animal? *",
              value: spaceDescription,
              setter: setSpaceDescription,
              placeholder: "Describe your home space…",
            },
          ].map(({ label, value, setter, placeholder }) => (
            <div key={label}>
              <label className="text-xs font-semibold text-[#4A2C0A] block mb-1">
                {label}
              </label>
              <textarea
                rows="3"
                value={value}
                onChange={(e) => setter(e.target.value)}
                placeholder={placeholder}
                className="w-full p-3 rounded-xl bg-[#FFF7ED] border border-[#FFD09B] text-sm text-[#1A0A00] outline-none focus:border-[#A14100] transition-colors resize-none placeholder:text-[#C4956A]"
              />
            </div>
          ))}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-3 text-white rounded-xl font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
            style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
          >
            {submitting
              ? "Submitting…"
              : isEditing
                ? "Update Application"
                : "Submit Application"}
          </button>
        </div>
      </div>
    </div>
  );
}
