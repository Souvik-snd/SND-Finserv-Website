
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { X, UserRound, ArrowRight, ShieldCheck } from "lucide-react";

export default function AccountModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="account-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
      >
        <button
          className="account-modal-close"
          onClick={onClose}
          type="button"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div className="account-modal-brand">
          <img src="/images/logo.png" alt="SND FINSERV" />
          <span>SND <b>FINSERV</b></span>
        </div>

        <div className="account-modal-icon">
          <UserRound size={28} />
        </div>

        <h2 id="account-modal-title">
          Welcome to SND FINSERV
        </h2>

        <p className="account-modal-description">
          Access your account to explore financial services and manage
          your loan applications.
        </p>

        <div className="account-modal-actions">
          <Link
            to="/signin"
            className="account-modal-button account-modal-signin"
            onClick={onClose}
          >
            Sign In <ArrowRight size={17} />
          </Link>

          <Link
            to="/signup"
            className="account-modal-button account-modal-signup"
            onClick={onClose}
          >
            Create Account <ArrowRight size={17} />
          </Link>
        </div>

        <div className="account-modal-footer">
          <ShieldCheck size={15} />
          Secure customer access
        </div>
      </div>
    </div>,
    document.body
  );
}
