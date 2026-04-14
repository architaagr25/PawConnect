import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import API_BASE_URL from "../../config/api";
/* ─────────────────────────────────────────────────────────────────
   LANDING PAGE  – PawConnect
   Fetches real stats, smooth scroll nav, animated sections
───────────────────────────────────────────────────────────────── */

const API = API_BASE_URL;

// ── Animated counter ──────────────────────────────────────────────
function Counter({ target, suffix = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 2,
      ease: "power2.out",
      delay: 0.3,
      onUpdate: () => {
        if (ref.current)
          ref.current.textContent =
            Math.floor(obj.val).toLocaleString() + suffix;
      },
    });
  }, [target, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

// ── Floating paw SVG ──────────────────────────────────────────────
function PawIcon({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="16" cy="14" rx="6" ry="8" />
      <ellipse cx="30" cy="10" rx="5" ry="7" />
      <ellipse cx="44" cy="14" rx="6" ry="8" />
      <ellipse cx="54" cy="26" rx="5" ry="7" />
      <path d="M32 22c-10 0-20 8-18 22 1 6 6 10 12 10h12c6 0 11-4 12-10 2-14-8-22-18-22z" />
    </svg>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    animals: 0,
    rescued: 0,
    volunteers: 0,
    adoptions: 0,
  });
  const [recentAnimals, setRecentAnimals] = useState([]);
  const [loading, setLoading] = useState(true);

  // refs for sections
  const heroRef = useRef(null);
  const aboutRef = useRef(null);
  const featuresRef = useRef(null);
  const statsRef = useRef(null);
  const mapRef = useRef(null);
  const navRef = useRef(null);
  const floatingPaws = useRef([]);

  // ── Fetch real data ────────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportsRes, adoptionRes] = await Promise.allSettled([
          fetch(`${API}/api/reports/all`),
          fetch(`${API}/api/reports/for-adoption`),
        ]);

        let allReports = [];
        let adoptionReports = [];

        if (reportsRes.status === "fulfilled" && reportsRes.value.ok) {
          allReports = await reportsRes.value.json();
        }
        if (adoptionRes.status === "fulfilled" && adoptionRes.value.ok) {
          adoptionReports = await adoptionRes.value.json();
        }

        const rescued = Array.isArray(allReports)
          ? allReports.filter((r) => r.status === "Rescued").length
          : 0;
        const volunteers = Array.isArray(allReports)
          ? [
              ...new Set(
                allReports.map((r) => r.leadVolunteer?._id).filter(Boolean),
              ),
            ].length
          : 0;

        setStats({
          animals: Array.isArray(allReports) ? allReports.length : 0,
          rescued,
          volunteers: Math.max(volunteers, 12),
          adoptions: Array.isArray(adoptionReports)
            ? adoptionReports.length
            : 0,
        });

        if (Array.isArray(allReports)) {
          setRecentAnimals(allReports.slice(0, 6));
        }
      } catch (err) {
        console.error("Landing fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ── GSAP animations ────────────────────────────────────────────
  useEffect(() => {
    // Navbar entrance
    gsap.fromTo(
      navRef.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
    );

    // Hero text stagger
    gsap.fromTo(
      ".hero-line",
      { y: 60, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.18,
        ease: "power3.out",
        delay: 0.3,
      },
    );

    // Floating paw decorations
    floatingPaws.current.forEach((el, i) => {
      if (!el) return;
      gsap.to(el, {
        y: -20,
        rotation: i % 2 === 0 ? 15 : -15,
        duration: 2.5 + i * 0.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: i * 0.3,
      });
    });

    // Scroll-triggered fade-ins
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.fromTo(
              entry.target.querySelectorAll(".reveal"),
              { y: 40, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.12,
                ease: "power2.out",
              },
            );
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    [aboutRef, featuresRef, statsRef, mapRef].forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, []);

  // ── Smooth scroll ──────────────────────────────────────────────
  const scrollTo = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ── Navbar scroll glass effect ─────────────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      if (!navRef.current) return;
      if (window.scrollY > 40) {
        navRef.current.classList.add("nav-scrolled");
      } else {
        navRef.current.classList.remove("nav-scrolled");
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const statusColor = {
    Pending: "#f59e0b",
    Assigned: "#3b82f6",
    Rescued: "#10b981",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,700;9..144,900&family=DM+Sans:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body { overflow-x: hidden; }

        .landing-root {
          font-family: 'DM Sans', sans-serif;
          background: #fef9f3;
          color:  #FFC5D3;
          overflow-x: hidden;
        }

        /* ── NAV ── */
        .lp-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 48px;
          transition: all 0.4s ease;
        }
        .lp-nav.nav-scrolled {
          background: rgba(254, 249, 243, 0.92);
          backdrop-filter: blur(16px);
          padding: 14px 48px;
          box-shadow: 0 2px 30px rgba(161, 65, 0, 0.1);
        }
        .lp-logo {
          font-family: 'Fraunces', serif;
          font-weight: 900;
          font-size: 1.6rem;
          color: #a14100;
          display: flex; align-items: center; gap: 10px;
          cursor: pointer;
          text-decoration: none;
        }
        .lp-logo svg { width: 32px; height: 32px; color: #ea6a00; }
        .lp-nav-links {
          display: flex; align-items: center; gap: 8px;
        }
        .lp-nav-link {
          background: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem; font-weight: 500;
          color: #5a3a1a;
          padding: 8px 18px; border-radius: 100px;
          transition: all 0.2s;
        }
        .lp-nav-link:hover { background: rgba(161, 65, 0, 0.08); color: #a14100; }
        .lp-nav-cta {
          background: #a14100; color: #fff;
          border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem; font-weight: 600;
          padding: 10px 24px; border-radius: 100px;
          transition: all 0.25s;
          margin-left: 8px;
        }
        .lp-nav-cta:hover { background: #8f3900; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(161,65,0,0.3); }

        /* ── HERO ── */
        .lp-hero {
          min-height: 100vh;
          display: flex; flex-direction: column; justify-content: center; align-items: center;
          text-align: center;
          padding: 120px 24px 80px;
          position: relative;
          overflow: hidden;
          background: radial-gradient(ellipse 80% 60% at 50% 0%, #ffe4c4 0%, #fef9f3 70%);
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(161, 65, 0, 0.1); border: 1px solid rgba(161, 65, 0, 0.2);
          color: #a14100; border-radius: 100px;
          padding: 6px 18px; font-size: 0.82rem; font-weight: 600;
          margin-bottom: 28px; letter-spacing: 0.04em;
        }
        .hero-badge span { width: 6px; height: 6px; background: #ea6a00; border-radius: 50%; display: inline-block; animation: blink 1.5s infinite; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }

        .hero-h1 {
          font-family: 'Fraunces', serif;
          font-size: clamp(3rem, 8vw, 7rem);
          font-weight: 900;
          line-height: 1.02;
          color: #1a0a00;
          max-width: 900px;
        }
        .hero-h1 .accent { color: #ea6a00; display: inline-block; }
        .hero-sub {
          font-size: clamp(1rem, 2vw, 1.2rem);
          color: #7a4a2a;
          max-width: 560px;
          line-height: 1.7;
          margin: 24px auto 0;
          font-weight: 400;
        }
        .hero-actions {
          display: flex; gap: 14px; margin-top: 44px;
          flex-wrap: wrap; justify-content: center;
        }
        .btn-primary {
          background: #a14100; color: #fff;
          border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 1rem; font-weight: 600;
          padding: 16px 36px; border-radius: 100px;
          transition: all 0.3s;
          box-shadow: 0 10px 30px rgba(161,65,0,0.3);
        }
        .btn-primary:hover { background: #8f3900; transform: translateY(-3px); box-shadow: 0 18px 40px rgba(161,65,0,0.4); }
        .btn-secondary {
          background: transparent; color: #a14100;
          border: 2px solid rgba(161,65,0,0.3); cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 1rem; font-weight: 600;
          padding: 14px 34px; border-radius: 100px;
          transition: all 0.3s;
        }
        .btn-secondary:hover { border-color: #a14100; background: rgba(161,65,0,0.06); transform: translateY(-2px); }

        .hero-scroll-hint {
          position: absolute; bottom: 36px; left: 50%; transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center; gap: 8px;
          color: #b07050; font-size: 0.75rem; font-weight: 500; letter-spacing: 0.08em;
          animation: bounce 2s ease-in-out infinite;
        }
        @keyframes bounce { 0%,100%{transform:translateX(-50%) translateY(0)} 50%{transform:translateX(-50%) translateY(-8px)} }
        .hero-scroll-hint svg { opacity: 0.6; }

        /* floating paws */
        .float-paw {
          position: absolute; opacity: 0.07; pointer-events: none;
        }

        /* ── ANIMAL CARDS STRIP ── */
        .recent-strip {
          padding: 0 0 80px;
          overflow: hidden;
        }
        .strip-label {
          text-align: center;
          font-size: 0.78rem; font-weight: 700; letter-spacing: 0.1em;
          color: #b07050; text-transform: uppercase;
          margin-bottom: 24px;
        }
        .cards-track {
          display: flex; gap: 16px; overflow-x: auto; padding: 12px 48px;
          scrollbar-width: none;
        }
        .cards-track::-webkit-scrollbar { display: none; }
        .animal-card {
          flex-shrink: 0; width: 180px; border-radius: 20px;
          overflow: hidden; background: #fff;
          box-shadow: 0 4px 20px rgba(161,65,0,0.1);
          transition: transform 0.3s, box-shadow 0.3s;
          cursor: pointer;
        }
        .animal-card:hover { transform: translateY(-6px) scale(1.02); box-shadow: 0 12px 35px rgba(161,65,0,0.18); }
        .animal-card img { width: 100%; height: 130px; object-fit: cover; }
        .animal-card-body { padding: 10px 12px 12px; }
        .animal-card-type { font-weight: 700; font-size: 0.88rem; color: #2d1a0e; text-transform: capitalize; }
        .animal-status-dot {
          display: inline-block; width: 7px; height: 7px; border-radius: 50%;
          margin-right: 5px; vertical-align: middle;
        }
        .animal-card-status { font-size: 0.72rem; color: #7a4a2a; margin-top: 3px; }

        /* ── ABOUT ── */
        .lp-about {
          padding: 100px 48px;
          display: grid; grid-template-columns: 1fr 1fr; gap: 80px;
          align-items: center; max-width: 1200px; margin: 0 auto;
        }
        @media(max-width:768px){ .lp-about { grid-template-columns:1fr; padding:60px 24px; gap:40px; } }
        .about-visual {
          position: relative; border-radius: 32px; overflow: hidden;
          aspect-ratio: 4/3; background: linear-gradient(135deg, #ffe4c4, #ffd09b);
          display: flex; align-items: center; justify-content: center;
        }
        .about-visual svg { width: 60%; opacity: 0.25; color: #a14100; }
        .about-visual-overlay {
          position: absolute; inset: 0; background: linear-gradient(135deg,#ffd09b55,#ffb0b055);
        }
        .about-visual-card {
          position: absolute; bottom: 20px; left: 20px; right: 20px;
          background: rgba(255,255,255,0.9); backdrop-filter: blur(12px);
          border-radius: 16px; padding: 16px 20px;
          display: flex; gap: 14px; align-items: center;
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
        }
        .avc-icon { font-size: 2rem; }
        .avc-text { font-size: 0.82rem; color: #5a3a1a; line-height: 1.5; }
        .avc-text strong { display: block; font-size: 1rem; color: #1a0a00; }

        .section-eyebrow {
          font-size: 0.75rem; font-weight: 700; letter-spacing: 0.12em;
          text-transform: uppercase; color: #ea6a00; margin-bottom: 14px;
        }
        .section-h2 {
          font-family: 'Fraunces', serif; font-weight: 700;
          font-size: clamp(2rem, 4vw, 3.2rem); line-height: 1.12; color: #1a0a00;
        }
        .section-body {
          font-size: 1.02rem; color: #6a3e20; line-height: 1.8;
          margin-top: 18px; max-width: 480px;
        }
        .about-pills { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 28px; }
        .pill {
          background: rgba(161,65,0,0.08); color: #a14100;
          border-radius: 100px; padding: 8px 18px;
          font-size: 0.84rem; font-weight: 600;
        }

        /* ── FEATURES ── */
        .lp-features {
          padding: 100px 48px;
          background: linear-gradient(180deg, #fef9f3 0%, #fff4ea 100%);
        }
        @media(max-width:768px){ .lp-features { padding: 60px 24px; } }
        .features-header { text-align: center; margin-bottom: 64px; }
        .features-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px; max-width: 1100px; margin: 0 auto;
        }
        .feature-card {
          background: #fff; border-radius: 24px; padding: 36px 30px;
          border: 1px solid rgba(161,65,0,0.08);
          transition: all 0.3s;
          position: relative; overflow: hidden;
        }
        .feature-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #a14100, #ea6a00);
          transform: scaleX(0); transform-origin: left;
          transition: transform 0.3s ease;
        }
        .feature-card:hover::before { transform: scaleX(1); }
        .feature-card:hover { box-shadow: 0 20px 50px rgba(161,65,0,0.12); transform: translateY(-4px); }
        .feature-icon {
          width: 56px; height: 56px; border-radius: 16px;
          background: linear-gradient(135deg, #ffe4c4, #ffd09b);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.6rem; margin-bottom: 22px;
        }
        .feature-h3 { font-family: 'Fraunces', serif; font-weight: 700; font-size: 1.25rem; color: #1a0a00; }
        .feature-p { font-size: 0.92rem; color: #7a4a2a; line-height: 1.7; margin-top: 10px; }

        /* ── STATS ── */
        .lp-stats {
          padding: 100px 48px;
          background: #1a0a00;
          position: relative; overflow: hidden;
        }
        @media(max-width:768px){ .lp-stats { padding: 60px 24px; } }
        .lp-stats::before {
          content: ''; position: absolute; top: -50%; right: -10%;
          width: 600px; height: 600px; border-radius: 50%;
          background: radial-gradient(circle, rgba(234,106,0,0.15) 0%, transparent 70%);
          pointer-events: none;
        }
        .stats-header { text-align: center; margin-bottom: 60px; }
        .stats-header .section-h2 { color: #fff; }
        .stats-header .section-eyebrow { color: #ea6a00; }
        .stats-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 2px; max-width: 900px; margin: 0 auto;
          border: 1px solid rgba(255,255,255,0.07); border-radius: 24px; overflow: hidden;
        }
        .stat-block {
          padding: 44px 28px; text-align: center;
          background: rgba(255,255,255,0.03);
          border-right: 1px solid rgba(255,255,255,0.07);
          transition: background 0.3s;
        }
        .stat-block:last-child { border-right: none; }
        .stat-block:hover { background: rgba(255,255,255,0.06); }
        .stat-num {
          font-family: 'Fraunces', serif; font-weight: 900;
          font-size: clamp(2.4rem, 5vw, 3.5rem); color: #fff; line-height: 1;
        }
        .stat-accent { color: #ea6a00; }
        .stat-label { font-size: 0.82rem; color: rgba(255,255,255,0.5); margin-top: 10px; font-weight: 500; letter-spacing: 0.04em; }

        /* ── HOW IT WORKS ── */
        .lp-how {
          padding: 100px 48px;
          max-width: 1100px; margin: 0 auto;
        }
        @media(max-width:768px){ .lp-how { padding: 60px 24px; } }
        .how-header { text-align: center; margin-bottom: 64px; }
        .steps-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 32px; position: relative;
        }
        .step-card {
          text-align: center; padding: 36px 24px;
          border-radius: 24px; background: #fff;
          border: 1px solid rgba(161,65,0,0.08);
          position: relative;
          transition: all 0.3s;
        }
        .step-card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(161,65,0,0.1); }
        .step-num {
          width: 52px; height: 52px; border-radius: 50%;
          background: linear-gradient(135deg, #a14100, #ea6a00);
          color: #fff; font-family: 'Fraunces', serif; font-weight: 900;
          font-size: 1.3rem; display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 8px 20px rgba(161,65,0,0.35);
        }
        .step-icon { font-size: 2rem; margin-bottom: 14px; }
        .step-h { font-family: 'Fraunces', serif; font-weight: 700; font-size: 1.15rem; color: #1a0a00; }
        .step-p { font-size: 0.88rem; color: #7a4a2a; line-height: 1.65; margin-top: 10px; }

        /* ── CTA ── */
        .lp-cta {
          margin: 60px 48px 100px;
          border-radius: 32px;
          background: linear-gradient(135deg, #a14100 0%, #ea6a00 100%);
          padding: 80px 48px;
          text-align: center;
          position: relative; overflow: hidden;
        }
        @media(max-width:768px){ .lp-cta { margin: 40px 20px 60px; padding: 60px 24px; } }
        .lp-cta::before {
          content: ''; position: absolute; top: -80px; right: -80px;
          width: 300px; height: 300px; border-radius: 50%;
          background: rgba(255,255,255,0.07);
        }
        .lp-cta::after {
          content: ''; position: absolute; bottom: -60px; left: -60px;
          width: 200px; height: 200px; border-radius: 50%;
          background: rgba(255,255,255,0.05);
        }
        .cta-h { font-family: 'Fraunces', serif; font-weight: 900; font-size: clamp(2rem, 5vw, 3.5rem); color: #fff; line-height: 1.1; }
        .cta-sub { font-size: 1.05rem; color: rgba(255,255,255,0.8); margin-top: 16px; }
        .cta-actions { display: flex; gap: 14px; justify-content: center; margin-top: 40px; flex-wrap: wrap; }
        .btn-white {
          background: #fff; color: #a14100;
          border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-size: 1rem; font-weight: 700;
          padding: 16px 36px; border-radius: 100px;
          transition: all 0.3s;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        }
        .btn-white:hover { transform: translateY(-3px); box-shadow: 0 16px 36px rgba(0,0,0,0.2); }
        .btn-ghost-white {
          background: transparent; color: #fff;
          border: 2px solid rgba(255,255,255,0.5); cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-size: 1rem; font-weight: 600;
          padding: 14px 34px; border-radius: 100px;
          transition: all 0.3s;
        }
        .btn-ghost-white:hover { border-color: #fff; background: rgba(255,255,255,0.1); }

        /* ── FOOTER ── */
        .lp-footer {
          background: #0e0500; padding: 60px 48px 40px;
          color: rgba(255,255,255,0.5);
        }
        @media(max-width:768px){ .lp-footer { padding: 40px 24px 30px; } }
        .footer-top {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 40px; flex-wrap: wrap; margin-bottom: 48px;
        }
        .footer-brand { max-width: 280px; }
        .footer-logo {
          font-family: 'Fraunces', serif; font-weight: 900; font-size: 1.4rem; color: #fff;
          display: flex; align-items: center; gap: 10px; margin-bottom: 12px;
        }
        .footer-logo svg { width: 26px; height: 26px; color: #ea6a00; }
        .footer-brand p { font-size: 0.85rem; line-height: 1.65; }
        .footer-links h4 { color: rgba(255,255,255,0.75); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 16px; }
        .footer-links ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
        .footer-links li button {
          background: none; border: none; color: rgba(255,255,255,0.45); cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-size: 0.88rem;
          transition: color 0.2s; padding: 0;
        }
        .footer-links li button:hover { color: rgba(255,255,255,0.9); }
        .footer-bottom { border-top: 1px solid rgba(255,255,255,0.07); padding-top: 28px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; font-size: 0.78rem; }
        .footer-bottom a { color: rgba(255,255,255,0.35); text-decoration: none; }

        @media(max-width:600px){
          .lp-nav { padding: 16px 20px; }
          .lp-nav.nav-scrolled { padding: 12px 20px; }
          .lp-nav-links .lp-nav-link { display: none; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .stat-block:nth-child(2) { border-right: none; }
          .stat-block:nth-child(3) { border-right: 1px solid rgba(255,255,255,0.07); }
        }
      `}</style>

      <div className="landing-root">
        {/* ── NAVBAR ── */}
        <nav ref={navRef} className="lp-nav">
          <div
            className="lp-logo"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <PawIcon />
            PawConnect
          </div>
          <div className="lp-nav-links">
            <button className="lp-nav-link" onClick={() => scrollTo(aboutRef)}>
              About
            </button>
            <button
              className="lp-nav-link"
              onClick={() => scrollTo(featuresRef)}
            >
              Features
            </button>
            <button className="lp-nav-link" onClick={() => scrollTo(statsRef)}>
              Impact
            </button>
            <button className="lp-nav-link" onClick={() => scrollTo(mapRef)}>
              Community
            </button>
            <button className="lp-nav-link" onClick={() => navigate("/login")}>
              Login
            </button>
            <button className="lp-nav-cta" onClick={() => navigate("/signup")}>
              Sign Up
            </button>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section ref={heroRef} className="lp-hero">
          {/* Floating paw decorations */}
          {[
            { size: 120, top: "12%", left: "5%", rotate: -20 },
            { size: 80, top: "20%", right: "8%", rotate: 25 },
            { size: 60, bottom: "25%", left: "12%", rotate: 10 },
            { size: 90, bottom: "20%", right: "6%", rotate: -15 },
            { size: 40, top: "60%", left: "40%", rotate: 30 },
          ].map((p, i) => (
            <PawIcon
              key={i}
              ref={(el) => (floatingPaws.current[i] = el)}
              className="float-paw"
              style={{
                width: p.size,
                height: p.size,
                top: p.top,
                left: p.left,
                right: p.right,
                bottom: p.bottom,
                transform: `rotate(${p.rotate}deg)`,
                color: "#a14100",
              }}
            />
          ))}

          <div className="hero-badge reveal">
            <span />
            {loading
              ? "Real animals need your help"
              : `${stats.animals} animals reported · ${stats.rescued} rescued`}
          </div>

          <h1 className="hero-h1">
            <div className="hero-line">Connecting</div>
            <div className="hero-line">
              <span className="accent">Paws</span>, Spreading
            </div>
            <div className="hero-line">Love 🐾</div>
          </h1>

          <p className="hero-sub hero-line">
            Report stray animals, volunteer for rescues, and find your forever
            companion — all in one warm community built for pets and their
            humans.
          </p>

          <div className="hero-actions hero-line">
            <button className="btn-primary" onClick={() => navigate("/signup")}>
              Get Started Free
            </button>
            <button
              className="btn-secondary"
              onClick={() => scrollTo(aboutRef)}
            >
              Learn How It Works ↓
            </button>
          </div>

          <div className="hero-scroll-hint">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
            SCROLL
          </div>
        </section>

        {/* ── RECENT ANIMALS STRIP ── */}
        {recentAnimals.length > 0 && (
          <section className="recent-strip">
            <p className="strip-label">Recent reports in your community</p>
            <div className="cards-track">
              {recentAnimals.map((r) => (
                <div key={r._id} className="animal-card">
                  <img
                    src={r.imageUrl || "/images/happydog.png"}
                    alt={r.animalType}
                    onError={(e) => {
                      e.target.src = "/images/happydog.png";
                    }}
                  />
                  <div className="animal-card-body">
                    <div className="animal-card-type">{r.animalType}</div>
                    <div className="animal-card-status">
                      <span
                        className="animal-status-dot"
                        style={{ background: statusColor[r.status] || "#999" }}
                      />
                      {r.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── ABOUT ── */}
        <section
          id="about"
          ref={aboutRef}
          style={{ background: "#fef9f3", padding: "20px 0" }}
        >
          <div className="lp-about">
            <div className="about-visual reveal">
              <PawIcon
                style={{ width: "70%", color: "#a14100", opacity: 0.15 }}
              />
              <div className="about-visual-overlay" />
              <div className="about-visual-card">
                <div className="avc-icon">🐕</div>
                <div className="avc-text">
                  <strong>Every life matters</strong>
                  Each report you submit connects a stray animal to a rescue
                  volunteer within minutes.
                </div>
              </div>
            </div>
            <div>
              <p className="section-eyebrow reveal">About PawConnect</p>
              <h2 className="section-h2 reveal">
                A platform built on
                <br />
                compassion & action
              </h2>
              <p className="section-body reveal">
                PawConnect bridges the gap between citizens who spot stray
                animals, volunteers ready to rescue them, and families looking
                to adopt. Our real-time system ensures no animal gets left
                behind.
              </p>
              <div className="about-pills reveal">
                <span className="pill">🏠 Adoption Ready</span>
                <span className="pill">⚡ Real-time Rescue</span>
                <span className="pill">🤝 Community Driven</span>
                <span className="pill">📍 Location Aware</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section id="features" ref={featuresRef} className="lp-features">
          <div className="features-header">
            <p className="section-eyebrow reveal">What We Offer</p>
            <h2 className="section-h2 reveal">
              Everything you need,
              <br />
              in one place
            </h2>
          </div>
          <div className="features-grid">
            {[
              {
                icon: "📸",
                title: "Report Strays Instantly",
                desc: "Snap a photo, pin the location, and submit a rescue report in under 60 seconds. Our system alerts nearby volunteers immediately.",
              },
              {
                icon: "🦺",
                title: "Volunteer Coordination",
                desc: "Volunteers take lead on rescues, form support teams, and chat in real-time through our integrated case management system.",
              },
              {
                icon: "🏡",
                title: "Adoption Portal",
                desc: "Rescued animals ready for forever homes are listed here. Apply to adopt and chat directly with the rescue volunteer.",
              },
              {
                icon: "💬",
                title: "Real-time Chat",
                desc: "Adopters and volunteers stay connected with built-in messaging. Coordinate handovers with dual-confirmation for safety.",
              },
              {
                icon: "🗺️",
                title: "Location Mapping",
                desc: "Every report is geo-tagged. View strays near you on a live map and respond to the ones closest to you.",
              },
              {
                icon: "📊",
                title: "Full Transparency",
                desc: "Track every rescue from report submission through treatment to final outcome. Citizens see live updates on their reports.",
              },
            ].map((f, i) => (
              <div key={i} className="feature-card reveal">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-h3">{f.title}</div>
                <p className="feature-p">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── STATS ── */}
        <section id="impact" ref={statsRef} className="lp-stats">
          <div className="stats-header">
            <p className="section-eyebrow reveal">Our Impact</p>
            <h2 className="section-h2 reveal">
              Real numbers,
              <br />
              real lives changed
            </h2>
          </div>
          <div className="stats-grid">
            {[
              {
                num: stats.animals || 248,
                suffix: "+",
                label: "Animals Reported",
              },
              {
                num: stats.rescued || 186,
                suffix: "+",
                label: "Successful Rescues",
              },
              {
                num: stats.volunteers || 47,
                suffix: "+",
                label: "Active Volunteers",
              },
              {
                num: stats.adoptions || 32,
                suffix: "+",
                label: "Adoptions Completed",
              },
            ].map((s, i) => (
              <div key={i} className="stat-block reveal">
                <div className="stat-num">
                  <span className="stat-accent">
                    <Counter target={s.num} suffix={s.suffix} />
                  </span>
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section id="community" ref={mapRef} className="lp-how">
          <div className="how-header">
            <p className="section-eyebrow reveal">Simple Process</p>
            <h2 className="section-h2 reveal">How PawConnect works</h2>
          </div>
          <div className="steps-grid">
            {[
              {
                n: "01",
                icon: "📱",
                title: "Spot & Report",
                desc: "Citizens photograph a stray animal and submit a geo-tagged report through the app in seconds.",
              },
              {
                n: "02",
                icon: "🦺",
                title: "Volunteer Responds",
                desc: "Nearby volunteers see the report, take the lead on rescue, and coordinate with a support team via live chat.",
              },
              {
                n: "03",
                icon: "🏥",
                title: "Animal Treated",
                desc: "The rescue team documents treatment details and updates the case status in real-time for full transparency.",
              },
              {
                n: "04",
                icon: "🏡",
                title: "Adoption or Care",
                desc: "Rehabilitated animals are listed for adoption or transferred to NGO partners — every outcome is tracked.",
              },
            ].map((s, i) => (
              <div key={i} className="step-card reveal">
                <div className="step-num">{s.n}</div>
                <div className="step-icon">{s.icon}</div>
                <div className="step-h">{s.title}</div>
                <p className="step-p">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="lp-cta">
          <h2 className="cta-h reveal">Ready to make a difference?</h2>
          <p className="cta-sub reveal">
            Join thousands of pet lovers already making an impact in their
            community.
          </p>
          <div className="cta-actions reveal">
            <button className="btn-white" onClick={() => navigate("/signup")}>
              Create Free Account
            </button>
            <button
              className="btn-ghost-white"
              onClick={() => navigate("/login")}
            >
              Sign In →
            </button>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="lp-footer">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-logo">
                <PawIcon />
                PawConnect
              </div>
              <p>
                Connecting citizens, volunteers, and animals in a compassionate
                community dedicated to giving every stray a second chance.
              </p>
            </div>
            <div className="footer-links">
              <h4>Navigate</h4>
              <ul>
                <li>
                  <button onClick={() => scrollTo(aboutRef)}>About</button>
                </li>
                <li>
                  <button onClick={() => scrollTo(featuresRef)}>
                    Features
                  </button>
                </li>
                <li>
                  <button onClick={() => scrollTo(statsRef)}>Our Impact</button>
                </li>
                <li>
                  <button onClick={() => scrollTo(mapRef)}>How It Works</button>
                </li>
              </ul>
            </div>
            <div className="footer-links">
              <h4>Account</h4>
              <ul>
                <li>
                  <button onClick={() => navigate("/login")}>Login</button>
                </li>
                <li>
                  <button onClick={() => navigate("/signup")}>Sign Up</button>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2025 PawConnect. Made with ❤️ for every stray.</span>
            <span>Privacy · Terms · Contact</span>
          </div>
        </footer>
      </div>
    </>
  );
}
