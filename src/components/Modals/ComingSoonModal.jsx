
import { createPortal } from "react-dom";

export default function ComingSoonModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483647,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        background: "rgba(3, 12, 25, 0.78)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "460px",
          padding: "42px 34px",
          background:
            document.documentElement.dataset.theme === "dark"
              ? "#0B1727"
              : "#ffffff",
          color:
            document.documentElement.dataset.theme === "dark"
              ? "#ffffff"
              : "#0B1727",
          border: "1px solid #E9BD4C",
          borderRadius: "20px",
          textAlign: "center",
          boxShadow: "0 25px 80px rgba(0,0,0,0.4)",
        }}
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "12px",
            right: "16px",
            border: "none",
            background: "transparent",
            color: "inherit",
            fontSize: "28px",
            cursor: "pointer",
          }}
        >
          &times;
        </button>

        <div style={{ fontSize: "38px", marginBottom: "15px", color: "#E9BD4C" }}>
          ✦
        </div>

        <span
          style={{
            color: "#A87916",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: "3px",
          }}
        >
          COMING SOON
        </span>

        <h2 style={{ fontSize: "26px", margin: "14px 0" }}>
          Something Exciting Is on Its Way!
        </h2>

        <p style={{ color: "inherit", opacity: 0.75, lineHeight: 1.8 }}>
          Our online loan application facility is currently under development.
          We are working to bring you a smoother application experience.
        </p>

        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: "22px",
            padding: "13px 30px",
            background: "#E9BD4C",
            color: "#0B1727",
            border: "none",
            borderRadius: "8px",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Got It
        </button>
      </div>
    </div>,
    document.body
  );
}
