import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FaPaw } from "react-icons/fa";
import { HiMenuAlt3, HiX } from "react-icons/hi";

const Navbar = () => {
  const navRef = useRef();
  const menuRef = useRef();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Animate navbar entry
    gsap.fromTo(
      navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
    );
  }, []);

  useEffect(() => {
    // Animate mobile menu open/close
    if (menuOpen) {
      gsap.fromTo(
        menuRef.current,
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" }
      );
    } else {
      gsap.to(menuRef.current, { y: -30, opacity: 0, duration: 0.3 });
    }
  }, [menuOpen]);

  // Navbar scroll glow effect
  useEffect(() => {
    const handleScroll = () => {
      const navbar = navRef.current;
      if (window.scrollY > 30) {
        gsap.to(navbar, { backgroundColor: "rgba(255,255,255,0.8)", duration: 0.4 });
      } else {
        gsap.to(navbar, { backgroundColor: "rgba(255,255,255,0.3)", duration: 0.4 });
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 w-full backdrop-blur-xl bg-white/30 shadow-lg flex justify-between items-center px-6 md:px-10 py-3 z-50 border-b border-white/30"
    >
      {/* ===== LOGO ===== */}
      <div className="flex items-center gap-2 font-extrabold text-xl text-[#865439] tracking-wide cursor-pointer">
        <FaPaw className="text-[#FF9F43] text-2xl animate-bounce" />
        <span className="hover:scale-105 transition-transform duration-300">
          PawConnect
        </span>
      </div>

      {/* ===== Desktop Menu ===== */}
      <div className="hidden md:flex gap-8 font-semibold text-[#4A4A4A]">
        {["About", "Community", "Login", "Signup"].map((item, index) => (
          <a
            key={index}
            href={`#${item.toLowerCase()}`}
            className="relative group transition duration-300"
          >
            <span className="text-[#4A4A4A] group-hover:text-[#865439] transition">
              {item}
            </span>
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FF9F43] group-hover:w-full transition-all duration-300"></span>
          </a>
        ))}
      </div>

      {/* ===== Mobile Menu Button ===== */}
      <div className="md:hidden text-[#865439] text-3xl cursor-pointer">
        {menuOpen ? (
          <HiX onClick={() => setMenuOpen(false)} />
        ) : (
          <HiMenuAlt3 onClick={() => setMenuOpen(true)} />
        )}
      </div>

      {/* ===== Mobile Dropdown ===== */}
      <div
        ref={menuRef}
        className={`absolute top-16 left-0 w-full md:hidden bg-gradient-to-br from-[#FFF7E1] via-[#FFFBEF] to-[#C7F2A4] shadow-lg rounded-b-2xl backdrop-blur-md transition-all duration-500 ${
          menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <div className="flex flex-col items-center gap-5 py-6 font-semibold text-[#4A4A4A]">
          {["About", "Community", "Login", "Signup"].map((item, index) => (
            <a
              key={index}
              href={`#${item.toLowerCase()}`}
              className="hover:text-[#865439] transition-all duration-300"
              onClick={() => setMenuOpen(false)}
            >
              {item}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
