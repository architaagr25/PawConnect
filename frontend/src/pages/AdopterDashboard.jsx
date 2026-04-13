import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Bell } from "lucide-react";
import MyAdoptionRequests from "../components/MyAdoptionRequests";
const presetAvatars = [
  "/images/avatar1.jpg",
  "/images/avatar2.jpg",
  "/images/avatar3.jpg",
  "/images/avatar4.avif",
  "/images/avatar5.avif",
  "/images/avatar6.avif",
];

export default function AdopterDashboard() {
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState("");

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // NEW POPUPS
  const [showIdPopup, setShowIdPopup] = useState(false);
  const [showHomePopup, setShowHomePopup] = useState(false);

  // NEW VIEW POPUPS
  const [showIdView, setShowIdView] = useState(false);
  const [showHomeView, setShowHomeView] = useState(false);

  // For replace operations
  const [selectedHomePhoto, setSelectedHomePhoto] = useState(null);

  // File input refs
  const idInputRefDevice = useRef(null);
  const idInputRefCamera = useRef(null);
  const idInputRefReplace = useRef(null);

  const homeInputRefDevice = useRef(null);
  const homeInputRefCamera = useRef(null);
  const homeInputRefAddMore = useRef(null);
  const homeInputRefReplace = useRef(null);

  // Document details
  const [idProofUrl, setIdProofUrl] = useState(null);
  const [homePhotos, setHomePhotos] = useState([]);

  /* ----------------------------------------
      FETCH USER + DOCUMENTS
  ---------------------------------------- */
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
    } catch (err) {
      console.log("User fetch error:", err);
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
    } catch (err) {
      console.log("Documents fetch error:", err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  /* ----------------------------------------
      AVATAR UPDATE
  ---------------------------------------- */
  const handleAvatarSelect = async (img) => {
    setAvatar(img);
    localStorage.setItem("avatar_" + user._id, img);
    setShowAvatarPicker(false);

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        "http://localhost:5000/api/adopter/update-avatar",
        { avatar: img },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (err) {
      console.log("Avatar update error:", err);
    }
  };

  /* ----------------------------------------
      FILE UPLOAD
  ---------------------------------------- */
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
      alert("Uploaded successfully!");
    } catch (err) {
      console.log("Upload error:", err);
      alert("Upload failed.");
    }
  };

  const handleIdUpload = (e) => {
    const file = e.target.files[0];
    if (file) uploadFile(file, "idProof");
  };

  const handleHomeUpload = (e) => {
    const file = e.target.files[0];
    if (file) uploadFile(file, "homePhotos");
  };

  /* ----------------------------------------
      DELETE + REPLACE
  ---------------------------------------- */

  // Delete ID Proof
  const handleDeleteId = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete("http://localhost:5000/api/adopter/delete-idproof", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setIdProofUrl(null);
      setShowIdView(false);
    } catch (err) {
      console.log("Delete error:", err);
    }
  };

  // Replace ID Proof
  const handleReplaceId = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("file", file);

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
    } catch (err) {
      console.log(err);
    }
  };

  // Delete Home Photo
  const handleDeleteHome = async (photo) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete("http://localhost:5000/api/adopter/delete-homephoto", {
        headers: { Authorization: `Bearer ${token}` },
        data: { photoUrl: photo },
      });

      fetchDocuments();
    } catch (err) {
      console.log(err);
    }
  };

  // Replace Home Photo
  const handleReplaceHome = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedHomePhoto) return;

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("file", file);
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
    } catch (err) {
      console.log(err);
    }
  };

  /* ----------------------------------------
      UI STARTS
  ---------------------------------------- */
  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      {/* ---------------- NAVBAR ---------------- */}
      <nav className="flex justify-between items-center px-8 py-4 bg-white shadow">
        <div>
          <h1 className="text-2xl font-bold text-[#9A3B00]">PawRescue</h1>
          <p className="text-sm text-gray-500">Adopter Dashboard</p>
        </div>

        <div className="flex items-center gap-5">
          <div className="relative cursor-pointer">
            <Bell size={26} className="text-gray-600" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
              2
            </span>
          </div>

          <div className="flex items-center gap-2 bg-[#FFF7F2] px-3 py-1.5 rounded-full shadow cursor-pointer">
            <img
              src={avatar || "/default-avatar.png"}
              className="w-8 h-8 rounded-full border"
            />
            <span className="font-medium">{user?.name?.split(" ")[0]}</span>
          </div>
        </div>
      </nav>

      {/* FULL WIDTH ORANGE HEADER */}
      <div
        className="w-full h-44"
        style={{
          background: "linear-gradient(to right, #A14100, #EA6A00)",
        }}
      ></div>

      {/* PROFILE CARD */}
      <div className="max-w-7xl mx-auto -mt-20">
        <div className="bg-white shadow rounded-xl p-6 flex items-center gap-6">
          {/* Avatar Section */}
          <div className="relative flex flex-col items-center">
            <img
              src={avatar || "/default-avatar.png"}
              className="w-24 h-24 rounded-full border-4 border-white shadow"
            />

            <button
              onClick={() => setShowAvatarPicker(!showAvatarPicker)}
              className="mt-2 bg-[#A14100] text-white px-2 py-1 rounded text-xs"
            >
              Choose Avatar
            </button>
          </div>

          <div className="flex flex-col">
            <h2 className="text-2xl font-bold">{user?.name}</h2>
            <p className="text-gray-600 text-sm">{user?.email}</p>
          </div>
        </div>

        {/* Avatar Picker */}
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

        {/* STAT CARDS */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <StatCard value="5" label="Total Requests" />
          <StatCard value="2" label="Pending" color="text-orange-500" />
          <StatCard value="2" label="Approved" color="text-green-500" />
          <StatCard value="1" label="Rejected" color="text-red-500" />
        </div>

        {/* PROFILE COMPLETION */}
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

      {/* ---------------- ID UPLOAD POPUP ---------------- */}
      {showIdPopup && (
        <UploadPopup
          title="Upload ID Proof"
          onClose={() => setShowIdPopup(false)}
          onDevice={() => idInputRefDevice.current.click()}
          onCamera={() => idInputRefCamera.current.click()}
          onDrive={() => idInputRefDevice.current.click()}
        />
      )}

      {/* ---------------- HOME UPLOAD POPUP ---------------- */}
      {showHomePopup && (
        <UploadPopup
          title="Upload Home Photos"
          onClose={() => setShowHomePopup(false)}
          onDevice={() => homeInputRefDevice.current.click()}
          onCamera={() => homeInputRefCamera.current.click()}
          onDrive={() => homeInputRefDevice.current.click()}
        />
      )}

      {/* Hidden Inputs */}
      <input
        type="file"
        accept="image/*"
        ref={idInputRefDevice}
        style={{ display: "none" }}
        onChange={handleIdUpload}
      />
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={idInputRefCamera}
        style={{ display: "none" }}
        onChange={handleIdUpload}
      />
      <input
        type="file"
        accept="image/*"
        ref={homeInputRefDevice}
        style={{ display: "none" }}
        onChange={handleHomeUpload}
      />
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={homeInputRefCamera}
        style={{ display: "none" }}
        onChange={handleHomeUpload}
      />

      {/* Add More */}
      <input
        type="file"
        accept="image/*"
        ref={homeInputRefAddMore}
        style={{ display: "none" }}
        onChange={handleHomeUpload}
      />

      {/* Replace Inputs */}
      <input
        type="file"
        accept="image/*"
        ref={idInputRefReplace}
        style={{ display: "none" }}
        onChange={handleReplaceId}
      />
      <input
        type="file"
        accept="image/*"
        ref={homeInputRefReplace}
        style={{ display: "none" }}
        onChange={handleReplaceHome}
      />

      {/* ---------------- ID VIEW POPUP ---------------- */}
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

      {/* ---------------- HOME VIEW POPUP ---------------- */}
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

            {/* Add more */}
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

      {/* ADOPTION REPORTS (your existing component) */}
      <AdoptionReports />

      {/*my adoption request*/}
      <MyAdoptionRequests />

      {/* Fixed Footer */}
      <footer
        className="
     bottom-0 left-0 w-full
    bg-orange-200/40 backdrop-blur-md
    h-16 flex items-center
    shadow-[0_-2px_8px_rgba(0,0,0,0.1)]
    border-t border-orange-300
    z-50
  "
      >
        <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center text-gray-800">
          {/* Left */}
          <div className="font-bold text-lg">PawConnect</div>

          {/* Center */}
          <div className="text-sm text-center hidden sm:block">
            Helping animals find their forever homes since 2025
          </div>

          {/* Right */}
          <div className="flex gap-4 text-sm cursor-pointer">
            <span className="hover:text-gray-900">Privacy</span>
            <span className="hover:text-gray-900">Terms</span>
            <span className=" hover:text-gray-900">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ---------------- REUSABLE UPLOAD POPUP ---------------- */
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

/* ---------------- SMALL STATS CARD ---------------- */
function StatCard({ value, label, color }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow text-center">
      <p className={`text-3xl font-bold ${color || ""}`}>{value}</p>
      <p className="text-gray-500">{label}</p>
    </div>
  );
}

