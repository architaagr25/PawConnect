// frontend/src/pages/VolunteerDashboard.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import gsap from "gsap";
import VolunteerReportDetailsModal from "../components/VolunteerReportDetailsModal";
import MyCaseReportModal from "../components/MyCaseReportModal";
import CompletedCaseReportModal from "../components/CompletedCaseReportModal";
import ApplicationsModal from "../components/ApplicationsModal";
import DashboardNav from "../components/DashboardNav";
import DashboardFooter from "../components/DashboardFooter";
import AdoptionChatModal from "../components/AdoptionChatModal";
import LocationFilter from "../components/LocationFilter";
import { useToast } from "../components/Toast";
import API_BASE_URL from "../../config/api";
const STATUS_CONFIG = {
  Pending: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B]",
    border: "border-[#FCD34D]",
  },
  Assigned: {
    bg: "bg-[#DBEAFE]",
    text: "text-[#1E40AF]",
    dot: "bg-[#3B82F6]",
    border: "border-[#93C5FD]",
  },
  Rescued: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#065F46]",
    dot: "bg-[#10B981]",
    border: "border-[#6EE7B7]",
  },
};

const TABS = [
  { key: "available", label: "Available" },
  { key: "my", label: "My Cases" },
  { key: "completed", label: "Completed" },
];

// ── Helpers ──────────────────────────────────────────────────────
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDist(km) {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

// AnimatedNumber: fires the count-up animation ONCE only,
// when the value first becomes non-zero. Never re-animates.
const AnimatedNumber = ({ value }) => {
  const ref = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!ref.current) return;
    // Only animate on the first non-zero value
    if (!hasAnimated.current && value > 0) {
      hasAnimated.current = true;
      gsap.fromTo(
        ref.current,
        { innerText: 0 },
        {
          innerText: value,
          duration: 1.2,
          snap: { innerText: 1 },
          ease: "power1.out",
        },
      );
    } else if (hasAnimated.current) {
      // Value changed after initial animation — just update text quietly
      ref.current.textContent = value;
    } else {
      // value is still 0, show 0
      ref.current.textContent = value;
    }
  }, [value]);

  return <span ref={ref}>{value}</span>;
};

