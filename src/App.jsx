
import { lazy, Suspense, useEffect, useState } from "react";
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";

import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

// Public pages
const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const LoanPage = lazy(() => import("./pages/LoanPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));

// Authentication pages
const SignInPage = lazy(() => import("./pages/auth/SignInPage"));
const SignUpPage = lazy(() => import("./pages/auth/SignUpPage"));








const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const ForgotPasswordPage = lazy(
  () => import("./pages/auth/ForgotPasswordPage")
);

// Account page
const AccountPage = lazy(() => import("./pages/AccountPage"));

const router = createBrowserRouter([
  // Website layout
  {
    element: <Layout />,
    children: [
      // Public routes
      { path: "/", element: <HomePage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/loans/:slug", element: <LoanPage /> },
      { path: "/privacy-policy", element: <LegalPage /> },
      { path: "/terms", element: <LegalPage /> },

       // 404 PAGE - KEEP LAST
    { path: "*", element: <NotFoundPage /> },

      // Authenticated routes
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/account",
            element: <AccountPage />,
          },
        ],
      },
    ],
  },

  // Guest-only routes
  {
    element: <ProtectedRoute guestOnly />,
    children: [
      { path: "/signin", element: <SignInPage /> },
      { path: "/signup", element: <SignUpPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
    ],
  },
]);

// Branded loading screen
function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading page">
      <div className="page-loader-content">
        <div className="loader-brand">
          <span className="loader-brand-snd">SND</span>
          <span className="loader-brand-finserv">FINSERV</span>
        </div>

        <div className="loader-tagline">
          YOUR TRUST, OUR FINANCIAL SOLUTION
        </div>

        <div className="loader-animation">
          <span className="loader-line"></span>
          <span className="loader-line"></span>
          <span className="loader-line"></span>
        </div>

        <p className="loader-message">
          Preparing your experience
          <span className="loader-dots">...</span>
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [showPage, setShowPage] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPage(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      {!showPage ? (
        <PageLoader />
      ) : (
        <Suspense fallback={<PageLoader />}>
          <RouterProvider router={router} />
        </Suspense>
      )}
    </AuthProvider>
  );
}
