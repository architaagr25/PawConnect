import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const MapPreview = () => {
  const mapRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const map = mapRef.current;

    // Ensure it's visible before animation
    gsap.set(map, { opacity: 0, scale: 0.9 });

    // Fade + zoom-in entrance
    gsap.to(map, {
      opacity: 1,
      scale: 1,
      duration: 1.4,
      ease: "power3.out",
      clearProps: "all", // Prevent fade after animation
    });

    // Floating animation loop
    gsap.to(map, {
      y: -10,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: "power1.inOut",
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 bg-gradient-to-r from-[#E4FFD3] via-[#F6FFDE] to-[#FFFBD1] text-center overflow-hidden"
    >
      {/* Background Glow Elements */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-[#FFF8B8] rounded-full blur-[100px] opacity-40 z-0"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-[#D1FFD7] rounded-full blur-[120px] opacity-40 z-0"></div>

      {/* Title */}
      <h2 className="relative z-10 text-4xl sm:text-5xl font-extrabold text-[#3A3A3A] mb-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.15)]">
        Find <span className="text-[#B27B45]">Pet Lovers</span> Near You
      </h2>

      {/* Map Image */}
      <div className="relative z-10 flex justify-center">
        <img
          ref={mapRef}
          src="https://cdn.pixabay.com/photo/2016/10/23/18/25/world-1768702_1280.png"
          alt="Map"
          className="w-[85%] sm:w-[70%] md:w-[55%] lg:w-[45%] xl:w-[40%] drop-shadow-2xl transition-transform duration-500 hover:scale-105 rounded-2xl"
        />
      </div>

      {/* Subtext */}
      <p className="relative z-10 mt-8 text-[#4A4A4A] text-lg sm:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
        Explore our community map to discover pet lovers, shelters, and adoption events near you.
      </p>
    </section>
  );
};

export default MapPreview;
