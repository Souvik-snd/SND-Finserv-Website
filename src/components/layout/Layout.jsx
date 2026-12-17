import { useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import CookieBanner from "../common/Notice";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from "../common/ScrollToTop";

export default function Layout() {
  const location = useLocation();


// useEffect(() => {
//   let inactivityTimer;
//   let animationFrame;
//   let isAutoScrolling = false;
//   let startTime = null;
//   let startPosition = 0;
//   let targetPosition = 0;

//   // Extra-slow scrolling: 90 seconds
//   const scrollDuration = 90000;

//   const stopAutoScroll = () => {
//     if (animationFrame) {
//       cancelAnimationFrame(animationFrame);
//       animationFrame = null;
//     }

//     clearTimeout(inactivityTimer);
//     isAutoScrolling = false;
//     startTime = null;
//   };

//   const animateScroll = (timestamp) => {
//     if (!startTime) startTime = timestamp;

//     const elapsed = timestamp - startTime;
//     const progress = Math.min(elapsed / scrollDuration, 1);

//     // Consistent, extra-slow movement
//     const currentPosition =
//       startPosition + (targetPosition - startPosition) * progress;

//     window.scrollTo(0, currentPosition);

//     if (progress < 1) {
//       animationFrame = requestAnimationFrame(animateScroll);
//     } else {
//       animationFrame = null;
//       isAutoScrolling = false;
//     }
//   };

//   const startAutoScroll = () => {
//     if (document.querySelector(".notification-overlay")) return;

//     startPosition = window.scrollY;
//     targetPosition =
//       document.documentElement.scrollHeight - window.innerHeight;

//     if (targetPosition <= startPosition) return;

//     isAutoScrolling = true;
//     startTime = null;

//     animationFrame = requestAnimationFrame(animateScroll);
//   };

//   const handleUserActivity = () => {
//     if (isAutoScrolling) {
//       // Stop exactly where the user interacted
//       stopAutoScroll();
//       return;
//     }

//     // Reset the 10-second inactivity timer
//     clearTimeout(inactivityTimer);

//     inactivityTimer = setTimeout(startAutoScroll, 10000);
//   };

//   const activityEvents = [
//     "click",
//     "mousedown",
//     "keydown",
//     "touchstart",
//     "wheel",
//     "pointerdown",
//   ];

//   activityEvents.forEach((event) => {
//     window.addEventListener(event, handleUserActivity, {
//       passive: true,
//     });
//   });

//   inactivityTimer = setTimeout(startAutoScroll, 10000);

//   return () => {
//     stopAutoScroll();

//     activityEvents.forEach((event) => {
//       window.removeEventListener(event, handleUserActivity);
//     });
//   };
// }, []);









  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });

    const nodes = document.querySelectorAll("[data-reveal]");

    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }),
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px",
      },
    );

    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [location.pathname]);

  const whatsappNumber = "917980732054";

  const whatsappMessage = encodeURIComponent(
    "Hello SND FINSERV, I would like to enquire about your loan services.",
  );

  return (
    <>
      <Header />

      <main className="app-main" key={location.pathname}>
        <div className="page-enter">
          <Outlet />
        </div>
      </main>

      <Footer />

      {/* Floating WhatsApp Button */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with SND FINSERV on WhatsApp"
        title="Chat with us on WhatsApp"
      >
        <svg
          viewBox="0 0 32 32"
          width="27"
          height="27"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M16.04 2.003A13.92 13.92 0 0 0 4.09 23.08L2.2 29.997l7.08-1.857A13.98 13.98 0 1 0 16.04 2.003Zm0 25.42a11.4 11.4 0 0 1-5.81-1.59l-.42-.25-4.2 1.1 1.12-4.09-.28-.44a11.42 11.42 0 1 1 9.59 5.27Zm6.27-8.56c-.34-.17-2.02-1-2.33-1.12-.31-.12-.54-.17-.77.17-.23.34-.89 1.12-1.09 1.35-.2.23-.4.26-.74.09-.34-.17-1.44-.53-2.74-1.69-1.01-.9-1.69-2.02-1.89-2.36-.2-.34-.02-.52.15-.69.15-.15.34-.4.51-.6.17-.2.23-.34.34-.57.11-.23.06-.43-.03-.6-.09-.17-.77-1.85-1.06-2.54-.28-.67-.56-.58-.77-.59h-.66c-.23 0-.6.09-.91.43-.31.34-1.2 1.17-1.2 2.85s1.23 3.3 1.4 3.53c.17.23 2.42 3.7 5.86 5.19.82.35 1.46.57 1.96.73.82.26 1.57.22 2.16.13.66-.1 2.02-.83 2.31-1.63.29-.8.29-1.48.2-1.63-.09-.14-.31-.23-.65-.4Z" />
        </svg>

        <span>Chat with us</span>
      </a>
<CookieBanner />
<ScrollToTop/>
      <ScrollRestoration />
    </>
  );
}
