import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const MapPreview = () => {
  const mapRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const map = mapRef.current;

    gsap.set(map, { opacity: 0, scale: 0.9 });

    gsap.to(map, {
      opacity: 1,
      scale: 1,
      duration: 1.4,
      ease: "power3.out",
      clearProps: "all",
    });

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
      className="relative pt-10 pb-0 text-center overflow-hidden 
                 bg-gradient-to-r from-[#FFF0D3] via-[#FFE7BF] to-[#FFF4E0]"
    >
      {/* Soft Glow Orbs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-[#FFD59A] rounded-full blur-[100px] opacity-40 z-0"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-[#FFECB2] rounded-full blur-[120px] opacity-40 z-0"></div>

      {/* Title */}
      <h2 className="relative z-10 text-4xl sm:text-5xl font-extrabold text-[#4A2C00] mb-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">
        Find <span className="text-[#B27B45]">Pet Lovers</span> Near You
      </h2>

      {/* Map Image */}
      <div className="relative z-10 flex justify-center">
        <img
          ref={mapRef}
          src="/images/map.png"
          alt="Map"
          className="w-[85%] sm:w-[70%] md:w-[55%] lg:w-[45%] xl:w-[40%] drop-shadow-2xl 
                     transition-transform duration-500 hover:scale-105 rounded-2xl"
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
