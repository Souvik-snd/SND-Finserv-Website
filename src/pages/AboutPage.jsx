import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShieldCheck,
  Landmark,
  FileCheck2,
  Headset,
  LockKeyhole,
  Users,
  Handshake,
  Sparkles,
  Target,
  Compass,
  HeartHandshake,
} from "lucide-react";
import PageHero from "../components/common/PageHero";
import SectionHeading from "../components/common/SectionHeading";
const benefits = [
  [
    "Expert advisors",
    "Professional financial consultation from experienced advisors",
    Users,
  ],
  [
    "Trusted network",
    "Access to trusted Banks, NBFCs and regulated financial institutions",
    Landmark,
  ],
  [
    "Transparent process",
    "Transparent, ethical and customer-focused processes",
    ShieldCheck,
  ],
  [
    "Documentation guidance",
    "Guidance on documents required for your application",
    FileCheck2,
  ],
  [
    "End-to-end support",
    "Support from enquiry through application coordination",
    Handshake,
  ],
  [
    "Data security",
    "Secure and confidential handling of customer information",
    LockKeyhole,
  ],
  [
    "Personalised solutions",
    "Financial options based on individual requirements",
    Sparkles,
  ],
  [
    "Dedicated support",
    "Timely assistance throughout your loan journey",
    Headset,
  ],
];
export default function AboutPage() {
  return (
    <>
      <PageHero
        title="A clearer path to finance"
        badge="About SND FINSERV"
        description="We help individuals and businesses navigate lending options with practical guidance, transparency and care."
      />
      <section className="section-pad">
        <div className="container story-grid">
          <div data-reveal>
            <span className="eyebrow">Our story</span>
            <h2 className="display-heading">
              Simplifying financial access, <em>one step at a time.</em>
            </h2>
            <p className="body-copy">
              SND FINSERV is the lending and financial services brand of SND
              Consultants, dedicated to making the borrowing process simple,
              transparent and customer-centric.
            </p>
            <p className="body-copy">
              We connect customers with trusted Banks, NBFCs and RBI-regulated
              financial institutions across India, offering professional
              guidance throughout the loan journey — from understanding
              financial requirements to documentation, application processing
              and lender coordination.
            </p>
            <p className="body-copy">
              Our approach is built around clarity, responsible guidance and
              helping customers understand the options available through our
              lending partners.
            </p>
          </div>
          <aside className="story-aside" data-reveal>
            <div className="story-aside-icon">
              <Landmark size={27} />
            </div>
            <span className="eyebrow eyebrow-light">PARENT ORGANISATION</span>
            <h3>SND CREDASSURE PVT LTD</h3>
            <p>
              Consulting and strategic financial solutions for individuals,
              startups, MSMEs and corporates.
            </p>
            <div className="story-aside-list">
              <span>
                <ShieldCheck size={16} /> Business consulting
              </span>
              <span>
                <ShieldCheck size={16} /> Financial advisory
              </span>
              <span>
                <ShieldCheck size={16} /> Strategic solutions
              </span>
            </div>
          </aside>
        </div>
      </section>
      <section className="section-pad vision-section">
        <div className="container">
          <SectionHeading
            eyebrow="Our purpose"
            title="Guided by clarity and responsibility"
          />
          <div className="vision-grid">
            <article className="vision-card vision-dark" data-reveal>
              <span className="vision-icon">
                <Compass size={24} />
              </span>
              <span className="eyebrow eyebrow-light">OUR VISION</span>
              <h3>Build a more confident financial ecosystem.</h3>
              <p>
                To build a trusted financial ecosystem where individuals and
                businesses can confidently access reliable consulting and
                lending solutions through technology, transparency, innovation
                and exceptional customer service.
              </p>
            </article>
            <article className="vision-card vision-light" data-reveal>
              <span className="vision-icon">
                <Target size={24} />
              </span>
              <span className="eyebrow">OUR MISSION</span>
              <h3>Make financial access simpler.</h3>
              <p>
                To simplify financial access by delivering professional
                consultancy and connecting customers with suitable lending
                partners through an efficient, transparent, ethical and
                customer-centric process that creates long-term value.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container">
          <SectionHeading
            eyebrow="Why choose us"
            title="The SND FINSERV advantage"
            description="We combine expertise, transparency and customer-focused service to support a more informed lending journey."
          />
          <div className="benefit-grid about-benefit-grid" data-reveal>
            {benefits.map(([t, d, Icon], i) => (
              <article className="benefit-card" key={t}>
                <span className="benefit-number">0{i + 1}</span>
                <span className="benefit-icon">
                  <Icon size={21} />
                </span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="simple-cta">
        <div className="container simple-cta-inner">
          <div>
            <span className="eyebrow eyebrow-light">START A CONVERSATION</span>
            <h2>Let us guide your next step.</h2>
          </div>
          <Link to="/contact" className="button button-gold">
            Contact our team <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
