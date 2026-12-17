
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("snd-cookie-consent");
    setVisible(!consent);
  }, []);

  useEffect(() => {
    if (!visible) return;

    // Prevent background scrolling
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  const handleConsent = (choice) => {
    localStorage.setItem("snd-cookie-consent", choice);
    setVisible(false);
  };

  if (!visible) return null;

  return createPortal(
    <div className="cookie-overlay">
      <div
        className="cookie-banner"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-title"
      >
        <div className="cookie-text">
          <h3 id="cookie-title">We Value Your Privacy</h3>
          <p>
            We use cookies to improve your browsing experience, analyse
            website traffic, and understand how visitors use our website.
            You can accept or reject non-essential cookies.
          </p>
        </div>

        <div className="cookie-actions">
          <button
            type="button"
            className="cookie-reject"
            onClick={() => handleConsent("rejected")}
          >
            Reject
          </button>

          <button
            type="button"
            className="cookie-accept"
            onClick={() => handleConsent("accepted")}
          >
            Accept
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