/* -----------------------------------------------------
   ADOPTION REPORTS (UNCHANGED EXCEPT FILE UPLOAD PART)
------------------------------------------------------ */
function AdoptionReports() {
  const [reports, setReports] = React.useState([]);
  const [myRequests, setMyRequests] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [showDetails, setShowDetails] = React.useState(false);
  const [selectedAnimal, setSelectedAnimal] = React.useState(null);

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
    } catch (err) {
      console.log("Fetch adoption reports error:", err);
    }
  };
  const fetchMyRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/adoption/my", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMyRequests(res.data);
    } catch (err) {
      console.log("Fetch my requests error:", err);
    }
  };

  React.useEffect(() => {
    fetchReports();
    fetchMyRequests();
  }, []);

  const openModal = (animal) => {
    setSelectedAnimal(animal);
    setShowModal(true);
  };

  const openDetails = (animal) => {
    setSelectedAnimal(animal);
    setShowDetails(true);
  };
  const appliedIds = myRequests.map((r) => r.reportId?._id);

  const filteredReports = reports.filter((r) => !appliedIds.includes(r._id));
  return (
    <div className="max-w-7xl mx-auto mt-16">
      <h2 className="text-2xl font-bold text-[#9A3B00] mb-1">
        Animals Ready for Adoption
      </h2>
      <p className="text-gray-600 mb-6">
        These rescues were rehabilitated and are now looking for forever homes.
      </p>

      {reports.length === 0 && (
        <p className="text-gray-500 italic">
          No animals available for adoption yet.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredReports.map((a) => (
          <div
            key={a._id}
            className="
              bg-white rounded-3xl shadow-md overflow-hidden border border-gray-200 
              transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:scale-[1.02]
            "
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

              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                {a.treatmentDetails?.summary ||
                  "This animal has completed treatment and is ready for adoption."}
              </p>

              <div className="flex items-center justify-between gap-4">
                <button
                  onClick={() => openDetails(a)}
                  className="flex-1 border border-gray-300 py-2 rounded-xl font-medium hover:bg-gray-100"
                >
                  View Details
                </button>

                <button
                  onClick={() => openModal(a)}
                  className="flex-1 bg-[#A14100] text-white py-2 rounded-xl font-medium hover:bg-[#8f3900]"
                >
                  Adopt Me
                </button>
              </div>
            </div>

            <div className="px-6 pb-4">
              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-xs font-semibold">
                {a.animalType}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* DETAILS MODAL */}
      {showDetails && selectedAnimal && (
        <DetailsModal
          selectedAnimal={selectedAnimal}
          setShowDetails={setShowDetails}
          setShowModal={setShowModal}
        />
      )}

      {/* ADOPTION MODAL */}
      {showModal && selectedAnimal && (
        <AdoptionModal
          selectedAnimal={selectedAnimal}
          setShowModal={setShowModal}
        />
      )}
    </div>
  );
}

/* ---------------- DETAILS MODAL ---------------- */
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

        {/* IMAGE */}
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

/* ---------------- MODAL COMPONENT ---------------- */

// This replaces the AdoptionModal function inside frontend/src/pages/AdopterDashboard.jsx
// Only the AdoptionModal component changes — paste this over the existing AdoptionModal function

function AdoptionModal({ selectedAnimal, setShowModal }) {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [reason, setReason] = useState("");
  const [experience, setExperience] = useState("");
  const [spaceDescription, setSpaceDescription] = useState("");
  const [confirmationMsg, setConfirmationMsg] = useState(null); // shown after submit
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  // Fetch existing application if editing
  useEffect(() => {
    const fetchExistingApplication = async () => {
      try {
        const res = await fetch(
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
      } catch (err) {
        console.log(err);
      }
    };
    if (selectedAnimal?._id) fetchExistingApplication();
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
      alert("Please fill all required fields");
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
        alert(data.message || "Failed to process application");
        return;
      }

      // Fetch custom confirmation message from settings
      let msg = isEditing
        ? "Application updated successfully ❤️"
        : "Thank you for applying! We will review your application shortly.";

      try {
        const settingsRes = await fetch(
          "http://localhost:5000/api/admin/settings",
        );
        const settings = await settingsRes.json();
        if (!isEditing && settings.adoptionConfirmationMessage) {
          msg = settings.adoptionConfirmationMessage;
        }
      } catch {
        /* use default msg */
      }

      setConfirmationMsg(msg);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Confirmation screen shown after successful submit ──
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
            className="w-full py-3 bg-[#A14100] text-white rounded-xl mt-4 font-medium text-lg
                       hover:bg-[#8f3900] disabled:opacity-60"
          >
            {submitting ? "Submitting…" : isEditing ? "Update" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
