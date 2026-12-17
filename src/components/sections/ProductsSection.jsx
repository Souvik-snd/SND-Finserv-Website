import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  House,
  UserRound,
  Building2,
  Landmark,
} from "lucide-react";
import SectionHeading from "../common/SectionHeading";
import ApplyButton from "../common/ApplyButton";
import { products } from "../../data/products";
import { applicationLinks } from "../../config/site";
const icons = [UserRound, House, Landmark, Building2];
export default function ProductsSection() {
  return (
    <section className="section-pad products-section">
      <div className="container">
        <SectionHeading
          eyebrow="Solutions built around you"
          title="Find the right way forward"
          description="From personal milestones to business ambitions, explore financing options designed around different needs."
        />
        <div className="product-grid" data-reveal>
          {products.map((p, i) => {
            const Icon = icons[i] || Landmark;
            return (
              <article className="product-card" key={p.slug}>
                <div className="product-card-head">
                  <span className="product-icon">
                    <Icon size={22} />
                  </span>
                  <span className="product-index">0{i + 1}</span>
                </div>
                <span className="product-category">
                  {
                    [
                      "PERSONAL FINANCE",
                      "HOME FINANCE",
                      "PROPERTY FINANCE",
                      "BUSINESS FINANCE",
                    ][i]
                  }
                </span>
                <h3>{p.name}</h3>
                <p className="product-tagline">{p.tagline}</p>
                <div className="product-metrics">
                  <div>
                    <small>Loan amount</small>
                    <b>{p.amount}</b>
                  </div>
                  <div>
                    <small>Indicative rate</small>
                    <b>{p.roi}</b>
                  </div>
                </div>
                <ul className="product-features">
                  {p.features.slice(0, 3).map((f) => (
                    <li key={f}>
                      <Check size={14} />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="product-card-actions">
                  <Link to={`/loans/${p.slug}`} className="text-link">
                    Explore solution <ArrowUpRight size={16} />
                  </Link>
                  <ApplyButton href={applicationLinks[p.slug]} label="Apply" />
                </div>
              </article>
            );
          })}
        </div>
        <p className="disclaimer-note">
          Loan amounts and indicative rates are illustrative and subject to
          lender policies, applicant eligibility, verification and final
          approval.
        </p>
      </div>
    </section>
  );
}
