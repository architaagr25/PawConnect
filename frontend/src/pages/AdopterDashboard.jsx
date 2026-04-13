// frontend/src/pages/AdopterDashboard.jsx
// Changes from original:
//  - Replaced the <nav> block with <DashboardNav> (fix #9)
//  - Replaced alert() calls with useToast (fix #12)
//  - Stat cards now derived from myRequests instead of hardcoded

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import MyAdoptionRequests from "../components/MyAdoptionRequests";
import DashboardNav from "../components/DashboardNav";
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

  // Derived stats (fix #10 — no more hardcoded values)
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
      toast.success("Uploaded successfully!", "Your document has been saved.");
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
      toast.success("Photo removed", "Home photo deleted successfully.");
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

  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      {/* ── Nav (fix #9) ── */}
      <DashboardNav
        role="Adopter"
        userName={user?.name}
        userAvatar={avatar || null}
      />

      {/* Orange header strip */}
      <div
        className="w-full h-44"
        style={{ background: "linear-gradient(to right, #A14100, #EA6A00)" }}
      />

      {/* Profile card */}
      <div className="max-w-7xl mx-auto -mt-20 px-4">
        <div className="bg-white shadow rounded-xl p-6 flex items-center gap-6">
          <div className="relative flex flex-col items-center">
            <img
              src={avatar || "/default-avatar.png"}
              alt="avatar"
              className="w-24 h-24 rounded-full border-4 border-white shadow"
            />
            <button
              onClick={() => setShowAvatarPicker(!showAvatarPicker)}
              className="mt-2 bg-[#A14100] text-white px-2 py-1 rounded text-xs"
            >
              Choose Avatar
            </button>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user?.name}</h2>
            <p className="text-gray-600 text-sm">{user?.email}</p>
          </div>
        </div>

        {showAvatarPicker && (
          <div className="bg-white border rounded-xl shadow p-4 mt-4">
            <p className="font-semibold mb-2">Select an Avatar</p>
            <div className="flex gap-4 flex-wrap">
              {presetAvatars.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  onClick={() => handleAvatarSelect(img)}
                  className="w-14 h-14 rounded-full cursor-pointer border hover:scale-110 transition"
                />
              ))}
            </div>
          </div>
        )}

        {/* STAT CARDS — now live data */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <StatCard value={String(statTotal)} label="Total Requests" />
          <StatCard
            value={String(statPending)}
            label="Pending"
            color="text-orange-500"
          />
          <StatCard
            value={String(statApproved)}
            label="Approved"
            color="text-green-500"
          />
          <StatCard
            value={String(statRejected)}
            label="Rejected"
            color="text-red-500"
          />
        </div>

        {/* Profile completion */}
        <div className="bg-[#F6ECDC] mt-6 p-6 rounded-xl border border-[#E2D3B5]">
          <h3 className="font-semibold text-[#A14100]">
            {idProofUrl || homePhotos.length > 0
              ? "Update Your Profile"
              : "Complete Your Profile"}
          </h3>
          <p className="text-gray-600 mb-3">
            These items help speed up your adoption applications:
          </p>
          <div className="flex gap-4">
            <button
              className="px-4 py-2 bg-white border rounded-lg shadow"
              onClick={() =>
                idProofUrl ? setShowIdView(true) : setShowIdPopup(true)
              }
            >
              {idProofUrl ? "View ID Proof" : "ID Verification"}
            </button>
            <button
              className="px-4 py-2 bg-white border rounded-lg shadow"
              onClick={() =>
                homePhotos.length > 0
                  ? setShowHomeView(true)
                  : setShowHomePopup(true)
              }
            >
              {homePhotos.length > 0 ? "View Home Photos" : "Home Photos"}
            </button>
          </div>
        </div>
      </div>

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

      {/* ID view */}
      {showIdView && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96">
            <h2 className="text-lg font-bold text-[#A14100] mb-3">ID Proof</h2>
            <img
              src={idProofUrl}
              className="w-full h-60 object-cover rounded-lg border"
            />
            <div className="flex gap-3 mt-4">
              <button
                className="w-full py-2 bg-red-500 text-white rounded-lg"
                onClick={handleDeleteId}
              >
                Delete
              </button>
              <button
                className="w-full py-2 bg-blue-500 text-white rounded-lg"
                onClick={() => idInputRefReplace.current.click()}
              >
                Replace
              </button>
            </div>
            <button
              className="w-full mt-4 py-2 bg-[#A14100] text-white rounded-lg"
              onClick={() => setShowIdView(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Home photos view */}
      {showHomeView && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[500px] max-h-[80vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-[#A14100] mb-3">
              Home Photos
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {homePhotos.map((photo, index) => (
                <div key={index} className="relative">
                  <img
                    src={photo}
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      className="w-1/2 bg-red-500 text-white py-1 rounded"
                      onClick={() => handleDeleteHome(photo)}
                    >
                      Delete
                    </button>
                    <button
                      className="w-1/2 bg-blue-500 text-white py-1 rounded"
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
              className="w-full py-2 bg-green-600 text-white rounded-lg mt-4"
              onClick={() => homeInputRefAddMore.current.click()}
            >
              Add More Photos
            </button>
            <button
              className="w-full mt-4 py-2 bg-[#A14100] text-white rounded-lg"
              onClick={() => setShowHomeView(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Adoption reports + my requests */}
      <AdoptionReports toast={toast} />
      <MyAdoptionRequests />

      {/* Footer */}
      <footer
        className="bottom-0 left-0 w-full bg-orange-200/40 backdrop-blur-md h-16 flex items-center
                         shadow-[0_-2px_8px_rgba(0,0,0,0.1)] border-t border-orange-300 z-50"
      >
        <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center text-gray-800">
          <div className="font-bold text-lg">PawConnect</div>
          <div className="text-sm text-center hidden sm:block">
            Helping animals find their forever homes since 2025
          </div>
          <div className="flex gap-4 text-sm cursor-pointer">
            <span className="hover:text-gray-900">Privacy</span>
            <span className="hover:text-gray-900">Terms</span>
            <span className="hover:text-gray-900">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function UploadPopup({ title, onClose, onDevice, onCamera, onDrive }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white w-80 p-5 rounded-xl shadow-xl">
        <h2 className="text-lg font-semibold text-[#A14100] mb-4">{title}</h2>
        <div className="space-y-3">
          <button
            className="w-full py-2 bg-[#F5EDE5] rounded-lg font-medium"
            onClick={onDevice}
          >
            📁 Upload from Device
          </button>
          <button
            className="w-full py-2 bg-[#F5EDE5] rounded-lg font-medium"
            onClick={onCamera}
          >
            📷 Use Camera
          </button>
          <button
            className="w-full py-2 bg-[#F5EDE5] rounded-lg font-medium"
            onClick={onDrive}
          >
            📂 Upload from Drive
          </button>
        </div>
        <button
          className="w-full mt-4 py-2 bg-[#A14100] text-white rounded-lg font-medium"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function StatCard({ value, label, color }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow text-center">
      <p className={`text-3xl font-bold ${color || ""}`}>{value}</p>
      <p className="text-gray-500">{label}</p>
    </div>
  );
}

// AdoptionReports now uses toast instead of alert()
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
    <div className="max-w-7xl mx-auto mt-16 px-4">
      <h2 className="text-2xl font-bold text-[#9A3B00] mb-1">
        Animals Ready for Adoption
      </h2>
      <p className="text-gray-600 mb-6">
        These rescues were rehabilitated and are now looking for forever homes.
      </p>

      {filteredReports.length === 0 && (
        <p className="text-gray-500 italic">
          No animals available for adoption yet — or you've applied to all of
          them!
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredReports.map((a) => (
          <div
            key={a._id}
            className="bg-white rounded-3xl shadow-md overflow-hidden border border-gray-200
                                      transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:scale-[1.02]"
          >
            <div className="relative">
              <img
                src={a.imageUrl || "/placeholder.jpg"}
                alt={a.animalType}
                className="w-full h-64 object-cover"
              />
              <span className="absolute top-3 left-3 bg-green-200 text-green-800 px-3 py-1 text-sm rounded-full">
                Available
              </span>
            </div>
            <div className="px-6 py-5">
              <h2 className="text-xl font-semibold capitalize">
                {a.animalType}
              </h2>
              <p className="text-gray-600 text-sm mb-3">Rescue Animal</p>
              <div className="flex items-center gap-3 text-gray-600 text-sm mb-4">
                📍 {a.location?.address || "Unknown"}
              </div>
              <div className="flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setSelectedAnimal(a);
                    setShowDetails(true);
                  }}
                  className="flex-1 border border-gray-300 py-2 rounded-xl font-medium hover:bg-gray-100"
                >
                  View Details
                </button>
                <button
                  onClick={() => {
                    setSelectedAnimal(a);
                    setShowModal(true);
                  }}
                  className="flex-1 bg-[#A14100] text-white py-2 rounded-xl font-medium hover:bg-[#8f3900]"
                >
                  Adopt Me
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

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
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl w-[650px] max-h-[90vh] overflow-y-auto shadow-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-[#A14100]">
            {selectedAnimal.animalType} – Full Details
          </h2>
          <button
            onClick={() => setShowDetails(false)}
            className="text-2xl font-bold"
          >
            ✕
          </button>
        </div>
        <img
          src={selectedAnimal.imageUrl}
          className="w-full h-64 object-cover rounded-xl mb-4"
        />
        <div className="space-y-4 text-gray-700">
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
          <div>
            <h3 className="font-semibold text-lg mb-1">Treatment Summary</h3>
            <p className="bg-gray-100 p-3 rounded-lg">
              {selectedAnimal.treatmentDetails || "No summary available."}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-1">Case Updates</h3>
            <ul className="space-y-2">
              {selectedAnimal.updates?.map((u, idx) => (
                <li
                  key={idx}
                  className="bg-gray-50 border rounded-lg p-2 text-sm"
                >
                  <strong>{u.status}: </strong> {u.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <button
          onClick={() => {
            setShowDetails(false);
            setShowModal(true);
          }}
          className="w-full py-3 bg-[#A14100] text-white rounded-xl mt-6 font-medium text-lg hover:bg-[#8f3900]"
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
    const fetch = async () => {
      try {
        const res = await window.fetch(
          `http://localhost:5000/api/adoption/check/${selectedAnimal._id}`,
          { headers: { Authorization: `Bearer ${token}` } },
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
    if (selectedAnimal?._id) fetch();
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
      const res = await window.fetch(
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
        const sRes = await window.fetch(
          "http://localhost:5000/api/admin/settings",
        );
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
      <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
        <div className="bg-white rounded-xl w-[420px] p-8 shadow-xl text-center">
          <div className="text-5xl mb-4">🐾❤️</div>
          <h2 className="text-xl font-bold text-[#A14100] mb-3">
            {isEditing ? "Application Updated!" : "Application Submitted!"}
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            {confirmationMsg}
          </p>
          <button
            onClick={() => setShowModal(false)}
            className="w-full py-3 bg-[#A14100] text-white rounded-xl font-medium text-lg hover:bg-[#8f3900]"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl w-[500px] max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between p-4 bg-[#A14100] text-white rounded-t-xl">
          <div className="flex items-center gap-3">
            <img
              src={selectedAnimal.imageUrl}
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div>
              <h2 className="text-lg font-semibold">
                Adopt {selectedAnimal.animalType}
              </h2>
              <p className="text-sm opacity-80">
                {selectedAnimal.breed || "Rescue Animal"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(false)}
            className="text-xl font-bold"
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
              <label className="font-medium">{label}</label>
              <input
                type="text"
                value={value}
                onChange={(e) => setter(e.target.value)}
                placeholder={placeholder}
                className="w-full mt-1 p-3 rounded-lg bg-[#F5EDE5] outline-none"
              />
            </div>
          ))}
          {[
            {
              label: `Why do you want to adopt ${selectedAnimal.animalType}? *`,
              value: reason,
              setter: setReason,
              placeholder: "Tell us about your motivation…",
            },
            {
              label: "Experience with animals *",
              value: experience,
              setter: setExperience,
              placeholder: "Previous pets, training, etc.",
            },
            {
              label: "Do you have enough space for this animal? *",
              value: spaceDescription,
              setter: setSpaceDescription,
              placeholder: "Describe your home space…",
            },
          ].map(({ label, value, setter, placeholder }) => (
            <div key={label}>
              <label className="font-medium">{label}</label>
              <textarea
                rows="3"
                value={value}
                onChange={(e) => setter(e.target.value)}
                placeholder={placeholder}
                className="w-full mt-1 p-3 rounded-lg bg-[#F5EDE5] outline-none"
              />
            </div>
          ))}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-3 bg-[#A14100] text-white rounded-xl mt-4 font-medium text-lg hover:bg-[#8f3900] disabled:opacity-60"
          >
            {submitting ? "Submitting…" : isEditing ? "Update" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
