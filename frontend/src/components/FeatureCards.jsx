import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const FeatureCards = () => {
  const cardsRef = useRef([]);

  useEffect(() => {
    const cards = cardsRef.current;

    // Ensure all cards are initially invisible (for a clean fade-in)
    gsap.set(cards, { opacity: 0, y: 80 });

    // Animate in once
    gsap.to(cards, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: "power3.out",
      stagger: 0.25,
      clearProps: "all", // ✅ Remove inline styles after animation
    });
  }, []);

  const features = [
    {
      title: "🐶 Adopt Pets",
      desc: "Find and adopt loving pets near you with verified adoption centers.",
    },
    {
      title: "🦴 Pet Care Tips",
      desc: "Learn how to keep your pets healthy, happy, and playful every day.",
    },
    {
      title: "💬 Community",
      desc: "Connect with local pet lovers, share stories, and plan fun meetups!",
    },
  ];

  return (
    <section
      id="features"
      className="relative py-24 px-6 sm:px-10 bg-gradient-to-b from-[#F6FFDE] via-[#FFFBD1] to-[#FFF5BA] overflow-hidden"
    >
      {/* === Decorative Background Glows === */}
      <div className="absolute top-10 left-10 w-60 h-60 bg-[#FFFAC2] rounded-full blur-[90px] opacity-40 z-0"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-[#FFD47F] rounded-full blur-[100px] opacity-40 z-0"></div>

      {/* === Section Heading === */}
      <h2 className="relative z-20 text-4xl sm:text-5xl font-extrabold text-[#3A3A3A] text-center mb-14 drop-shadow-[0_2px_3px_rgba(0,0,0,0.15)]">
        Our <span className="text-[#B27B45]">Features</span>
      </h2>

      {/* === Feature Cards === */}
      <div className="relative z-20 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {features.map((f, i) => (
          <div
            key={i}
            ref={(el) => (cardsRef.current[i] = el)}
            className="group bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl border border-[#FFF2D1]
                       transform hover:-translate-y-3 transition-all duration-500 ease-out 
                       relative overflow-hidden"
          >
            {/* Hover Glow Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFF5CC] to-[#FFD999] opacity-0 group-hover:opacity-80 blur-2xl transition-all duration-500"></div>

            {/* Card Content */}
            <div className="relative z-10">
              <h3 className="text-2xl font-semibold text-[#865439] group-hover:text-[#B27B45] transition-colors duration-300">
                {f.title}
              </h3>
              <p className="mt-4 text-gray-700 text-base sm:text-lg leading-relaxed">
                {f.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeatureCards;
