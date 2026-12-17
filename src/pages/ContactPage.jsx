import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";

import PageHero from "../components/common/PageHero";
import ContactForm from "../components/forms/ContactForm";
import { site } from "../config/site";

const offices = [
  {
    name: "Sodepur / Panihati Office",
    address: site.address[0],
        mapUrl: site.mapUrl[0],
  },
  {
    name: "Salt Lake Office",
    address: site.address[1],
    mapUrl:site.mapUrl[1],
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Let's start a conversation"
        badge="Contact SND FINSERV"
        description="Tell us what you are looking to achieve. Our team is here to help you understand the process and explore suitable next steps."
      />

      <section className="section-pad contact-section">
        <div className="container">
          <div className="contact-intro" data-reveal>
            <span className="eyebrow">We'd love to hear from you</span>
            <h2 className="display-heading">
              A question today could be <em>your next step forward.</em>
            </h2>
          </div>

          <div className="contact-cards" data-reveal>
            <a href={site.phoneHref} className="contact-info-card">
              <span>
                <Phone size={21} />
              </span>
              <small>CALL OUR TEAM</small>
              <b>{site.phone}</b>
              <em>Mon–Sat, 10am–7pm</em>
            </a>

            <a href={`mailto:${site.email}`} className="contact-info-card">
              <span>
                <Mail size={21} />
              </span>
              <small>EMAIL US</small>
              <b>{site.email}</b>
              <em>We aim to reply within 24 hours</em>
            </a>

            <div className="contact-info-card">
              <span>
                <Clock size={21} />
              </span>
              <small>BUSINESS HOURS</small>
              <b>Monday – Saturday</b>
              <em>10:00 AM – 7:00 PM</em>
            </div>
          </div>

          <div className="contact-main-grid">
            <div className="contact-form-panel" data-reveal>
              <div className="form-panel-heading">
                <span className="form-heading-icon">
                  <MessageCircle size={20} />
                </span>

                <div>
                  <span className="eyebrow">SEND AN ENQUIRY</span>
                  <h2>Tell us how we can help.</h2>
                  <p>Share a few details and our team will get in touch.</p>
                </div>
              </div>

              <ContactForm />
            </div>

            <aside className="contact-aside" data-reveal>
              <div>
                <span className="eyebrow eyebrow-light">VISIT OUR OFFICES</span>
                <h2>We're here when you need us.</h2>
                <p>
                  Whether you're exploring a personal loan, planning to buy a
                  home or looking for business financing, our team can help you
                  understand the process.
                </p>
              </div>

              <div className="contact-office-list">
                {offices.map((office) => (
                  <div className="office-card" key={office.name}>
                    <MapPin size={20} />
                    <b>{office.name}</b>
                    <p>{office.address}</p>

                    <a
                      href={office.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Get directions <ArrowUpRight size={15} />
                    </a>
                  </div>
                ))}
              </div>

              <div className="contact-aside-bottom">
                <span>Prefer a direct conversation?</span>
                <a href={site.phoneHref}>
                  {site.phone} <ArrowUpRight size={15} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
