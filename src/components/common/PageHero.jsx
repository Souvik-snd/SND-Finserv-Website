
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronRight } from "lucide-react";

export default function PageHero({ title, description, badge }) {
  const location = useLocation();
  const isContactPage = location.pathname === "/contact";

  return (
    <section className="inner-hero">
      <div className="inner-hero-orb orb-one" />
      <div className="inner-hero-orb orb-two" />

      <div className="container inner-hero-content">
        <div className="breadcrumbs">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <span>{title}</span>
        </div>

        <span className="eyebrow eyebrow-light">
          {badge || "SND FINSERV"}
        </span>

        <h1>{title}</h1>
        <p>{description}</p>

        {isContactPage ? (
          <span className="text-link text-link-light" >
            Talk to an advisor <ArrowUpRight size={17} />
          </span>
        ) : (
          <Link to="/contact" className="text-link text-link-light">
            Talk to an advisor <ArrowUpRight size={17} />
          </Link>
        )}
      </div>

      <div className="inner-hero-bottomline" />
    </section>
  );
}
