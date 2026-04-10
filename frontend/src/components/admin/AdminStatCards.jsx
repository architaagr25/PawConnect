// frontend/src/components/admin/AdminStatCards.jsx
import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import {
  PiDogFill,
  PiPawPrintFill,
  PiHeartFill,
  PiNotepadFill,
  PiUsersFill,
  PiChatsFill,
} from "react-icons/pi";

const STAT_META = [
  { key: "totalAnimals",     label: "Total Animals",      accent: "#e86a78", icon: <PiDogFill size={22} />,      positive: true  },
  { key: "adoptionRequests", label: "Adoption Requests",  accent: "#f0a45c", icon: <PiPawPrintFill size={22} />, positive: true  },
  { key: "approved",         label: "Approved",           accent: "#72c472", icon: <PiHeartFill size={22} />,    positive: true  },
  { key: "pending",          label: "Pending Review",     accent: "#f0d45c", icon: <PiNotepadFill size={22} />,  positive: false },
  { key: "volunteers",       label: "Volunteers",         accent: "#7aaddc", icon: <PiUsersFill size={22} />,    positive: true  },
  { key: "liveChats",        label: "Live Chats",         accent: "#b87ad4", icon: <PiChatsFill size={22} />,    positive: true  },
];

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden flex animate-pulse">
      <div className="w-1.5 shrink-0 bg-gray-200" />
      <div className="flex items-center gap-4 p-4 flex-1">
        <div className="w-12 h-12 rounded-xl bg-gray-200 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-200 rounded w-3/4" />
          <div className="h-7 bg-gray-200 rounded w-1/2" />
          <div className="h-3 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    </div>
  );
}

export default function AdminStatCards({ stats, loading }) {
  const cardsRef = useRef([]);

  useEffect(() => {
    if (!loading && stats) {
      gsap.fromTo(
        cardsRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power2.out", delay: 0.1 }
      );
    }
  }, [loading, stats]);

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-7">
        {STAT_META.map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-7">
      {STAT_META.map((meta, i) => {
        const data = stats?.[meta.key] || { value: 0, change: "" };
        return (
          <div
            key={meta.key}
            ref={(el) => (cardsRef.current[i] = el)}
            className="stat-card bg-white rounded-2xl shadow-sm overflow-hidden flex"
            style={{ transition: "box-shadow 0.2s, transform 0.2s", cursor: "default" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = `0 8px 28px rgba(232,106,120,0.13)`;
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "";
              e.currentTarget.style.transform = "";
            }}
          >
            <div className="w-1.5 shrink-0" style={{ background: meta.accent }} />
            <div className="flex items-center gap-4 p-4 flex-1">
              <div
                className="p-3 rounded-xl shrink-0"
                style={{ background: `${meta.accent}20`, color: meta.accent }}
              >
                {meta.icon}
              </div>
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">
                  {meta.label}
                </p>
                <p className="text-3xl font-extrabold text-gray-800 leading-tight">
                  {data.value}
                </p>
                <p className={`text-xs mt-0.5 font-semibold ${meta.positive ? "text-green-500" : "text-amber-500"}`}>
                  {data.change}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}