// frontend/src/pages/NotFoundPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #FFF7D1, #FFECC8, #FFD09B)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "24px",
          boxShadow: "0 8px 40px rgba(161,65,0,0.12)",
          padding: "48px 40px",
          maxWidth: "400px",
          width: "100%",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "64px", marginBottom: "12px" }}>🐾</div>
        <h1
          style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 900,
            fontSize: "48px",
            color: "#a14100",
            margin: "0 0 8px",
          }}
        >
          404
        </h1>
        <p
          style={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#1a0a00",
            margin: "0 0 8px",
          }}
        >
          Lost in the pawdocks?
        </p>
        <p style={{ fontSize: "14px", color: "#7a4a2a", marginBottom: "28px", lineHeight: 1.6 }}>
          This page doesn't exist. The stray you're looking for may have already found a home.
        </p>
        <button
          onClick={() => navigate("/")}
          style={{
            background: "linear-gradient(135deg, #a14100, #ea6a00)",
            color: "#fff",
            border: "none",
            borderRadius: "12px",
            padding: "12px 28px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
