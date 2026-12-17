import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShieldCheck,
  Users,
  Landmark,
  Headset,
  Check,
} from "lucide-react";
export default function AboutSection() {
  return (
    <section className="section-pad about-preview">
      <div className="container about-preview-grid">
        <div className="about-art" data-reveal>
          <div className="about-art-backdrop" />
          <div className="about-art-panel">
            <span className="about-art-eyebrow">
              SND FINSERV / OUR APPROACH
            </span>
            <div className="about-art-symbol">
              <Landmark size={34} />
            </div>
            <h3>
              Finance should feel
              <br />
              <em>understandable.</em>
            </h3>
            <div className="about-art-rule" />
            <div className="about-art-list">
              <span>
                <Check size={15} /> Clear guidance
              </span>
              <span>
                <Check size={15} /> Trusted connections
              </span>
              <span>
                <Check size={15} /> Customer-first support
              </span>
            </div>
          </div>
          <div className="about-art-stamp">
            <ShieldCheck size={19} />
            <span>
              Clarity at
              <br />
              every step
            </span>
          </div>
        </div>
        <div className="about-preview-copy" data-reveal>
          <span className="eyebrow">A more considered approach</span>
          <h2>
            Financial decisions deserve <em>better guidance.</em>
          </h2>
          <p>
            SND FINSERV, the financial services brand of SND Consultants, is
            focused on making the borrowing process simpler, more transparent
            and customer-centric.
          </p>
          <p>
            We connect individuals and businesses with Banks, NBFCs and
            RBI-regulated financial institutions, while helping customers
            understand their options and navigate the application process.
          </p>
          <div className="about-points">
            <span>
              <Users size={18} /> Personalised support
            </span>
            <span>
              <Landmark size={18} /> Lending partner network
            </span>
            <span>
              <Headset size={18} /> End-to-end guidance
            </span>
          </div>
          <Link to="/about" className="button button-dark">
            Discover our story <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
