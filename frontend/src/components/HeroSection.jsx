import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useNavigate } from "react-router-dom"; // ✅ import useNavigate

const HeroSection = () => {
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const buttonRef = useRef(null);
  const imgRef = useRef(null);
  const navigate = useNavigate(); // ✅ initialize navigate

  useEffect(() => {
    gsap.set(
      [
        titleRef.current,
        subtitleRef.current,
        buttonRef.current,
        imgRef.current,
      ],
      { opacity: 0 }
    );

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(titleRef.current, { y: 0, opacity: 1, duration: 1.2 })
      .to(subtitleRef.current, { y: 0, opacity: 1, duration: 1 }, "-=0.7")
      .to(buttonRef.current, { scale: 1, opacity: 1, duration: 0.8 }, "-=0.6")
      .to(imgRef.current, { x: 0, opacity: 1, duration: 1.2 }, "-=0.8");

    gsap.to(imgRef.current, {
      y: -15,
      repeat: -1,
      yoyo: true,
      duration: 3,
      ease: "power1.inOut",
    });
  }, []);

  return (
    <section className="relative flex flex-col-reverse md:flex-row items-center justify-between min-h-screen px-6 sm:px-10 md:px-16 py-12 bg-gradient-to-br from-[#FFFDE1] via-[#FFE7A9] to-[#FFD47F] overflow-hidden">
      {/* BACKGROUND DECOR */}
      <div className="absolute top-10 right-10 w-72 h-72 bg-[#FFF1B8] rounded-full blur-[100px] opacity-40 pointer-events-none z-0"></div>
      <div className="absolute bottom-10 left-10 w-64 h-64 bg-[#FFEDB1] rounded-full blur-[100px] opacity-40 pointer-events-none z-0"></div>

      {/* LEFT CONTENT */}
      <div className="relative z-30 max-w-xl text-center md:text-left mt-10 md:mt-0">
        <h1
          ref={titleRef}
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#2b2b2b] leading-tight drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]"
        >
          Connecting <span className="text-[#8B4513]">Paws</span>, <br />
          Spreading <span className="text-[#FF8C00]">Love</span> 🐾
        </h1>

        <p
          ref={subtitleRef}
          className="mt-5 text-[#222222] text-base sm:text-lg md:text-xl leading-relaxed max-w-md mx-auto md:mx-0 font-medium drop-shadow-[0_2px_3px_rgba(0,0,0,0.2)]"
        >
          Find your furry friend, connect with fellow pet lovers, and be part of
          the happiest community built for pets and their humans.
        </p>

        {/* ✅ Button navigates to /login */}
        <button
          ref={buttonRef}
          onClick={() => navigate("/login")}
          className="mt-8 px-8 py-3 bg-[#B27B45] text-white rounded-full font-semibold text-lg shadow-xl hover:shadow-2xl hover:bg-[#9B693C] transform hover:scale-110 transition-all duration-300"
        >
          Get Started
        </button>
      </div>

      {/* RIGHT IMAGE */}
      <div className="relative z-30 flex justify-center md:justify-end w-full md:w-1/2 mt-10 md:mt-0">
        <img
          ref={imgRef}
          src="/images/dog.png"
          alt="Happy Dog"
          className="w-60 sm:w-72 md:w-[420px] drop-shadow-2xl transition-transform duration-500 hover:scale-105"
        />
        <div className="absolute -bottom-5 md:-bottom-10 left-1/2 -translate-x-1/2 w-56 sm:w-72 md:w-[400px] h-5 bg-[#FFC36B] blur-2xl opacity-70 rounded-full"></div>
      </div>
    </section>
  );
};

export default HeroSection;