// ─── Notification Panel ──────────────────────────────────────────
function NotificationPanel({
  notifications,
  onClose,
  onOpenChat,
  onMarkAllRead,
}) {
  const unread = notifications.filter((n) => !n.read);
  return (
    <div className="fixed inset-0 z-[80]" onClick={onClose}>
      <div
        className="absolute top-16 right-4 sm:right-6 w-80 bg-white rounded-2xl shadow-2xl border border-orange-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="font-bold text-gray-800 text-sm">Adoption Messages</p>
            {unread.length > 0 && (
              <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {unread.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unread.length > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-[11px] text-orange-500 font-semibold hover:underline"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 font-bold text-lg"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <span className="text-3xl mb-2">🔔</span>
              <p className="text-sm font-medium">No messages yet</p>
            </div>
          ) : (
            notifications.map((n, i) => (
              <button
                key={i}
                onClick={() => {
                  onOpenChat(n);
                  onClose();
                }}
                className={`w-full flex items-start gap-3 px-4 py-3 border-b border-gray-50 hover:bg-orange-50 text-left transition-colors ${!n.read ? "bg-orange-50/60" : ""}`}
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-amber-400 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {(n.senderName || "A").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p
                      className={`text-sm truncate ${!n.read ? "font-bold text-gray-800" : "font-semibold text-gray-700"}`}
                    >
                      {n.senderName}
                    </p>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {n.lastMessage}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {n.animalType} · {n.time}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────
export default function VolunteerDashboard() {
  const toast = useToast();
  const [allReports, setAllReports] = useState([]);
  const [myCases, setMyCases] = useState([]);
  const [activeTab, setActiveTab] = useState("available");
  const [isTabSwitching, setIsTabSwitching] = useState(false);

  // Modal state
  const [detailsReport, setDetailsReport] = useState(null);
  const [applicationsReport, setApplicationsReport] = useState(null);
  const [selectedAvailable, setSelectedAvailable] = useState(null);
  const [selectedMy, setSelectedMy] = useState(null);

  const [volunteerLocation, setVolunteerLocation] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState(
    () => new Set(JSON.parse(localStorage.getItem("vol_read_notifs") || "[]")),
  );
  const [notifChatApp, setNotifChatApp] = useState(null);

  // Only the cards grid gets animated — never the stats or hero
  const cardsGridRef = useRef(null);
  const initialCardsDone = useRef(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const fetchReports = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/reports/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAllReports(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load reports", "Please check your connection.");
    }
  };

  const fetchMyCases = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/volunteer/my-cases`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMyCases(Array.isArray(data) ? data : []);
    } catch {}
  };

  const fetchAdoptionNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/my-adoption-chats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const chats = await res.json();
      const notifs = chats
        .filter((c) => c.messages && c.messages.length > 0)
        .map((chat) => {
          const lastMsg = chat.messages[chat.messages.length - 1];
          const app = chat.adoptionApplication;
          const chatKey = `${chat._id}_${lastMsg.timestamp}`;
          const adopterParticipant = chat.participants?.find(
            (p) => (p._id || p).toString() !== user.id,
          );
          return {
            chatId: chat._id,
            appId: app?._id,
            animalType: app?.reportId?.animalType || "animal",
            senderName:
              adopterParticipant?.name || lastMsg.senderName || "Adopter",
            lastMessage: lastMsg.text || "",
            time: new Date(lastMsg.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            read: readNotifIds.has(chatKey),
            chatKey,
          };
        })
        .sort((a, b) => (a.read === b.read ? 0 : a.read ? 1 : -1));
      setNotifications(notifs);
    } catch {}
  }, [token, user.id, readNotifIds]);

  // Fetch data once on mount only
  useEffect(() => {
    fetchReports();
    fetchMyCases();
  }, []);

  useEffect(() => {
    fetchAdoptionNotifications();
    const interval = setInterval(fetchAdoptionNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchAdoptionNotifications]);

  // Stagger-animate only the individual cards inside the grid
  const animateCardsIn = useCallback(() => {
    if (!cardsGridRef.current) return;
    const cards = cardsGridRef.current.querySelectorAll(".v-card");
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
    );
  }, []);

  // Run the initial card entrance exactly once, after first data load
  useEffect(() => {
    if (initialCardsDone.current) return;
    if (allReports.length > 0 || myCases.length > 0) {
      initialCardsDone.current = true;
      animateCardsIn();
    }
  }, [allReports, myCases, animateCardsIn]);

  // Tab switch: fade out cards container → update state → fade in
  // Hero, stats, and tab buttons are NOT touched
  const handleTabSwitch = useCallback(
    (tabKey) => {
      if (tabKey === activeTab || isTabSwitching) return;
      setIsTabSwitching(true);

      if (cardsGridRef.current) {
        gsap.to(cardsGridRef.current, {
          opacity: 0,
          y: -6,
          duration: 0.13,
          ease: "power2.in",
          onComplete: () => {
            setActiveTab(tabKey);
            // Double rAF ensures DOM has updated before animating in
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                if (cardsGridRef.current) {
                  gsap.fromTo(
                    cardsGridRef.current,
                    { opacity: 0, y: 6 },
                    {
                      opacity: 1,
                      y: 0,
                      duration: 0.2,
                      ease: "power2.out",
                      onComplete: () => {
                        setIsTabSwitching(false);
                        animateCardsIn();
                      },
                    },
                  );
                } else {
                  setIsTabSwitching(false);
                }
              });
            });
          },
        });
      } else {
        setActiveTab(tabKey);
        setIsTabSwitching(false);
      }
    },
    [activeTab, isTabSwitching, animateCardsIn],
  );

  const markAllRead = () => {
    const allKeys = notifications.map((n) => n.chatKey);
    const next = new Set([...readNotifIds, ...allKeys]);
    setReadNotifIds(next);
    localStorage.setItem("vol_read_notifs", JSON.stringify([...next]));
  };

  const handleOpenNotifChat = (notif) => {
    const next = new Set([...readNotifIds, notif.chatKey]);
    setReadNotifIds(next);
    localStorage.setItem("vol_read_notifs", JSON.stringify([...next]));
    if (notif.appId)
      setNotifChatApp({ _id: notif.appId, animalType: notif.animalType });
  };

  // Computed lists — derived, no extra state
  const availableReports = allReports.filter((r) => {
    if (!r || r.status === "Rescued") return false;
    const leadId =
      typeof r.leadVolunteer === "object"
        ? r.leadVolunteer?._id
        : r.leadVolunteer;
    if (leadId === user.id) return false;
    const isSupport = r.supportVolunteers?.some(
      (v) => (typeof v === "object" ? v._id : v) === user.id,
    );
    if (isSupport) return false;
    if (r.supportVolunteers?.length >= (r.maxSupportVolunteers || 5))
      return false;
    return true;
  });

  const availableWithDist = availableReports.map((r) => {
    if (
      volunteerLocation &&
      r.location?.lat != null &&
      r.location?.lng != null
    ) {
      const distKm = haversineKm(
        volunteerLocation.lat,
        volunteerLocation.lng,
        r.location.lat,
        r.location.lng,
      );
      return { ...r, _distKm: distKm };
    }
    return { ...r, _distKm: null };
  });

  const sortedAvailable = volunteerLocation
    ? [...availableWithDist].sort(
        (a, b) => (a._distKm ?? Infinity) - (b._distKm ?? Infinity),
      )
    : availableWithDist;

  const assignedCases = myCases.filter((r) => r.status === "Assigned");
  const completedCases = myCases.filter((r) => r.status === "Rescued");

  const visibleReports =
    activeTab === "available"
      ? sortedAvailable
      : activeTab === "my"
        ? assignedCases
        : completedCases;

  const stats = [
    { label: "Available", value: availableReports.length },
    { label: "My Cases", value: assignedCases.length },
    { label: "Completed", value: completedCases.length },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#FFF9F2" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=DM+Sans:wght@400;500;600&display=swap');`}</style>

      <DashboardNav
        role="Volunteer"
        userName={user.name}
        userAvatar={user.avatar || null}
        bellCount={notifications.filter((n) => !n.read).length}
        onBellClick={() => setShowNotifPanel((p) => !p)}
      />

      {showNotifPanel && (
        <NotificationPanel
          notifications={notifications}
          onClose={() => setShowNotifPanel(false)}
          onOpenChat={handleOpenNotifChat}
          onMarkAllRead={markAllRead}
        />
      )}

      {/* Hero — never re-renders on tab switch */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg,#A14100 0%,#C05500 40%,#EA6A00 100%)",
        }}
      >
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-white/10 select-none pointer-events-none text-[120px] font-serif">
          🐾
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-white">
            Hello, {user.name?.split(" ")[0] || "Volunteer"} 🤝
          </h2>
          <p className="text-orange-100 mt-1 text-sm">
            Your work saves lives. Here's what needs attention today.
          </p>
        </div>
      </div>

      {/* Stats cards — no GSAP class selectors, no re-animation on tab switch */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 -mt-5 z-10 relative">
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#FFE4C4] shadow-sm p-4 flex flex-col items-center text-center hover:shadow-md transition-shadow"
            >
              <p
                className="text-2xl font-extrabold text-[#1A0A00]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                <AnimatedNumber value={s.value} />
              </p>
              <p className="text-[11px] text-[#8B6340] mt-0.5 font-medium">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1">
        {/* Tab row — only button active-state changes, nothing else moves */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex gap-2 flex-wrap">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => handleTabSwitch(t.key)}
                disabled={isTabSwitching}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 disabled:cursor-default ${
                  activeTab === t.key
                    ? "text-white shadow-sm"
                    : "bg-white text-[#8B6340] border border-[#FFD09B] hover:bg-[#FFF7ED]"
                }`}
                style={
                  activeTab === t.key
                    ? { background: "linear-gradient(135deg,#A14100,#EA6A00)" }
                    : {}
                }
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "available" && (
            <div className="ml-auto">
              <LocationFilter
                onLocationChange={setVolunteerLocation}
                onClear={() => setVolunteerLocation(null)}
              />
            </div>
          )}
        </div>

        {/* Location banner */}
        {activeTab === "available" && volunteerLocation && (
          <div className="mb-6 flex items-center gap-2.5 px-4 py-2.5 bg-orange-50 border border-orange-200 rounded-xl text-xs text-orange-700">
            <span>
              📍 Sorting nearest first from{" "}
              <strong>
                {volunteerLocation.address.split(",").slice(0, 2).join(", ")}
              </strong>
            </span>
          </div>
        )}

        {/* Cards container — the ONLY element that animates on tab switch */}
        <div ref={cardsGridRef} style={{ willChange: "opacity, transform" }}>
          {visibleReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-full bg-[#FFF7ED] flex items-center justify-center text-4xl mb-4 border border-[#FFD09B]">
                🔍
              </div>
              <h3
                className="text-lg font-bold text-[#1A0A00] mb-2"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                No cases found
              </h3>
              <p className="text-sm text-[#8B6340] max-w-xs">
                Check back soon for new rescue opportunities.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleReports.map((r) => {
                const sc = STATUS_CONFIG[r.status] || STATUS_CONFIG.Pending;
                return (
                  <div
                    key={r._id}
                    className={`v-card bg-white rounded-2xl border overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-200 ${sc.border}`}
                  >
                    <div
                      className="relative cursor-pointer"
                      onClick={() => {
                        if (activeTab === "available") setSelectedAvailable(r);
                        else if (activeTab === "my") setSelectedMy(r);
                        else setDetailsReport(r);
                      }}
                    >
                      <img
                        src={r.imageUrl}
                        alt={r.animalType}
                        className="w-full h-44 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      <span
                        className={`absolute top-3 left-3 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${sc.bg} ${sc.text}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${sc.dot}`}
                        />
                        {r.status}
                      </span>
                      {activeTab === "available" && r._distKm !== null && (
                        <span className="absolute bottom-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 text-orange-700 border border-orange-200">
                          📍 {formatDist(r._distKm)}
                        </span>
                      )}
                      <p
                        className="absolute bottom-3 left-3 text-white text-sm font-bold capitalize drop-shadow"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {r.animalType}
                      </p>
                    </div>

                    <div className="px-4 py-3">
                      <p className="text-xs text-[#8B6340] truncate mb-3">
                        📍 {r.location?.address || "Unknown location"}
                      </p>

                      {activeTab === "available" && (
                        <button
                          onClick={() => setSelectedAvailable(r)}
                          className="w-full py-2 bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B] rounded-xl text-xs font-bold hover:bg-orange-100 transition-colors"
                        >
                          Details →
                        </button>
                      )}

                      {activeTab === "my" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedMy(r)}
                            className="flex-1 py-2 bg-gray-50 text-[#8B6340] rounded-xl text-xs font-bold border border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            View
                          </button>
                          <button
                            onClick={() =>
                              setSelectedMy({ ...r, openChat: true })
                            }
                            className="flex-1 py-2 text-white rounded-xl text-xs font-bold"
                            style={{
                              background:
                                "linear-gradient(135deg,#A14100,#EA6A00)",
                            }}
                          >
                            Chat
                          </button>
                        </div>
                      )}

                      {activeTab === "completed" &&
                        (r.finalOutcome === "Put for Adoption" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => setDetailsReport(r)}
                              className="flex-1 py-2 bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B] rounded-xl text-xs font-bold hover:bg-[#FFE4C4] transition-colors"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => setApplicationsReport(r)}
                              className="flex-1 py-2 text-white rounded-xl text-xs font-bold hover:opacity-90 transition-opacity"
                              style={{
                                background:
                                  "linear-gradient(135deg,#A14100,#EA6A00)",
                              }}
                            >
                              Applications
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDetailsReport(r)}
                            className="w-full py-2 bg-[#FFF7ED] text-[#A14100] border border-[#FFD09B] rounded-xl text-xs font-bold hover:bg-[#FFE4C4] transition-colors"
                          >
                            View Details
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <DashboardFooter />

      {/* Modals */}
      {selectedAvailable && (
        <VolunteerReportDetailsModal
          report={selectedAvailable}
          onSuccess={() => {
            fetchReports();
            fetchMyCases();
            setSelectedAvailable(null);
          }}
          onClose={() => setSelectedAvailable(null)}
        />
      )}

      {selectedMy && (
        <MyCaseReportModal
          report={selectedMy}
          openChatInitially={selectedMy?.openChat}
          onUpdate={(updated) => {
            setMyCases((prev) =>
              prev.map((r) => (r._id === updated._id ? updated : r)),
            );
            setSelectedMy(updated);
          }}
          onClose={() => {
            setSelectedMy(null);
            fetchReports();
            fetchMyCases();
          }}
        />
      )}

      {detailsReport && (
        <CompletedCaseReportModal
          report={detailsReport}
          onClose={() => setDetailsReport(null)}
        />
      )}

      {applicationsReport && (
        <ApplicationsModal
          report={applicationsReport}
          onClose={() => setApplicationsReport(null)}
        />
      )}

      {notifChatApp && (
        <AdoptionChatModal
          applicationId={notifChatApp._id}
          animalType={notifChatApp.animalType}
          onClose={() => setNotifChatApp(null)}
        />
      )}
    </div>
  );
}
