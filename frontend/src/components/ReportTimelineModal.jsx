import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const statusDot = {
  Pending: "bg-[#F59E0B]",
  Assigned: "bg-[#3B82F6]",
  Rescued: "bg-[#10B981]",
  "Support Added": "bg-[#8B5CF6]",
  default: "bg-[#EA6A00]",
};

const ReportTimelineModal = ({ isOpen, report, onClose }) => {
  const overlayRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !overlayRef.current || !cardRef.current) return;
    gsap.fromTo(
      overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.2 },
    );
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" },
    );
  }, [isOpen]);

  if (!isOpen || !report) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={cardRef}
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ background: "linear-gradient(135deg, #A14100, #EA6A00)" }}
        >
          <div>
            <p
              className="text-white font-bold text-lg"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Rescue Timeline
            </p>
            <p className="text-orange-100 text-xs mt-0.5">
              {report.updates?.length || 0} update
              {(report.updates?.length || 0) !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors text-sm font-bold"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5 max-h-[60vh] overflow-y-auto">
          {!report.updates || report.updates.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-[#8B6340] text-sm">No updates yet</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-[7px] top-2 bottom-2 w-px bg-[#FFE4C4]" />
              <div className="space-y-5">
                {report.updates.map((u, i) => {
                  const dotClass = statusDot[u.status] || statusDot.default;
                  return (
                    <div key={i} className="flex gap-4 relative">
                      <div
                        className={`w-3.5 h-3.5 rounded-full ${dotClass} shrink-0 mt-0.5 z-10 ring-2 ring-white`}
                      />
                      <div className="flex-1 min-w-0 pb-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-[#A14100] uppercase tracking-wide">
                            {u.status}
                          </span>
                          <span className="text-[11px] text-[#8B6340] shrink-0">
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </span>
                        </div>
                        <p className="text-sm text-[#4A2C0A] leading-relaxed">
                          {u.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 pb-5">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-[#FFF7ED] text-[#A14100] border border-[#FFE4C4] hover:bg-[#FFE4C4] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportTimelineModal;
