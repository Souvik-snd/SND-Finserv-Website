
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Bell, X, Megaphone, Moon, Smartphone, Cookie,FileText,Clock3 ,FileCheck2 ,ShieldCheck  } from "lucide-react";


const notifications = [
  {
    icon: FileText,
    title: "Personal Loan Application Submitted",
    description:
      "Your demo Personal Loan application SND-DEMO-001 has been successfully submitted. Track your application progress from your customer dashboard.",
    time: "18 Dec 2026",
  },
  {
    icon: Clock3,
    title: "Application Under Review",
    description:
      "Your demo loan application is currently under review. Further updates will be displayed in your account dashboard.",
    time: "18 Dec 2026",
  },
  {
    icon: FileCheck2,
    title: "Document Verification Update",
    description:
      "Your sample PAN Card and Aadhaar Card documents have been marked as verified. Your income proof is still pending.",
    time: "18 Dec 2026",
  },
  {
    icon: ShieldCheck,
    title: "Customer Account Dashboard",
    description:
      "Your new customer dashboard is ready! Explore application progress, document status, account details and recent activities.",
    time: "New feature",
  },
  {
    icon: Megaphone,
    title: "A New Website Experience",
    description:
      "Explore our redesigned SND FINSERV website with a cleaner interface and improved navigation.",
    time: "Recently updated",
  },
  {
    icon: Bell,
    title: "Explore Our Loan Products",
    description:
      "Dedicated pages are now available to help you understand our Personal Loan, Home Loan, Loan Against Property and Business Loan offerings.",
    time: "Recently updated",
  },
  {
    icon: Moon,
    title: "Dark Mode Available",
    description:
      "Switch between light and dark themes for a more comfortable browsing experience.",
    time: "New feature",
  },
  {
    icon: Smartphone,
    title: "Online Loan Application",
    description:
      "Our online loan application facility is coming soon. Stay tuned for updates.",
    time: "Coming soon",
  },
  {
    icon: Cookie,
    title: "Cookie Preferences",
    description:
      "You can now manage your cookie preferences when visiting our website.",
    time: "New feature",
  },
  {
    icon: Smartphone,
    title: "Mobile App Coming Soon",
    description:
      "We are working towards bringing the SND FINSERV experience to your mobile device.",
    time: "Coming soon",
  },
];


export default function NotificationModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="notification-overlay" onClick={onClose}>
      <div
        className="notification-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="notification-header">
          <div>
            <span className="notification-eyebrow">
              SND FINSERV UPDATES
            </span>
            <h2 id="notification-title">Notifications</h2>
            <small>Stay informed about our latest updates.</small>
          </div>

          <button
            type="button"
            className="notification-close"
            onClick={onClose}
            aria-label="Close notifications"
          >
            <X size={20} />
          </button>
        </div>

        <div className="notification-list">
          {notifications.map((item, index) => {
            const Icon = item.icon;

            return (
              <div className="notification-item" key={index}>
                <div className="notification-item-icon">
                  <Icon size={19} />
                </div>

                <div className="notification-item-content">
                  <span className="notification-new">
                    {item.time}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="notification-footer">
          <button type="button" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
