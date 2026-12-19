
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  Phone,
  UserRound,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";

import { authStorage } from "../../utils/authStorage";

const DEMO_OTP = "123456";

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState("details");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    otp: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // UPDATE INPUT FIELDS
  const updateField = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "mobile" || name === "otp"
          ? value.replace(/\D/g, "")
          : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
  };

  // VALIDATE CUSTOMER DETAILS
  const validateDetails = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your full name.";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Please enter a valid full name.";
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile = "Mobile number is required.";
    } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = "Enter a valid 10-digit Indian mobile number.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // SEND DEMO OTP
  const handleSendOTP = (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");

    if (!validateDetails()) return;

    setLoading(true);

    try {
      setStep("otp");
      setMessageType("success");
      setMessage(
        `Demo OTP: ${DEMO_OTP}. Use this code to complete login.`
      );
    } catch (error) {
      console.error("OTP testing error:", error);

      setMessageType("error");
      setMessage("Unable to proceed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // VERIFY DEMO OTP AND LOGIN
  const handleVerifyOTP = (e) => {
    e.preventDefault();

    if (loading) return;

    const newErrors = {};

    if (!formData.otp.trim()) {
      newErrors.otp = "Please enter the OTP.";
    } else if (formData.otp.length !== 6) {
      newErrors.otp = "OTP must contain 6 digits.";
    } else if (formData.otp !== DEMO_OTP) {
      newErrors.otp = "Invalid OTP. Please enter the correct OTP.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setMessageType("error");
      setMessage("Please check your OTP and try again.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      // TEMPORARY FRONTEND AUTHENTICATION
      const user = {
        name: formData.name.trim(),
        mobile: formData.mobile,
      };

      authStorage.setUser(user);

      setMessageType("success");
      setMessage("Verification successful. Redirecting...");

      const destination =
        location.state?.from?.pathname || "/account";

      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Authentication testing error:", error);

      setMessageType("error");
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // CHANGE MOBILE NUMBER
  const handleChangeNumber = () => {
    setStep("details");
    setFormData((prev) => ({
      ...prev,
      otp: "",
    }));
    setErrors({});
    setMessage("");
  };

  // RESEND DEMO OTP
  const handleResendOTP = () => {
    setFormData((prev) => ({
      ...prev,
      otp: "",
    }));

    setErrors({});
    setMessageType("success");
    setMessage(`A new demo OTP is available: ${DEMO_OTP}.`);
  };

  return (
    <main className="auth-page auth-page-signin">

      {/* BACKGROUND DECORATION */}
      <div className="auth-background-shape auth-shape-one" />
      <div className="auth-background-shape auth-shape-two" />

      <div className="auth-container">

        {/* BRAND */}
        <Link to="/" className="auth-brand">
          <img src="/images/logo.png" alt="SND FINSERV" />

          <span>
            <strong>
              SND <b>FINSERV</b>
            </strong>
            <small>A Brand Of Snd Credassure Pvt Ltd</small>
          </span>
        </Link>

        {/* AUTH CARD */}
        <section className="auth-card">

          {/* CARD HEADER */}
          <div className="auth-card-top">
            <div className="auth-security-icon">
              {step === "details" ? (
                <UserRound size={25} />
              ) : (
                <ShieldCheck size={25} />
              )}
            </div>

            <span className="auth-eyebrow">
              CUSTOMER PORTAL
            </span>

            <h1>
              {step === "details"
                ? "Welcome to SND FINSERV"
                : "Verify your mobile"}
            </h1>

            <p>
              {step === "details"
                ? "Enter your name and mobile number to access your account."
                : `Enter the 6-digit verification code for +91 ${formData.mobile}.`}
            </p>
          </div>

          {/* STEP 1: CUSTOMER DETAILS */}
          {step === "details" && (
            <form
              className="auth-form auth-form-signin"
              onSubmit={handleSendOTP}
              noValidate
            >
              {/* FULL NAME */}
              <div className="auth-field auth-field-name">
                <label htmlFor="name">Full Name</label>

                <div
                  className={`auth-input-wrap ${
                    errors.name ? "has-error" : ""
                  }`}
                >
                  <UserRound size={18} />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={updateField}
                    autoComplete="name"
                    disabled={loading}
                  />
                </div>

                {errors.name && (
                  <span className="auth-error">
                    {errors.name}
                  </span>
                )}
              </div>

              {/* MOBILE NUMBER */}
              <div className="auth-field auth-field-mobile">
                <label htmlFor="mobile">Mobile Number</label>

                <div
                  className={`auth-input-wrap ${
                    errors.mobile ? "has-error" : ""
                  }`}
                >
                  <Phone size={18} />

                  <span className="auth-country-code">+91</span>

                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={formData.mobile}
                    onChange={updateField}
                    autoComplete="tel-national"
                    disabled={loading}
                  />
                </div>

                {errors.mobile && (
                  <span className="auth-error">
                    {errors.mobile}
                  </span>
                )}
              </div>

              {/* SUCCESS / ERROR MESSAGE */}
              {message && (
                <div
                  className={
                    messageType === "success"
                      ? "auth-success"
                      : "auth-feedback-error"
                  }
                  role={messageType === "error" ? "alert" : "status"}
                >
                  {messageType === "success" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}

                  <span>{message}</span>
                </div>
              )}

              {/* SEND OTP */}
              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Send OTP"}

                {!loading && <ArrowRight size={18} />}
              </button>
            </form>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === "otp" && (
            <form
              className="auth-form auth-form-signin"
              onSubmit={handleVerifyOTP}
              noValidate
            >
              <div className="auth-field">
                <label htmlFor="otp">Enter OTP</label>

                <div
                  className={`auth-input-wrap ${
                    errors.otp ? "has-error" : ""
                  }`}
                >
                  <LockKeyhole size={18} />

                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={formData.otp}
                    onChange={updateField}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                {errors.otp && (
                  <span className="auth-error">
                    {errors.otp}
                  </span>
                )}
              </div>

              {/* OTP MESSAGE */}
              {message && (
                <div
                  className={
                    messageType === "success"
                      ? "auth-success"
                      : "auth-feedback-error"
                  }
                  role={messageType === "error" ? "alert" : "status"}
                >
                  {messageType === "success" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}

                  <span>{message}</span>
                </div>
              )}

              {/* VERIFY BUTTON */}
              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify & Login"}

                {!loading && <ArrowRight size={18} />}
              </button>

              {/* OTP ACTIONS */}
              <div className="auth-form-options">
                <button
                  type="button"
                  className="auth-forgot-link"
                  onClick={handleChangeNumber}
                  disabled={loading}
                >
                  <ArrowLeft size={14} />
                  Change number
                </button>

                <button
                  type="button"
                  className="auth-forgot-link"
                  onClick={handleResendOTP}
                  disabled={loading}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

        </section>

        {/* BOTTOM NOTE */}
        <div className="auth-bottom-note">
          <ShieldCheck size={15} />
          Your financial journey starts here.
        </div>

      </div>
    </main>
  );
}
