
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShieldCheck,
  Landmark,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { products } from "../../data/products";
import ApplyButton from "../common/ApplyButton";

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-grid-bg" />
      <div className="hero-glow hero-glow-a" />
      <div className="hero-glow hero-glow-b" />

      <div className="container hero-layout">
        <div className="hero-copy" data-reveal>
          <div className="hero-kicker">
            <span className="live-dot" /> FINANCIAL CLARITY STARTS HERE
          </div>

          <h1>
            Move forward with <em>confidence.</em>
          </h1>

          <p className="hero-lead">
            The right financial decision begins with the right guidance. Explore
            lending options with a team that puts clarity, transparency and your
            goals first.
          </p>

          <div className="hero-actions">
            <ApplyButton
              label="Start your application"
            />

            <Link to="/about" className="button button-ghost">
              Discover SND FINSERV <ChevronRight size={17} />
            </Link>
          </div>

          <div className="hero-assurance">
            <span>
              <ShieldCheck size={17} /> Customer-first guidance
            </span>
            <span>
              <Landmark size={17} /> Trusted lending network
            </span>
          </div>
        </div>

        <div className="hero-visual" data-reveal>
          <div className="hero-visual-ring ring-one" />
          <div className="hero-visual-ring ring-two" />
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />

          <div className="hero-center-card">
            <div className="hero-card-top">
              <span className="hero-card-mark">
                <Sparkles size={18} />
              </span>
              <span className="hero-card-label">YOUR FINANCIAL ROADMAP</span>
            </div>

            <div className="hero-card-title">
              One clear path.
              <br />
              <b>More possibilities.</b>
            </div>

            <div className="hero-card-line">
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="hero-card-foot">
              <span>Explore your options</span>
              <ArrowUpRight size={17} />
            </div>
          </div>

          <div className="floating-chip chip-top">
            <span className="chip-icon">
              <ShieldCheck size={17} />
            </span>
            <span>
              <b>Transparent process</b>
              <small>Guidance at every step</small>
            </span>
          </div>

          <div className="floating-chip chip-bottom">
            <span className="chip-icon chip-icon-gold">
              <Landmark size={17} />
            </span>
            <span>
              <b>Multiple loan options</b>
              <small>Solutions for your goals</small>
            </span>
          </div>
        </div>
      </div>

      <div className="container hero-bottom">
        <span>Explore our solutions</span>

        <div className="hero-product-links">
          {products.map((p) => (
            <Link key={p.slug} to={`/loans/${p.slug}`}>
              {p.shortName}
              <ArrowUpRight size={13} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
