
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      // Frontend only for now.
      // Password reset API will be connected later.
      await new Promise((resolve) => setTimeout(resolve, 600));

      setMessage(
        "Your email address is valid. Password reset functionality will be available once the backend is connected."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-background-shape auth-shape-one" />
      <div className="auth-background-shape auth-shape-two" />

      <div className="auth-container">
        <Link to="/" className="auth-brand">
          <img src="/images/logo.png" alt="SND FINSERV" />
          <span>
            <strong>
              SND <b>FINSERV</b>
            </strong>
            <small>A Brand Of Snd Credassure Pvt Ltd</small>
          </span>
        </Link>

        <section className="auth-card">
          <div className="auth-card-top">
            <div className="auth-security-icon">
              <ShieldCheck size={25} />
            </div>

            <span className="auth-eyebrow">ACCOUNT RECOVERY</span>

            <h1>Forgot your password?</h1>

            <p>
              Don't worry. Enter your registered email address to begin
              the password recovery process.
            </p>
          </div>

          <form className="auth-form auth-form-signin" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="forgot-email">Email address</label>

              <div className={`auth-input-wrap ${error ? "has-error" : ""}`}>
                <Mail size={18} />

                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={handleEmailChange}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>

              {error && (
                <span className="auth-error">{error}</span>
              )}
            </div>

            {message && (
              <div className="auth-success" role="status">
                <CheckCircle2 size={18} />
                {message}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Continue"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            <Link to="/signin">
              <ArrowLeft
                size={14}
                style={{ verticalAlign: "middle", marginRight: "5px" }}
              />
              Back to Sign In
            </Link>
          </div>
        </section>

        <div className="auth-bottom-note">
          <ShieldCheck size={15} />
          Your financial journey starts here.
        </div>
      </div>
    </main>
  );
}
