import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const StatsSection = () => {
  const statsRef = useRef([]);

  useEffect(() => {
    const stats = statsRef.current;

    // Ensure visibility before animating
    gsap.set(stats, { opacity: 0, scale: 0.8 });

    // Animate with bounce + fade
    gsap.to(stats, {
      opacity: 1,
      scale: 1,
      duration: 1.2,
      ease: "back.out(1.7)",
      stagger: 0.25,
      clearProps: "all", // Prevents flicker/disappearing after anim
    });
  }, []);

  const stats = [
    { label: "Happy Adoptions", value: "5K+" },
    { label: "Active Users", value: "10K+" },
    { label: "Communities", value: "200+" },
  ];

  return (
    <section className="relative py-24 bg-gradient-to-r from-[#CDEFFF] to-[#C7F2A4] text-center overflow-hidden">
      {/* Soft glowing orbs */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-[#B6FFCE] rounded-full blur-[100px] opacity-40 z-0"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-[#D7FFB8] rounded-full blur-[120px] opacity-50 z-0"></div>

      <h2 className="relative z-20 text-4xl sm:text-5xl font-extrabold text-[#2E2E2E] mb-16 drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">
        Our <span className="text-[#B27B45]">Impact</span>
      </h2>

      <div className="relative z-20 flex flex-wrap justify-center gap-10 px-6">
        {stats.map((s, i) => (
          <div
            key={i}
            ref={(el) => (statsRef.current[i] = el)}
            className="bg-white/90 backdrop-blur-sm px-10 py-8 rounded-2xl shadow-lg border border-[#E8FFD0]
                       hover:shadow-2xl transform hover:scale-105 transition-all duration-400 ease-out
                       flex flex-col items-center w-56 sm:w-64"
          >
            <span className="text-4xl sm:text-5xl font-extrabold text-[#B27B45] mb-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)]">
              {s.value}
            </span>
            <p className="text-gray-700 text-lg font-medium">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StatsSection;
