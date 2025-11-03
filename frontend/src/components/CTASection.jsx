import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const CTASection = () => {
  const ctaRef = useRef();
  const buttonRef = useRef();

  useEffect(() => {
    // Make sure section + button are always visible
    gsap.set([ctaRef.current, buttonRef.current], { opacity: 1, visibility: "visible" });

    // Animate section entry
    gsap.from(ctaRef.current, {
      y: 60,
      opacity: 0,
      duration: 1.2,
      ease: "power3.out",
    });

    // Gentle floating animation for button
    gsap.to(buttonRef.current, {
      y: -8,
      repeat: -1,
      yoyo: true,
      duration: 2.2,
      ease: "sine.inOut",
    });
  }, []);

  return (
    <section
      ref={ctaRef}
      className="relative py-24 px-6 sm:px-10 text-center overflow-hidden 
                 bg-gradient-to-r from-[#FFB86B] via-[#FFD599] to-[#FFE9B5]
                 flex flex-col items-center justify-center"
      style={{ minHeight: "60vh", position: "relative", zIndex: 1 }}
    >
      {/* Soft glowing background - behind everything */}
      <div
        className="absolute inset-0 bg-white/20 blur-[100px] opacity-30 -z-10 pointer-events-none"
      ></div>

      <h2 className="text-4xl sm:text-5xl font-extrabold mb-6 text-[#4A2C00] drop-shadow-lg">
        Join PawConnect Today!
      </h2>

      <p className="text-lg sm:text-xl text-[#4A4A4A] mb-10 max-w-xl mx-auto font-medium">
        Be part of the most loving pet community on Earth — connect, share, and make furry friends!
      </p>

      <button
        ref={buttonRef}
        className="bg-[#4A2C00] text-white px-8 py-4 sm:px-12 sm:py-5 rounded-full 
                   font-semibold text-lg sm:text-xl shadow-xl transition-all duration-300
                   hover:scale-110 hover:bg-[#6A3D07] hover:shadow-2xl active:scale-95"
        style={{
          zIndex: 20,
          visibility: "visible",
          opacity: 1,
          position: "relative",
        }}
      >
        Sign Up Now
      </button>
    </section>
  );
};

export default CTASection;
