import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const FeatureCards = () => {
  const cardsRef = useRef([]);

  useEffect(() => {
    const cards = cardsRef.current;
    gsap.set(cards, { opacity: 0, y: 80 });
    gsap.to(cards, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: "power3.out",
      stagger: 0.25,
      clearProps: "all",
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
      className="relative py-24 px-6 sm:px-10 bg-gradient-to-b from-[#FFF7D1] via-[#FFECC8] to-[#FFD09B] overflow-hidden"
    >
      {/* === Background Glow Effects === */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-[#FFB0B0] rounded-full blur-[120px] opacity-30 z-0"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-[#FFD09B] rounded-full blur-[120px] opacity-30 z-0"></div>

      {/* === Section Heading (No Gradient) === */}
      <h2 className="relative z-20 text-4xl sm:text-5xl font-extrabold text-[#8B4C2F] text-center mb-14 drop-shadow-[0_2px_3px_rgba(0,0,0,0.2)]">
        Our Features
      </h2>

      {/* === Feature Cards === */}
      <div className="relative z-20 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {features.map((f, i) => (
          <div
            key={i}
            ref={(el) => (cardsRef.current[i] = el)}
            className="group bg-[#FFF7D1] p-8 rounded-2xl shadow-lg hover:shadow-2xl border border-[#FFECC8]
                       transform hover:-translate-y-3 transition-all duration-500 ease-out 
                       relative overflow-hidden"
          >
            {/* Hover Glow Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFD09B] via-[#FFB0B0] to-[#FFECC8] opacity-0 group-hover:opacity-90 blur-2xl transition-all duration-500"></div>

            {/* Card Content */}
            <div className="relative z-10">
              <h3 className="text-2xl font-bold text-[#8B4C2F] group-hover:text-[#B86B3D] transition-colors duration-300">
                {f.title}
              </h3>
              <p className="mt-4 text-[#3C2F2F] text-base sm:text-lg leading-relaxed">
                {f.desc}
              </p>
            </div>

            {/* Bottom Accent Bar */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#8B4C2F] via-[#B86B3D] to-[#FFD09B] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeatureCards;
