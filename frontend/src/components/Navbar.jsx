import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FaPaw } from "react-icons/fa";
import { HiMenuAlt3, HiX } from "react-icons/hi";

const Navbar = () => {
  const navRef = useRef();
  const menuRef = useRef();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Navbar entrance animation
    gsap.fromTo(
      navRef.current,
      { y: -60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
    );
  }, []);

  useEffect(() => {
    // Animate mobile dropdown open/close
    if (menuOpen) {
      gsap.fromTo(
        menuRef.current,
        { y: -20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
      );
    } else {
      gsap.to(menuRef.current, { y: -10, opacity: 0, duration: 0.3 });
    }
  }, [menuOpen]);

  useEffect(() => {
    // Scroll background glow
    const handleScroll = () => {
      const navbar = navRef.current;
      if (window.scrollY > 30) {
        gsap.to(navbar, {
          backgroundColor: "rgba(255, 240, 210, 0.95)",
          boxShadow: "0 4px 20px rgba(255, 150, 100, 0.25)",
          duration: 0.4,
        });
      } else {
        gsap.to(navbar, {
          backgroundColor: "rgba(255, 247, 209, 0.7)",
          boxShadow: "0 0 0 rgba(0,0,0,0)",
          duration: 0.4,
        });
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 w-full backdrop-blur-lg bg-[#FFF7D1]/80 border-b border-[#FFD09B]/50
                 flex justify-between items-center px-6 md:px-10 py-3 z-50 transition-all duration-500"
    >
      {/* ===== LOGO ===== */}
      <div className="flex items-center gap-2 font-extrabold text-xl text-[#523A28] tracking-wide cursor-pointer">
        <FaPaw className="text-[#FFB0B0] text-2xl animate-pulse" />
        <span className="hover:text-[#FF7A7A] transition-colors duration-300">
          PawConnect
        </span>
      </div>

      {/* ===== Desktop Menu ===== */}
      <div className="hidden md:flex gap-8 font-semibold text-[#523A28]">
        {["About", "Community", "Login", "Signup"].map((item, index) => (
          <a
            key={index}
            href={`#${item.toLowerCase()}`}
            className="relative group transition duration-300"
          >
            <span className="group-hover:text-[#FF7A7A] transition-colors duration-300">
              {item}
            </span>
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#FFB0B0] group-hover:w-full transition-all duration-300"></span>
          </a>
        ))}
      </div>

      {/* ===== Mobile Menu Button ===== */}
      <div className="md:hidden text-[#523A28] text-3xl cursor-pointer">
        {menuOpen ? (
          <HiX onClick={() => setMenuOpen(false)} />
        ) : (
          <HiMenuAlt3 onClick={() => setMenuOpen(true)} />
        )}
      </div>

      {/* ===== Mobile Dropdown ===== */}
      <div
        ref={menuRef}
        className={`absolute top-16 left-0 w-full md:hidden shadow-lg rounded-b-2xl
                    bg-gradient-to-b from-[#FFF7D1] via-[#FFECC8] to-[#FFD09B]
                    backdrop-blur-md transition-all duration-500 ${
                      menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
                    }`}
      >
        <div className="flex flex-col items-center gap-6 py-6 font-semibold text-[#3B2F2F]">
          {["About", "Community", "Login", "Signup"].map((item, index) => (
            <a
              key={index}
              href={`#${item.toLowerCase()}`}
              className="hover:text-[#FF7A7A] transition-all duration-300"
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
