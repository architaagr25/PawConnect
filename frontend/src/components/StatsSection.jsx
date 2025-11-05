import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const StatsSection = () => {
  const statsRef = useRef([]);

  useEffect(() => {
    const stats = statsRef.current;

    gsap.set(stats, { opacity: 0, scale: 0.8 });
    gsap.to(stats, {
      opacity: 1,
      scale: 1,
      duration: 1.2,
      ease: "back.out(1.7)",
      stagger: 0.25,
      clearProps: "all",
    });
  }, []);

  const stats = [
    { label: "Happy Adoptions", value: "5K+" },
    { label: "Active Users", value: "10K+" },
    { label: "Communities", value: "200+" },
  ];

  return (
    <section className="relative py-24 bg-gradient-to-r from-[#FFF7D1] via-[#FFECC8] to-[#FFD09B] text-center overflow-hidden">
      {/* === Glowing Orbs === */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-[#FFECC8] rounded-full blur-[100px] opacity-40 z-0"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#FFB0B0] rounded-full blur-[120px] opacity-50 z-0"></div>

      {/* === Section Heading (No Gradient) === */}
      <h2 className="relative z-20 text-4xl sm:text-5xl font-extrabold text-[#8B4C2F] mb-16 drop-shadow-[0_2px_5px_rgba(0,0,0,0.15)]">
        Our Impact
      </h2>

      {/* === Stats Cards === */}
      <div className="relative z-20 flex flex-wrap justify-center gap-10 px-6">
        {stats.map((s, i) => (
          <div
            key={i}
            ref={(el) => (statsRef.current[i] = el)}
            className="bg-[#FFFDF5]/90 backdrop-blur-sm px-10 py-8 rounded-2xl shadow-lg border border-[#FFD09B]
                       hover:shadow-2xl transform hover:scale-105 transition-all duration-400 ease-out
                       flex flex-col items-center w-56 sm:w-64 relative overflow-hidden group"
          >
            {/* Hover Glow Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFF2D1] via-[#FFECC8] to-[#FFD09B] opacity-0 group-hover:opacity-80 blur-2xl transition-all duration-500"></div>

            {/* Content */}
            <div className="relative z-10">
              <span className="text-4xl sm:text-5xl font-extrabold text-[#8B4C2F] mb-2 block drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)]">
                {s.value}
              </span>
              <p className="text-[#4A3B2E] text-lg font-semibold tracking-wide">
                {s.label}
              </p>
            </div>

            {/* Accent Bar */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#8B4C2F] via-[#FFB0B0] to-[#FFD09B] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StatsSection;
