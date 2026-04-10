// frontend/src/components/admin/AdminActivityFeed.jsx
import React from "react";
import {
  PiHeartFill,
  PiDogFill,
  PiChatsFill,
  PiPawPrintFill,
  PiUsersFill,
  PiNotepadFill,
} from "react-icons/pi";

const TYPE_ICON = {
  adoption: { icon: <PiHeartFill size={14} />, color: "#72c472" },
  report:   { icon: <PiDogFill size={14} />,   color: "#e86a78" },
  chat:     { icon: <PiChatsFill size={14} />,  color: "#7aaddc" },
  request:  { icon: <PiPawPrintFill size={14} />, color: "#f0a45c" },
  user:     { icon: <PiUsersFill size={14} />,  color: "#b87ad4" },
  volunteer:{ icon: <PiUsersFill size={14} />,  color: "#b87ad4" },
  default:  { icon: <PiNotepadFill size={14} />, color: "#f0d45c" },
};

function SkeletonItem() {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-gray-50 animate-pulse">
      <div className="w-7 h-7 rounded-full bg-gray-200 shrink-0 mt-0.5" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 bg-gray-200 rounded w-full" />
        <div className="h-2 bg-gray-100 rounded w-1/3" />
      </div>
    </div>
  );
}

export default function AdminActivityFeed({ data, loading }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50">
        <h3 className="font-bold text-gray-700">Activity Feed</h3>
        <p className="text-xs text-gray-400">Latest system events (7 days)</p>
      </div>
      <div className="px-4 py-3 flex flex-col gap-1">
        {loading
          ? [1, 2, 3, 4, 5, 6].map((i) => <SkeletonItem key={i} />)
          : data.length === 0
          ? (
            <p className="text-center text-gray-400 text-sm py-8">No recent activity</p>
          )
          : data.map((a, i) => {
              const meta = TYPE_ICON[a.type] || TYPE_ICON.default;
              const color = a.color || meta.color;
              return (
                <div
                  key={i}
                  className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-0"
                >
                  <div
                    className="mt-0.5 p-1.5 rounded-full shrink-0"
                    style={{ background: `${color}20`, color }}
                  >
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-600 leading-snug">{a.text}</p>
                    <p className="text-[10px] text-gray-300 mt-0.5 font-semibold">{a.time}</p>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}