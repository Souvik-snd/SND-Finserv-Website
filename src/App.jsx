
import { lazy, Suspense, useEffect, useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import Layout from './components/layout/Layout';

// Lazy-loaded pages
const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoanPage = lazy(() => import('./pages/LoanPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));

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

// Router configuration
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/loans/:slug', element: <LoanPage /> },
      { path: '/privacy-policy', element: <LegalPage /> },
      { path: '/terms', element: <LegalPage /> },
    ],
  },
]);

export default function App() {
  const [showPage, setShowPage] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPage(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!showPage) {
    return <PageLoader />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
