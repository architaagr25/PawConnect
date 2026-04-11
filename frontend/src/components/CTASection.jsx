import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const CTASection = () => {
  const ctaRef = useRef();
  const buttonRef = useRef();

  useEffect(() => {
    // Ensure section and button are visible
    gsap.set([ctaRef.current, buttonRef.current], {
      opacity: 1,
      visibility: "visible",
    });

    // Entrance animation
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
      className="relative py-20 px-6 sm:px-10 text-center overflow-hidden 
                 bg-gradient-to-r from-[#FFF7D1] via-[#FFECC8] to-[#FFD09B]
                 flex flex-col items-center justify-center"
    >
      {/* Soft Glowing Background Accents */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-[#FFB0B0] rounded-full blur-[120px] opacity-30 -z-10"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#FFD09B] rounded-full blur-[140px] opacity-30 -z-10"></div>

      {/* Heading */}
      <h2 className="text-4xl sm:text-5xl font-extrabold mb-6 text-[#8B4C2F] drop-shadow-[0_3px_6px_rgba(0,0,0,0.25)]">
        Join PawConnect Today!
      </h2>

      {/* Subtext */}
      <p className="text-lg sm:text-xl text-[#4A2F1B] mb-10 max-w-xl mx-auto font-medium leading-relaxed">
        Be part of the warmest pet community — connect, share, and make furry
        friends for life!
      </p>

      {/* CTA Button */}
      <button
        ref={buttonRef}
        className="bg-[#8B4C2F] text-white px-10 py-4 sm:px-12 sm:py-5 rounded-full 
                   font-semibold text-lg sm:text-xl shadow-lg transition-all duration-300
                   hover:scale-110 hover:bg-[#6F3A22] hover:shadow-2xl active:scale-95"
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
