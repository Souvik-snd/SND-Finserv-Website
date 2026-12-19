
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Home,
  SearchX,
} from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="container not-found-container">
        <div className="not-found-content">

          <div className="not-found-icon">
            <SearchX size={34} strokeWidth={1.5} />
          </div>

          <span className="not-found-eyebrow">
            SND FINSERV · CUSTOMER PORTAL
          </span>

          <h1>
            4<span>0</span>4
          </h1>

          <h2>Page not found</h2>

          <p>
            Sorry, we couldn't find the page you're looking for.
            The link may be incorrect, or the page may have been moved.
          </p>

          <div className="not-found-actions">
            <Link to="/" className="not-found-home-button">
              <Home size={17} />
              Back to Home
              <ArrowUpRight size={16} />
            </Link>

            <button
              type="button"
              className="not-found-back-button"
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={16} />
              Go Back
            </button>
          </div>

          <div className="not-found-footer">
            <span className="not-found-footer-line" />
            <span>We're here to help you move forward.</span>
            <span className="not-found-footer-line" />
          </div>

        </div>
      </div>
    </main>
  );
}
