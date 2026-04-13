// frontend/src/components/Toast.jsx
import React, { createContext, useContext, useState, useCallback, useRef } from "react";

const ToastContext = createContext(null);

const ICONS = {
  success: "✓",
  error:   "✕",
  info:    "🐾",
  warning: "⚠",
};

const COLORS = {
  success: { icon: "#d1fae5", bar: "#10b981", text: "#065f46" },
  error:   { icon: "#fee2e2", bar: "#ef4444", text: "#991b1b" },
  info:    { icon: "#fff7ed", bar: "#ea6a00", text: "#7c2d12" },
  warning: { icon: "#fef3c7", bar: "#f59e0b", text: "#92400e" },
};

function ToastItem({ id, type = "info", title, message, onRemove }) {
  const c = COLORS[type] || COLORS.info;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        padding: "12px 14px",
        borderRadius: "12px",
        background: "#fff",
        border: "0.5px solid rgba(0,0,0,0.08)",
        boxShadow: "0 4px 24px rgba(161,65,0,0.12)",
        animation: "toastIn 0.3s cubic-bezier(.21,1.02,.73,1) forwards",
        minWidth: "280px",
        maxWidth: "340px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: "28px",
          height: "28px",
          borderRadius: "8px",
          background: c.icon,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "13px",
          fontWeight: "700",
          color: c.text,
          flexShrink: 0,
        }}
      >
        {ICONS[type]}
      </div>

      {/* Body */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: "13px", fontWeight: "600", color: "#1a0a00", margin: 0, lineHeight: 1.3 }}>
          {title}
        </p>
        {message && (
          <p style={{ fontSize: "11px", color: "#6b7280", margin: "3px 0 0", lineHeight: 1.4 }}>
            {message}
          </p>
        )}
        {/* Progress bar */}
        <div
          style={{
            height: "3px",
            borderRadius: "2px",
            marginTop: "8px",
            background: c.bar,
            animation: "toastBar 4s linear forwards",
            transformOrigin: "left",
          }}
        />
      </div>

      {/* Close */}
      <button
        onClick={() => onRemove(id)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "18px",
          color: "#9ca3af",
          lineHeight: 1,
          padding: "0 2px",
          flexShrink: 0,
        }}
      >
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ type = "info", title, message, duration = 4000 }) => {
      const id = ++counter.current;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => remove(id), duration);
      }
      return id;
    },
    [remove]
  );

  // Convenience helpers
  toast.success = (title, message, opts) => toast({ type: "success", title, message, ...opts });
  toast.error   = (title, message, opts) => toast({ type: "error",   title, message, ...opts });
  toast.info    = (title, message, opts) => toast({ type: "info",    title, message, ...opts });
  toast.warning = (title, message, opts) => toast({ type: "warning", title, message, ...opts });

  return (
    <ToastContext.Provider value={toast}>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(40px) scale(0.95); }
          to   { opacity: 1; transform: translateX(0)    scale(1); }
        }
        @keyframes toastBar {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>
      {children}

      {/* Toast portal */}
      <div
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          pointerEvents: "none",
        }}
      >
        {toasts.map((t) => (
          <div key={t.id} style={{ pointerEvents: "auto" }}>
            <ToastItem {...t} onRemove={remove} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
