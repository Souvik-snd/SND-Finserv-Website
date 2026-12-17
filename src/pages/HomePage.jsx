import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShieldCheck,
  Users,
  Landmark,
  Headset,
  LockKeyhole,
  FileCheck2,
  BadgeCheck,
  Smartphone,
  Bell,
  FileUp,
  ClipboardList,
  CreditCard,
  Shield,
  Play,
  CheckCircle2,
} from "lucide-react";
import Hero from "../components/sections/Hero";
import ProductsSection from "../components/sections/ProductsSection";
import ProcessSection from "../components/sections/ProcessSection";
import AboutSection from "../components/sections/AboutSection";
import SectionHeading from "../components/common/SectionHeading";

const stats = [
  ["01", "Personalised guidance"],
  ["02", "Multiple loan categories"],
  ["03", "Lender coordination"],
  ["04", "Support through the journey"],
];

const benefits = [
  [
    "Experienced guidance",
    "Understand your options with support from our team.",
    Users,
  ],
  [
    "Lending connections",
    "Explore options from Banks, NBFCs and regulated institutions.",
    Landmark,
  ],
  [
    "Transparent process",
    "Clear communication and customer-focused assistance.",
    ShieldCheck,
  ],
  [
    "Application support",
    "Guidance with documentation and lender coordination.",
    FileCheck2,
  ],
  [
    "Confidential handling",
    "Your information is treated with care and confidentiality.",
    LockKeyhole,
  ],
  ["Dedicated assistance", "A team to help you navigate the process.", Headset],
];

function GooglePlayBadge() {
  return (
    <div className="app-store-wrap">
      <div
        className="google-play-badge"
        aria-label="Google Play app coming soon"
      >
        <span className="google-play-mark">
          <Play size={22} fill="currentColor" />
        </span>
        <span className="google-play-copy">
          <small>GET IT ON</small>
          <b>Google Play</b>
        </span>
        <span className="coming-soon-tag">Coming Soon</span>
      </div>
      <p className="app-launch-note">
        App is under development. Stay tuned for the launch!
      </p>
    </div>
  );
}

function AppPreviewSection() {
  return (
    <section
      className="app-coming-section"
      id="mobile-app"
      aria-labelledby="mobile-app-title"
    >
      <div className="app-grid-pattern" aria-hidden="true" />
      <div className="container app-coming-grid">
        <div className="app-coming-copy">
          <span className="app-coming-kicker">
            <Smartphone size={15} /> Mobile App Coming Soon
          </span>
          <h2 id="mobile-app-title">Download the SND FINSERV App</h2>
          <span className="app-title-rule" />
          <p>
            Manage your loan journey anytime, anywhere. Apply for loans, track
            your application status, upload documents securely, and stay updated
            with real-time notifications. Our mobile app is launching soon on
            Google Play.
          </p>
          <div className="app-feature-grid">
            <span>
              <CreditCard size={17} /> Apply for loans
            </span>
            <span>
              <FileUp size={17} /> Track application status
            </span>
            <span>
              <Shield size={17} /> Upload documents securely
            </span>
            <span>
              <Bell size={17} /> Real-time notifications
            </span>
          </div>
          <GooglePlayBadge />
        </div>

        <div
          className="app-phone-stage"
          aria-label="Preview of the SND FINSERV mobile app"
        >
          <div className="app-phone-glow" />
          <div className="app-phone-device">
            <div className="app-phone-notch" />
            <div className="app-phone-screen">
              <div className="app-screen-brand">
                <span className="app-screen-logo">SND</span>
                <span>
                  <b>SND FINSERV</b>
                  <small>Your Trust, Our Solution</small>
                </span>
              </div>
              <div className="app-screen-welcome">
                <small>Welcome back,</small>
                <b>Manage Your Loans</b>
              </div>
              <div className="app-screen-status">
                <small>Active Application</small>
                <b>In Review</b>
                <div className="app-screen-progress">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <span>Step 2 of 4</span>
              </div>
              <div className="app-screen-actions-title">Quick Actions</div>
              <div className="app-screen-actions">
                <span>
                  <CreditCard size={18} />
                  <small>Apply</small>
                </span>
                <span>
                  <ClipboardList size={18} />
                  <small>Track</small>
                </span>
                <span>
                  <Shield size={18} />
                  <small>Docs</small>
                </span>
                <span>
                  <Bell size={18} />
                  <small>Alerts</small>
                </span>
              </div>
              <div className="app-screen-notice">
                <CheckCircle2 size={17} />
                <span>
                  <b>Application Update</b>
                  <small>Your loan is under review</small>
                </span>
              </div>
            </div>
          </div>
          <span className="app-phone-orbit app-phone-orbit-one" />
          <span className="app-phone-orbit app-phone-orbit-two" />
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="trust-strip">
        <div className="container trust-strip-inner">
          {stats.map(([number, title]) => (
            <div className="trust-item" key={number}>
              <b>{number}</b>
              <span>{title}</span>
            </div>
          ))}
        </div>
      </section>
      <AboutSection />
      <ProductsSection />
      <ProcessSection />
      <section className="section-pad why-section">
        <div className="container">
          <SectionHeading
            eyebrow="Why SND FINSERV"
            title="Support that puts your goals first"
            description="A thoughtful approach to financial guidance, built around clarity, care and convenience."
          />
          <div className="benefit-grid" data-reveal>
            {benefits.map(([title, description, Icon], index) => (
              <article className="benefit-card" key={title}>
                <span className="benefit-number">0{index + 1}</span>
                <span className="benefit-icon">
                  <Icon size={21} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <AppPreviewSection />
      <section className="closing-cta">
        <div className="container closing-cta-inner" data-reveal>
          <div>
            <span className="eyebrow eyebrow-light">LET'S MOVE FORWARD</span>
            <h2>
              Have a goal in mind?
              <br />
              <em>Let's explore your options.</em>
            </h2>
            <p>
              Tell us what you are planning. Our team can help you understand
              the next steps.
            </p>
          </div>
          <div className="closing-cta-actions">
            <Link to="/contact" className="button button-gold">
              Share your enquiry <ArrowUpRight size={17} />
            </Link>
            <a href="tel:+917980732054" className="cta-phone">
              Prefer to call? <b>+91 7980732054</b>
            </a>
          </div>
          <div className="cta-decoration">
            <BadgeCheck size={150} />
          </div>
        </div>
      </section>
    </>
  );
}
